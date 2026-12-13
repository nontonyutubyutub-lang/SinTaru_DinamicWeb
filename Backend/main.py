from __future__ import annotations

from contextlib import asynccontextmanager
import json
from typing import Any

from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.cors import CORSMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse, Response
from starlette.routing import Route

from Backend.spatial_engine import (
    DATASET_KEY_ORDER,
    IntersectJobStore,
    SpatialDataStore,
    SpatialProcessingError,
    export_geojson_bytes,
    export_shapefile_zip_bytes,
    parse_uploaded_polygon,
    run_intersect,
)

data_store = SpatialDataStore()
job_store = IntersectJobStore()


@asynccontextmanager
async def lifespan(_app: Starlette):
    data_store.load_all()
    yield


async def health_endpoint(_request: Request) -> JSONResponse:
    data_store.ensure_loaded()
    return JSONResponse(
        {
            "status": "ok",
            "layers": data_store.status(),
        }
    )


async def intersect_endpoint(request: Request) -> JSONResponse:
    try:
        form = await request.form()
    except Exception as exc:
        return JSONResponse(
            {"error": f"Request harus berupa multipart/form-data: {exc}"},
            status_code=400,
        )

    upload = form.get("file")
    if upload is None or not hasattr(upload, "read"):
        return JSONResponse(
            {"error": "Field 'file' wajib diisi dengan file GeoJSON atau Shapefile (.zip)."},
            status_code=400,
        )

    raw_layers = form.get("layers")
    target_layers: list[str] | None = None
    if isinstance(raw_layers, str) and raw_layers.strip():
        requested = [part.strip() for part in raw_layers.split(",") if part.strip()]
        invalid_layers = [k for k in requested if k not in DATASET_KEY_ORDER]
        if invalid_layers:
            return JSONResponse(
                {"error": f"Layer target tidak dikenal: {', '.join(invalid_layers)}"},
                status_code=400,
            )
        target_layers = requested

    filename = getattr(upload, "filename", "upload.geojson") or "upload.geojson"
    try:
        file_bytes = await upload.read()
    finally:
        if hasattr(upload, "close"):
            await upload.close()

    try:
        input_gdf = parse_uploaded_polygon(file_bytes, filename)
        result = run_intersect(
            store=data_store,
            input_gdf=input_gdf,
            target_layers=target_layers,
            filename=filename,
        )
        job_id = job_store.put(filename, result["intersect_geojson"])
        result["job_id"] = job_id
        return JSONResponse(result)
    except SpatialProcessingError as exc:
        return JSONResponse({"error": str(exc)}, status_code=400)
    except Exception as exc:
        return JSONResponse(
            {"error": f"Terjadi kesalahan saat memproses intersect spasial: {exc}"},
            status_code=500,
        )


def _build_export_response(
    feature_collection: dict[str, Any],
    fmt: str,
    base_filename: str,
) -> Response:
    fmt_norm = (fmt or "geojson").strip().lower()
    if fmt_norm in ("shp", "shapefile", "zip"):
        payload = export_shapefile_zip_bytes(feature_collection, base_name=base_filename)
        return Response(
            content=payload,
            media_type="application/zip",
            headers={
                "Content-Disposition": f'attachment; filename="{base_filename}.zip"',
            },
        )
    if fmt_norm == "geojson":
        payload = export_geojson_bytes(feature_collection)
        return Response(
            content=payload,
            media_type="application/geo+json; charset=utf-8",
            headers={
                "Content-Disposition": f'attachment; filename="{base_filename}.geojson"',
            },
        )
    return JSONResponse(
        {"error": "Format export tidak didukung. Gunakan 'geojson' atau 'shp'."},
        status_code=400,
    )


async def download_job_endpoint(request: Request) -> Response:
    job_id = request.path_params.get("job_id", "")
    fmt = request.query_params.get("format", "geojson")
    job = job_store.get(job_id)
    if job is None:
        return JSONResponse(
            {"error": "Hasil intersect tidak ditemukan atau sudah kedaluwarsa. Gunakan fallback export."},
            status_code=404,
        )
    try:
        return _build_export_response(job.intersect_geojson, fmt, job.base_filename)
    except SpatialProcessingError as exc:
        return JSONResponse({"error": str(exc)}, status_code=400)


async def export_payload_endpoint(request: Request) -> Response:
    try:
        body = await request.json()
    except json.JSONDecodeError:
        return JSONResponse({"error": "Body request harus berupa JSON valid."}, status_code=400)

    fmt = str(body.get("format") or "geojson")
    base_filename = str(body.get("filename") or "hasil_intersect")
    feature_collection = body.get("feature_collection")

    try:
        return _build_export_response(feature_collection, fmt, base_filename)
    except SpatialProcessingError as exc:
        return JSONResponse({"error": str(exc)}, status_code=400)


routes = [
    Route("/api/health", health_endpoint, methods=["GET"]),
    Route("/api/intersect", intersect_endpoint, methods=["POST"]),
    Route("/api/download/{job_id}", download_job_endpoint, methods=["GET"]),
    Route("/api/export", export_payload_endpoint, methods=["POST"]),
]

middleware = [
    Middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )
]

app = Starlette(
    debug=False,
    routes=routes,
    middleware=middleware,
    lifespan=lifespan,
)
