from __future__ import annotations

from collections import OrderedDict
from dataclasses import dataclass
from io import BytesIO
import json
import os
from pathlib import Path
import tempfile
import threading
import time
from typing import Any
import uuid
import zipfile

import geopandas as gpd
import numpy as np
import pyproj
from shapely import make_valid, transform as shapely_transform
from shapely.geometry import (
    GeometryCollection,
    MultiPolygon,
    Polygon,
    mapping,
    shape,
)
from shapely.geometry.base import BaseGeometry
from shapely.ops import unary_union

MAX_UPLOAD_BYTES = 15 * 1024 * 1024  # 15 MB
MAX_ZIP_UNCOMPRESSED_BYTES = 100 * 1024 * 1024  # 100 MB zip-bomb guard
MIN_INTERSECT_AREA_M2 = 0.01  # Filter sliver / touching-edge artifacts
JOB_TTL_SECONDS = 30 * 60
MAX_CACHED_JOBS = 50

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "Data"

DATASET_SPECS: tuple[dict[str, str], ...] = (
    {
        "key": "pola_ruang",
        "filename": "pola_ruang.json",
        "label": "Rencana Tata Ruang Wilayah Kab. Purworejo",
    },
    {
        "key": "rdtr_pwj_kta",
        "filename": "RDTR_PWJ-KTA.json",
        "label": "RDTR Perkotaan Purworejo-Kutoarjo",
    },
    {
        "key": "rdtr_border",
        "filename": "RDTR_Border.json",
        "label": "RDTR Perbatasan Sekitar YIA",
    },
)

DATASET_KEY_ORDER = [spec["key"] for spec in DATASET_SPECS]
DATASET_LABELS = {spec["key"]: spec["label"] for spec in DATASET_SPECS}

# UTM Zone 49S covers Kabupaten Purworejo (~110°E, 7.7°S) for accurate metric area (m²)
_TO_METRIC_TRANSFORMER = pyproj.Transformer.from_crs(
    "EPSG:4326", "EPSG:32749", always_xy=True
)


class SpatialProcessingError(ValueError):
    """Raised when uploaded spatial input or export payload is invalid."""


def _project_coords_to_utm49s(coords: np.ndarray) -> np.ndarray:
    xs, ys = _TO_METRIC_TRANSFORMER.transform(coords[:, 0], coords[:, 1])
    return np.column_stack((xs, ys))


def _to_metric_area_m2(geom: BaseGeometry) -> float:
    if geom.is_empty:
        return 0.0
    projected = shapely_transform(geom, _project_coords_to_utm49s)
    return float(projected.area)


def _extract_polygonal_geometry(geom: BaseGeometry | None) -> BaseGeometry | None:
    """Repair invalid geometries and keep only non-empty Polygon/MultiPolygon parts."""
    if geom is None or geom.is_empty:
        return None

    candidate = geom if geom.is_valid else make_valid(geom)
    if candidate.is_empty:
        return None

    if isinstance(candidate, (Polygon, MultiPolygon)):
        return candidate

    if isinstance(candidate, GeometryCollection):
        polys: list[Polygon] = []
        for sub in candidate.geoms:
            if sub.is_empty:
                continue
            if isinstance(sub, Polygon):
                polys.append(sub)
            elif isinstance(sub, MultiPolygon):
                polys.extend(sub.geoms)
        if not polys:
            return None
        return unary_union(polys) if len(polys) > 1 else polys[0]

    return None


def _to_multipolygon(geom: BaseGeometry) -> MultiPolygon:
    if isinstance(geom, MultiPolygon):
        return geom
    if isinstance(geom, Polygon):
        return MultiPolygon([geom])
    extracted = _extract_polygonal_geometry(geom)
    if isinstance(extracted, MultiPolygon):
        return extracted
    if isinstance(extracted, Polygon):
        return MultiPolygon([extracted])
    raise SpatialProcessingError("Geometri bukan bertipe Polygon/MultiPolygon.")


def _sanitize_filename_stem(filename: str | None) -> str:
    stem = Path(filename or "hasil_intersect").stem.strip()
    cleaned = "".join(ch if ch.isalnum() or ch in ("-", "_") else "_" for ch in stem)
    return cleaned.strip("_") or "hasil_intersect"


@dataclass
class LoadedLayer:
    key: str
    label: str
    gdf: gpd.GeoDataFrame


class SpatialDataStore:
    """Loads Backend/Data/*.json once and keeps STRtree spatial indexes in memory."""

    def __init__(self, data_dir: Path = DATA_DIR) -> None:
        self.data_dir = data_dir
        self.layers: dict[str, LoadedLayer] = {}
        self._load_lock = threading.Lock()

    def load_all(self) -> dict[str, int]:
        with self._load_lock:
            counts: dict[str, int] = {}
            loaded: dict[str, LoadedLayer] = {}
            for spec in DATASET_SPECS:
                file_path = self.data_dir / spec["filename"]
                if not file_path.exists():
                    raise FileNotFoundError(f"Dataset tidak ditemukan: {file_path}")

                gdf = gpd.read_file(file_path)
                if gdf.crs is None:
                    gdf = gdf.set_crs("EPSG:4326")
                elif str(gdf.crs).upper() != "EPSG:4326":
                    gdf = gdf.to_crs("EPSG:4326")

                gdf["geometry"] = gdf["geometry"].apply(_extract_polygonal_geometry)
                gdf = gdf[gdf["geometry"].notna()].copy().reset_index(drop=True)
                # Eagerly construct spatial index
                _ = gdf.sindex

                loaded[spec["key"]] = LoadedLayer(
                    key=spec["key"],
                    label=spec["label"],
                    gdf=gdf,
                )
                counts[spec["key"]] = len(gdf)

            self.layers = loaded
            return counts

    def ensure_loaded(self) -> None:
        if not self.layers:
            self.load_all()

    def status(self) -> dict[str, Any]:
        return {
            key: {
                "label": layer.label,
                "feature_count": len(layer.gdf),
            }
            for key, layer in self.layers.items()
        }


def _safe_extract_zip(zip_bytes: bytes, dest_dir: Path) -> None:
    try:
        zf = zipfile.ZipFile(BytesIO(zip_bytes))
    except zipfile.BadZipFile as exc:
        raise SpatialProcessingError(
            "File ZIP rusak atau bukan arsip ZIP yang valid."
        ) from exc

    with zf:
        total_uncompressed = 0
        dest_root = dest_dir.resolve()
        for info in zf.infolist():
            if info.is_dir():
                continue
            total_uncompressed += info.file_size
            if total_uncompressed > MAX_ZIP_UNCOMPRESSED_BYTES:
                raise SpatialProcessingError(
                    "Ukuran isi arsip ZIP setelah diekstrak melebihi batas aman (100 MB)."
                )
            member_path = (dest_dir / info.filename).resolve()
            if not str(member_path).startswith(str(dest_root) + os.sep) and member_path != dest_root:
                raise SpatialProcessingError(
                    "Arsip ZIP mengandung path tidak aman."
                )
            member_path.parent.mkdir(parents=True, exist_ok=True)
            with zf.open(info, "r") as src, open(member_path, "wb") as dst:
                dst.write(src.read())


def _normalize_uploaded_gdf(gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
    if gdf.empty:
        raise SpatialProcessingError("File spasial tidak memiliki fitur geometri.")

    if gdf.crs is None:
        minx, miny, maxx, maxy = gdf.total_bounds
        if -180.0 <= minx <= 180.0 and -180.0 <= maxx <= 180.0 and -90.0 <= miny <= 90.0 and -90.0 <= maxy <= 90.0:
            gdf = gdf.set_crs("EPSG:4326")
        else:
            raise SpatialProcessingError(
                "File tidak memiliki informasi sistem koordinat (.prj) dan koordinat berada di luar rentang WGS84. Sertakan file .prj pada arsip ZIP."
            )
    elif str(gdf.crs).upper() != "EPSG:4326":
        gdf = gdf.to_crs("EPSG:4326")

    cleaned_geoms: list[BaseGeometry] = []
    cleaned_rows: list[dict[str, Any]] = []
    non_geom_cols = [c for c in gdf.columns if c != gdf.geometry.name]

    for _, row in gdf.iterrows():
        poly = _extract_polygonal_geometry(row.geometry)
        if poly is None or poly.is_empty:
            continue
        area_m2 = _to_metric_area_m2(poly)
        if area_m2 < MIN_INTERSECT_AREA_M2:
            continue
        row_data = {col: row[col] for col in non_geom_cols}
        cleaned_rows.append(row_data)
        cleaned_geoms.append(poly)

    if not cleaned_geoms:
        raise SpatialProcessingError(
            "Tidak ditemukan geometri Polygon/MultiPolygon yang valid pada file yang diunggah."
        )

    out_gdf = gpd.GeoDataFrame(cleaned_rows, geometry=cleaned_geoms, crs="EPSG:4326")
    out_gdf = out_gdf.reset_index(drop=True)
    return out_gdf


def parse_uploaded_polygon(file_bytes: bytes, filename: str | None) -> gpd.GeoDataFrame:
    """Parse uploaded .geojson/.json or zipped Shapefile (.zip) into EPSG:4326 GeoDataFrame."""
    if not file_bytes:
        raise SpatialProcessingError("File yang diunggah kosong.")
    if len(file_bytes) > MAX_UPLOAD_BYTES:
        raise SpatialProcessingError("Ukuran file melebihi batas maksimum 15 MB.")

    ext = Path(filename or "").suffix.lower()
    if ext not in (".geojson", ".json", ".zip"):
        raise SpatialProcessingError(
            "Format file tidak didukung. Unggah file GeoJSON (.geojson/.json) atau Shapefile terkompresi (.zip)."
        )

    if ext in (".geojson", ".json"):
        try:
            raw_text = file_bytes.decode("utf-8-sig")
            parsed_json = json.loads(raw_text)
        except Exception as exc:
            raise SpatialProcessingError(
                "File JSON/GeoJSON tidak valid atau tidak dapat dibaca."
            ) from exc

        # Support bare Feature or Geometry in addition to FeatureCollection
        if isinstance(parsed_json, dict) and parsed_json.get("type") == "Feature":
            parsed_json = {"type": "FeatureCollection", "features": [parsed_json]}
        elif isinstance(parsed_json, dict) and parsed_json.get("type") in (
            "Polygon",
            "MultiPolygon",
            "GeometryCollection",
        ):
            parsed_json = {
                "type": "FeatureCollection",
                "features": [{"type": "Feature", "properties": {}, "geometry": parsed_json}],
            }

        if not isinstance(parsed_json, dict) or not parsed_json.get("features"):
            raise SpatialProcessingError(
                "File GeoJSON tidak memiliki fitur (features) polygon."
            )

        with tempfile.TemporaryDirectory() as tmpdir:
            tmp_geojson = Path(tmpdir) / "upload.geojson"
            tmp_geojson.write_text(
                json.dumps(parsed_json, ensure_ascii=False), encoding="utf-8"
            )
            try:
                gdf = gpd.read_file(tmp_geojson)
            except Exception as exc:
                raise SpatialProcessingError(
                    f"Gagal membaca struktur geometri GeoJSON: {exc}"
                ) from exc
        return _normalize_uploaded_gdf(gdf)

    # Handle .zip Shapefile
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_path = Path(tmpdir)
        _safe_extract_zip(file_bytes, tmp_path)
        shp_files = [
            p
            for p in tmp_path.rglob("*.shp")
            if "__MACOSX" not in p.parts and not p.name.startswith("._")
        ]
        if not shp_files:
            raise SpatialProcessingError(
                "Arsip ZIP tidak berisi file .shp. Pastikan file Shapefile (.shp, .dbf, .shx, .prj) sudah dikompres dengan benar."
            )
        if len(shp_files) > 1:
            raise SpatialProcessingError(
                "Arsip ZIP berisi lebih dari satu file .shp. Mohon unggah satu layer Shapefile per arsip ZIP."
            )

        shp_path = shp_files[0]
        missing_sidecars = [
            ext_req
            for ext_req in (".shx", ".dbf")
            if not shp_path.with_suffix(ext_req).exists()
            and not shp_path.with_suffix(ext_req.upper()).exists()
        ]
        if missing_sidecars:
            raise SpatialProcessingError(
                f"Komponen Shapefile tidak lengkap di dalam ZIP (kurang file {', '.join(missing_sidecars)})."
            )

        try:
            gdf = gpd.read_file(shp_path)
        except Exception as exc:
            raise SpatialProcessingError(
                f"Gagal membaca file Shapefile dari arsip ZIP: {exc}"
            ) from exc

        return _normalize_uploaded_gdf(gdf)


def _gdf_to_geojson_dict(gdf: gpd.GeoDataFrame, include_input_fid: bool = False) -> dict[str, Any]:
    features: list[dict[str, Any]] = []
    for idx, row in gdf.iterrows():
        geom = row.geometry
        if geom is None or geom.is_empty:
            continue
        props: dict[str, Any] = {}
        for col in gdf.columns:
            if col == gdf.geometry.name:
                continue
            val = row[col]
            if val is None or (isinstance(val, float) and val != val):  # NaN check
                continue
            if hasattr(val, "item"):
                val = val.item()
            props[str(col)] = val
        if include_input_fid and "input_fid" not in props:
            props["input_fid"] = idx + 1
        features.append(
            {
                "type": "Feature",
                "properties": props,
                "geometry": mapping(geom),
            }
        )
    return {"type": "FeatureCollection", "features": features}


def run_intersect(
    store: SpatialDataStore,
    input_gdf: gpd.GeoDataFrame,
    target_layers: list[str] | None = None,
    filename: str = "upload",
) -> dict[str, Any]:
    """Intersect input polygons against selected Backend/Data/*.json layers."""
    store.ensure_loaded()

    if target_layers:
        selected_keys = [k for k in DATASET_KEY_ORDER if k in target_layers]
    else:
        selected_keys = list(DATASET_KEY_ORDER)

    if not selected_keys:
        raise SpatialProcessingError("Pilih minimal satu layer target untuk proses intersect.")

    input_union = unary_union(list(input_gdf.geometry))
    input_total_area_m2 = round(_to_metric_area_m2(input_union), 2)
    input_total_area_ha = round(input_total_area_m2 / 10000.0, 4)

    intersect_features: list[dict[str, Any]] = []
    layers_summary: list[dict[str, Any]] = []
    zone_aggregates: dict[tuple[str, str, str, str], dict[str, Any]] = {}

    feature_seq = 1

    for layer_key in selected_keys:
        loaded = store.layers.get(layer_key)
        if loaded is None:
            continue

        target_gdf = loaded.gdf
        sindex = target_gdf.sindex
        layer_matched_count = 0
        layer_area_m2 = 0.0

        for input_idx, input_row in input_gdf.iterrows():
            input_geom = input_row.geometry
            input_fid = int(input_idx) + 1
            candidate_indices = sindex.query(input_geom, predicate="intersects")
            if len(candidate_indices) == 0:
                continue

            for target_idx in candidate_indices:
                target_row = target_gdf.iloc[int(target_idx)]
                target_geom = target_row.geometry
                try:
                    raw_inter = input_geom.intersection(target_geom)
                except Exception:
                    raw_inter = make_valid(input_geom).intersection(make_valid(target_geom))

                inter_poly = _extract_polygonal_geometry(raw_inter)
                if inter_poly is None or inter_poly.is_empty:
                    continue

                area_m2 = _to_metric_area_m2(inter_poly)
                if area_m2 < MIN_INTERSECT_AREA_M2:
                    continue

                area_m2_round = round(area_m2, 2)
                area_ha_round = round(area_m2 / 10000.0, 4)
                pct = (
                    round((area_m2 / input_total_area_m2) * 100.0, 2)
                    if input_total_area_m2 > 0
                    else 0.0
                )

                namobj = str(target_row.get("NAMOBJ") or "Tidak Diketahui").strip()
                wadmkc_raw = target_row.get("WADMKC")
                wadmkc = (
                    str(wadmkc_raw).strip()
                    if wadmkc_raw is not None and str(wadmkc_raw).strip() and str(wadmkc_raw).lower() != "nan"
                    else ""
                )

                props: dict[str, Any] = {
                    "id": feature_seq,
                    "layer_key": layer_key,
                    "source_layer": loaded.label,
                    "NAMOBJ": namobj,
                    "luas_m2": area_m2_round,
                    "luas_ha": area_ha_round,
                    "persentase": pct,
                    "input_fid": input_fid,
                }
                if wadmkc:
                    props["WADMKC"] = wadmkc

                intersect_features.append(
                    {
                        "type": "Feature",
                        "properties": props,
                        "geometry": mapping(inter_poly),
                    }
                )
                feature_seq += 1
                layer_matched_count += 1
                layer_area_m2 += area_m2

                agg_key = (layer_key, loaded.label, namobj, wadmkc)
                if agg_key not in zone_aggregates:
                    zone_aggregates[agg_key] = {
                        "layer_key": layer_key,
                        "source_layer": loaded.label,
                        "namobj": namobj,
                        "wadmkc": wadmkc or None,
                        "feature_count": 0,
                        "_raw_area_m2": 0.0,
                    }
                zone_aggregates[agg_key]["feature_count"] += 1
                zone_aggregates[agg_key]["_raw_area_m2"] += area_m2

        layer_area_round = round(layer_area_m2, 2)
        layers_summary.append(
            {
                "layer_key": layer_key,
                "source_layer": loaded.label,
                "matched_features": layer_matched_count,
                "total_luas_m2": layer_area_round,
                "total_luas_ha": round(layer_area_m2 / 10000.0, 4),
                "persentase": (
                    round((layer_area_m2 / input_total_area_m2) * 100.0, 2)
                    if input_total_area_m2 > 0
                    else 0.0
                ),
            }
        )

    zones_summary: list[dict[str, Any]] = []
    for item in zone_aggregates.values():
        raw_m2 = item.pop("_raw_area_m2")
        item["total_luas_m2"] = round(raw_m2, 2)
        item["total_luas_ha"] = round(raw_m2 / 10000.0, 4)
        item["persentase"] = (
            round((raw_m2 / input_total_area_m2) * 100.0, 2)
            if input_total_area_m2 > 0
            else 0.0
        )
        zones_summary.append(item)

    zones_summary.sort(key=lambda z: z["total_luas_m2"], reverse=True)

    # Sort intersect features largest-first so small features appear clearly in tables
    intersect_geojson = {
        "type": "FeatureCollection",
        "features": intersect_features,
    }
    input_geojson = _gdf_to_geojson_dict(input_gdf, include_input_fid=True)

    return {
        "filename": filename,
        "input_feature_count": len(input_gdf),
        "input_total_luas_m2": input_total_area_m2,
        "input_total_luas_ha": input_total_area_ha,
        "matched_feature_count": len(intersect_features),
        "layers_summary": layers_summary,
        "zones_summary": zones_summary,
        "input_geojson": input_geojson,
        "intersect_geojson": intersect_geojson,
    }


def export_geojson_bytes(feature_collection: dict[str, Any]) -> bytes:
    if not isinstance(feature_collection, dict) or not feature_collection.get("features"):
        raise SpatialProcessingError("Tidak ada poligon hasil intersect untuk diekspor.")
    return json.dumps(feature_collection, ensure_ascii=False, indent=2).encode("utf-8")


def export_shapefile_zip_bytes(
    feature_collection: dict[str, Any],
    base_name: str = "hasil_intersect",
) -> bytes:
    """Convert an intersect GeoJSON FeatureCollection into a zipped ESRI Shapefile."""
    features = (
        feature_collection.get("features")
        if isinstance(feature_collection, dict)
        else None
    )
    if not features:
        raise SpatialProcessingError("Tidak ada poligon hasil intersect untuk diekspor.")

    rows: list[dict[str, Any]] = []
    geoms: list[MultiPolygon] = []

    for feat in features:
        geom_raw = feat.get("geometry")
        if not geom_raw:
            continue
        geom = _extract_polygonal_geometry(shape(geom_raw))
        if geom is None or geom.is_empty:
            continue
        props = feat.get("properties") or {}
        rows.append(
            {
                "ID": int(props.get("id") or len(rows) + 1),
                "LAYER_KEY": str(props.get("layer_key") or "")[:30],
                "SRC_LAYER": str(props.get("source_layer") or "")[:100],
                "NAMOBJ": str(props.get("NAMOBJ") or "")[:150],
                "WADMKC": str(props.get("WADMKC") or "")[:80],
                "LUAS_M2": float(props.get("luas_m2") or 0.0),
                "LUAS_HA": float(props.get("luas_ha") or 0.0),
                "PERSEN": float(props.get("persentase") or 0.0),
                "INPUT_FID": int(props.get("input_fid") or 1),
            }
        )
        geoms.append(_to_multipolygon(geom))

    if not geoms:
        raise SpatialProcessingError("Tidak ada geometri poligon valid untuk diekspor ke Shapefile.")

    gdf = gpd.GeoDataFrame(rows, geometry=geoms, crs="EPSG:4326")
    safe_stem = _sanitize_filename_stem(base_name)

    with tempfile.TemporaryDirectory() as tmpdir:
        out_dir = Path(tmpdir)
        shp_path = out_dir / f"{safe_stem}.shp"
        gdf.to_file(shp_path, driver="ESRI Shapefile", encoding="utf-8")

        zip_buffer = BytesIO()
        with zipfile.ZipFile(zip_buffer, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for sidecar in sorted(out_dir.iterdir()):
                if sidecar.is_file() and sidecar.stem == safe_stem:
                    zf.write(sidecar, arcname=sidecar.name)
        zip_buffer.seek(0)
        return zip_buffer.getvalue()


@dataclass
class CachedIntersectJob:
    job_id: str
    created_at: float
    base_filename: str
    intersect_geojson: dict[str, Any]


class IntersectJobStore:
    """Thread-safe in-memory TTL store for downloading recent intersect results."""

    def __init__(
        self,
        ttl_seconds: int = JOB_TTL_SECONDS,
        max_jobs: int = MAX_CACHED_JOBS,
    ) -> None:
        self.ttl_seconds = ttl_seconds
        self.max_jobs = max_jobs
        self._jobs: OrderedDict[str, CachedIntersectJob] = OrderedDict()
        self._lock = threading.Lock()

    def _evict_expired(self, now: float) -> None:
        expired_keys = [
            k
            for k, job in self._jobs.items()
            if now - job.created_at > self.ttl_seconds
        ]
        for k in expired_keys:
            self._jobs.pop(k, None)

    def put(self, filename: str | None, intersect_geojson: dict[str, Any]) -> str:
        now = time.time()
        job_id = uuid.uuid4().hex[:16]
        base_filename = f"{_sanitize_filename_stem(filename)}_intersect"
        with self._lock:
            self._evict_expired(now)
            while len(self._jobs) >= self.max_jobs:
                self._jobs.popitem(last=False)
            self._jobs[job_id] = CachedIntersectJob(
                job_id=job_id,
                created_at=now,
                base_filename=base_filename,
                intersect_geojson=intersect_geojson,
            )
        return job_id

    def get(self, job_id: str) -> CachedIntersectJob | None:
        now = time.time()
        with self._lock:
            self._evict_expired(now)
            job = self._jobs.get(job_id)
            if job is not None:
                self._jobs.move_to_end(job_id)
            return job
