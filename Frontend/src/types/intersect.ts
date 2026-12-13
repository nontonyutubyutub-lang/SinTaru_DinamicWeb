export type TargetLayerKey = 'pola_ruang' | 'rdtr_pwj_kta' | 'rdtr_border';

export interface TargetLayerOption {
  key: TargetLayerKey;
  label: string;
  shortLabel: string;
  description: string;
}

export const TARGET_LAYER_OPTIONS: TargetLayerOption[] = [
  {
    key: 'pola_ruang',
    label: 'Rencana Tata Ruang Wilayah Kab. Purworejo',
    shortLabel: 'RTRW Pola Ruang',
    description: 'pola_ruang.json',
  },
  {
    key: 'rdtr_pwj_kta',
    label: 'RDTR Perkotaan Purworejo-Kutoarjo',
    shortLabel: 'RDTR PWJ-KTA',
    description: 'RDTR_PWJ-KTA.json',
  },
  {
    key: 'rdtr_border',
    label: 'RDTR Perbatasan Sekitar YIA',
    shortLabel: 'RDTR YIA',
    description: 'RDTR_Border.json',
  },
];

export interface IntersectFeatureProperties {
  id: number;
  layer_key: TargetLayerKey;
  source_layer: string;
  NAMOBJ: string;
  WADMKC?: string;
  luas_m2: number;
  luas_ha: number;
  persentase: number;
  input_fid: number;
  [key: string]: unknown;
}

export interface GeoJsonGeometry {
  type: string;
  coordinates: unknown;
}

export interface IntersectGeoJsonFeature {
  type: 'Feature';
  properties: IntersectFeatureProperties;
  geometry: GeoJsonGeometry;
}

export interface IntersectFeatureCollection {
  type: 'FeatureCollection';
  features: IntersectGeoJsonFeature[];
}

export interface InputFeatureCollection {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: Record<string, unknown>;
    geometry: GeoJsonGeometry;
  }>;
}

export interface IntersectLayerSummary {
  layer_key: TargetLayerKey;
  source_layer: string;
  matched_features: number;
  total_luas_m2: number;
  total_luas_ha: number;
  persentase: number;
}

export interface IntersectZoneSummary {
  layer_key: TargetLayerKey;
  source_layer: string;
  namobj: string;
  wadmkc?: string | null;
  feature_count: number;
  total_luas_m2: number;
  total_luas_ha: number;
  persentase: number;
}

export interface IntersectApiResponse {
  job_id: string;
  filename: string;
  input_feature_count: number;
  input_total_luas_m2: number;
  input_total_luas_ha: number;
  matched_feature_count: number;
  layers_summary: IntersectLayerSummary[];
  zones_summary: IntersectZoneSummary[];
  input_geojson: InputFeatureCollection;
  intersect_geojson: IntersectFeatureCollection;
}
