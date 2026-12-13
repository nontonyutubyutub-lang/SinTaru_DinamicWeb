from __future__ import annotations

from io import BytesIO
import json
from pathlib import Path
import tempfile
import unittest
import zipfile

import geopandas as gpd
from shapely.geometry import Point, Polygon
from starlette.testclient import TestClient

from Backend.main import app


def _make_purworejo_polygon_wgs84() -> Polygon:
    # Area around Purworejo town (~110.005E, -7.715S) overlapping pola_ruang & RDTR_PWJ-KTA
    return Polygon(
        [
            (110.000, -7.720),
            (110.012, -7.720),
            (110.012, -7.710),
            (110.000, -7.710),
            (110.000, -7.720),
        ]
    )


def _build_shapefile_zip_bytes(gdf: gpd.GeoDataFrame, stem: str = "test_poly") -> bytes:
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_path = Path(tmpdir)
        shp_path = tmp_path / f"{stem}.shp"
        gdf.to_file(shp_path, driver="ESRI Shapefile", encoding="utf-8")
        buf = BytesIO()
        with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for item in tmp_path.iterdir():
                if item.is_file() and item.stem == stem:
                    zf.write(item, arcname=item.name)
        buf.seek(0)
        return buf.getvalue()


class BackendIntersectTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls._ctx = TestClient(app)
        cls.client = cls._ctx.__enter__()

    @classmethod
    def tearDownClass(cls) -> None:
        cls._ctx.__exit__(None, None, None)

    def test_health_loads_all_three_datasets(self) -> None:
        resp = self.client.get("/api/health")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["status"], "ok")
        layers = data["layers"]
        self.assertEqual(layers["pola_ruang"]["feature_count"], 859)
        self.assertEqual(layers["rdtr_pwj_kta"]["feature_count"], 931)
        self.assertEqual(layers["rdtr_border"]["feature_count"], 1350)

    def test_intersect_geojson_and_download_formats(self) -> None:
        poly = _make_purworejo_polygon_wgs84()
        geojson_payload = {
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "properties": {"name": "Bidang Uji Purworejo"},
                    "geometry": json.loads(gpd.GeoSeries([poly]).to_json())["features"][0]["geometry"],
                }
            ],
        }
        resp = self.client.post(
            "/api/intersect",
            files={"file": ("bidang_uji.geojson", json.dumps(geojson_payload).encode("utf-8"), "application/geo+json")},
        )
        self.assertEqual(resp.status_code, 200, resp.text)
        body = resp.json()
        self.assertIn("job_id", body)
        self.assertGreater(body["input_total_luas_m2"], 1_000_000)
        self.assertGreater(body["matched_feature_count"], 0)
        self.assertGreater(len(body["zones_summary"]), 0)

        first_feat = body["intersect_geojson"]["features"][0]
        self.assertIn("NAMOBJ", first_feat["properties"])
        self.assertIn("luas_m2", first_feat["properties"])
        self.assertIn("persentase", first_feat["properties"])

        # Download GeoJSON
        dl_geojson = self.client.get(f"/api/download/{body['job_id']}?format=geojson")
        self.assertEqual(dl_geojson.status_code, 200)
        parsed_dl = json.loads(dl_geojson.content.decode("utf-8"))
        self.assertEqual(len(parsed_dl["features"]), body["matched_feature_count"])

        # Download Shapefile ZIP & verify readable by GeoPandas
        dl_shp = self.client.get(f"/api/download/{body['job_id']}?format=shp")
        self.assertEqual(dl_shp.status_code, 200)
        self.assertEqual(dl_shp.headers["content-type"], "application/zip")

        with tempfile.TemporaryDirectory() as tmpdir:
            zip_path = Path(tmpdir) / "result.zip"
            zip_path.write_bytes(dl_shp.content)
            with zipfile.ZipFile(zip_path, "r") as zf:
                names = zf.namelist()
                self.assertTrue(any(n.endswith(".shp") for n in names))
                self.assertTrue(any(n.endswith(".dbf") for n in names))
                self.assertTrue(any(n.endswith(".prj") for n in names))
                zf.extractall(tmpdir)
            shp_file = next(Path(tmpdir).glob("*.shp"))
            out_gdf = gpd.read_file(shp_file)
            self.assertEqual(len(out_gdf), body["matched_feature_count"])
            self.assertEqual(str(out_gdf.crs).upper(), "EPSG:4326")

        # Verify POST /api/export fallback works even without job cache
        fallback_shp = self.client.post(
            "/api/export",
            json={
                "format": "shp",
                "filename": "fallback_uji",
                "feature_collection": body["intersect_geojson"],
            },
        )
        self.assertEqual(fallback_shp.status_code, 200)
        self.assertEqual(fallback_shp.headers["content-type"], "application/zip")

    def test_intersect_zipped_shapefile_with_utm_reprojection(self) -> None:
        poly_wgs = _make_purworejo_polygon_wgs84()
        gdf_utm = gpd.GeoDataFrame(
            [{"KETERANGAN": "Area UTM"}],
            geometry=[poly_wgs],
            crs="EPSG:4326",
        ).to_crs("EPSG:32749")

        zip_bytes = _build_shapefile_zip_bytes(gdf_utm, stem="area_utm")
        resp = self.client.post(
            "/api/intersect",
            data={"layers": "rdtr_pwj_kta"},
            files={"file": ("area_utm.zip", zip_bytes, "application/zip")},
        )
        self.assertEqual(resp.status_code, 200, resp.text)
        body = resp.json()
        self.assertEqual(len(body["layers_summary"]), 1)
        self.assertEqual(body["layers_summary"][0]["layer_key"], "rdtr_pwj_kta")
        self.assertGreater(body["matched_feature_count"], 0)

    def test_rejects_non_polygon_and_invalid_zip(self) -> None:
        point_fc = {
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "properties": {},
                    "geometry": json.loads(gpd.GeoSeries([Point(110.0, -7.7)]).to_json())["features"][0]["geometry"],
                }
            ],
        }
        resp_pt = self.client.post(
            "/api/intersect",
            files={"file": ("point.geojson", json.dumps(point_fc).encode("utf-8"), "application/json")},
        )
        self.assertEqual(resp_pt.status_code, 400)

        bad_zip = BytesIO()
        with zipfile.ZipFile(bad_zip, "w") as zf:
            zf.writestr("readme.txt", "no shapefile here")
        resp_zip = self.client.post(
            "/api/intersect",
            files={"file": ("empty.zip", bad_zip.getvalue(), "application/zip")},
        )
        self.assertEqual(resp_zip.status_code, 400)


if __name__ == "__main__":
    unittest.main()
