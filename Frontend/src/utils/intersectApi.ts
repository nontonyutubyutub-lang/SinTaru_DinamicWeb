import {
  IntersectApiResponse,
  IntersectFeatureCollection,
  TargetLayerKey,
} from '../types/intersect';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function buildApiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

async function extractErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const payload = await response.json();
      if (payload && typeof payload.error === 'string' && payload.error.trim()) {
        return payload.error;
      }
    }
    const text = await response.text();
    if (text.trim()) return text.slice(0, 240);
  } catch {
    // ignore parse failure
  }
  return fallback;
}

export async function uploadAndIntersectPolygon(
  file: File,
  targetLayers: TargetLayerKey[]
): Promise<IntersectApiResponse> {
  const formData = new FormData();
  formData.append('file', file);
  if (targetLayers.length > 0) {
    formData.append('layers', targetLayers.join(','));
  }

  let response: Response;
  try {
    response = await fetch(buildApiUrl('/api/intersect'), {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error(
      'Tidak dapat terhubung ke server backend GIS. Pastikan backend Python berjalan di port 8000.'
    );
  }

  if (!response.ok) {
    const msg = await extractErrorMessage(
      response,
      `Gagal memproses intersect (HTTP ${response.status}).`
    );
    throw new Error(msg);
  }

  return (await response.json()) as IntersectApiResponse;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function sanitizeBaseName(filename: string): string {
  const stem = filename.replace(/\.[^.]+$/, '').trim() || 'hasil_intersect';
  return `${stem.replace(/[^a-zA-Z0-9_-]+/g, '_')}_intersect`;
}

export async function downloadIntersectResult(
  jobId: string,
  format: 'geojson' | 'shp',
  fallbackCollection?: IntersectFeatureCollection,
  originalFilename?: string
): Promise<void> {
  const baseName = sanitizeBaseName(originalFilename || 'hasil');
  const ext = format === 'shp' ? 'zip' : 'geojson';
  const expectedName = `${baseName}.${ext}`;

  let response = await fetch(
    buildApiUrl(`/api/download/${encodeURIComponent(jobId)}?format=${format}`)
  );

  if (response.status === 404 && fallbackCollection) {
    response = await fetch(buildApiUrl('/api/export'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        format,
        filename: baseName,
        feature_collection: fallbackCollection,
      }),
    });
  }

  if (!response.ok) {
    const msg = await extractErrorMessage(
      response,
      `Gagal mengunduh file hasil intersect (${format.toUpperCase()}).`
    );
    throw new Error(msg);
  }

  const blob = await response.blob();
  triggerBlobDownload(blob, expectedName);
}
