export interface TilePointXY {
  x: number;
  y: number;
}

export interface DecodedPolygon {
  rings: Array<Array<TilePointXY>>;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface DecodedLine {
  parts: Array<Array<TilePointXY>>;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface ExtractedGeoJsonFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties: Record<string, any>;
}

export function latLngToTilePoint(
  lat: number,
  lng: number,
  z: number,
  extent: number = 4096
): { z: number; x: number; y: number; px: number; py: number } {
  const n = Math.pow(2, z);
  const clampedLat = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const fx = ((lng + 180) / 360) * n;
  const latRad = (clampedLat * Math.PI) / 180;
  const fy =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  const x = Math.max(0, Math.min(n - 1, Math.floor(fx)));
  const y = Math.max(0, Math.min(n - 1, Math.floor(fy)));
  const px = (fx - x) * extent;
  const py = (fy - y) * extent;
  return { z, x, y, px, py };
}

export function isPointInRingXY(
  px: number,
  py: number,
  ring: Array<TilePointXY>
): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i].x;
    const yi = ring[i].y;
    const xj = ring[j].x;
    const yj = ring[j].y;
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isPointInDecodedPolygon(
  px: number,
  py: number,
  poly: DecodedPolygon
): boolean {
  if (px < poly.minX || px > poly.maxX || py < poly.minY || py > poly.maxY) {
    return false;
  }
  const { rings } = poly;
  if (!rings.length || !isPointInRingXY(px, py, rings[0])) return false;
  for (let i = 1; i < rings.length; i++) {
    if (isPointInRingXY(px, py, rings[i])) return false;
  }
  return true;
}

export function pointToSegmentDistanceSq(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    const ex = px - ax;
    const ey = py - ay;
    return ex * ex + ey * ey;
  }
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  const rx = px - projX;
  const ry = py - projY;
  return rx * rx + ry * ry;
}

export function isPointNearDecodedLine(
  px: number,
  py: number,
  line: DecodedLine,
  toleranceSq: number,
  tolerance: number
): boolean {
  if (
    px < line.minX - tolerance ||
    px > line.maxX + tolerance ||
    py < line.minY - tolerance ||
    py > line.maxY + tolerance
  ) {
    return false;
  }
  for (let pIdx = 0; pIdx < line.parts.length; pIdx++) {
    const part = line.parts[pIdx];
    for (let i = 0; i < part.length - 1; i++) {
      const a = part[i];
      const b = part[i + 1];
      if (pointToSegmentDistanceSq(px, py, a.x, a.y, b.x, b.y) <= toleranceSq) {
        return true;
      }
    }
  }
  return false;
}

export function parseDashArray(dash?: string): number[] {
  if (!dash) return [];
  return dash
    .split(',')
    .map((part) => Number(part.trim()))
    .filter((num) => Number.isFinite(num) && num > 0);
}

export function deduplicatePointFeatures(
  features: ExtractedGeoJsonFeature[]
): ExtractedGeoJsonFeature[] {
  const seen = new Set<string>();
  const result: ExtractedGeoJsonFeature[] = [];
  for (const f of features) {
    const [lng, lat] = f.geometry.coordinates;
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;
    const name = String(f.properties?.NAMOBJ || f.properties?.NAMA_ || f.properties?.REMARK || '');
    const key = `${name}|${lng.toFixed(4)}|${lat.toFixed(4)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(f);
  }
  return result;
}
