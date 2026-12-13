import { aturanZonasi } from './spatialRules';

export interface RdtrIntensitasRow {
  subZona: string;
  kdb: string;
  klb: string;
  kdh: string;
}

export type SpatialPlanType = 'rtrw' | 'rdtr_pwj_kta' | 'rdtr_yia';

export interface SpatialPlanOption {
  id: SpatialPlanType;
  label: string;
}

export const SPATIAL_PLAN_OPTIONS: SpatialPlanOption[] = [
  { id: 'rtrw', label: 'Rencana Tata Ruang Wilayah Kab. Purworejo' },
  { id: 'rdtr_pwj_kta', label: 'RDTR Perkotaan Purworejo-Kutoarjo' },
  { id: 'rdtr_yia', label: 'RDTR Perbatasan Sekitar YIA' },
];

export interface IntensityZoneOption {
  id: string;
  code?: string;
  name: string;
  label: string;
  kdbMax: number;
  klbMax: number;
  kdhMin: number;
  kdbDisplay: string;
  klbDisplay: string;
  kdhDisplay: string;
  isTd: boolean;
  note?: string;
}

export interface ResolvedIntensitas {
  kdbMax: number;
  klbMax: number;
  kdhMin: number;
  kdbDisplay: string;
  klbDisplay: string;
  kdhDisplay: string;
  note?: string;
}

export const INTENSITAS_PWJ_KTA_FALLBACK: RdtrIntensitasRow[] = [
  { subZona: 'Perumahan Kepadatan Tinggi', kdb: '80%', klb: '1.6', kdh: '20%' },
  { subZona: 'Perumahan Kepadatan Sedang', kdb: '70%', klb: '1.4', kdh: '20%' },
  { subZona: 'Perumahan Kepadatan Rendah', kdb: '70%', klb: '1.4', kdh: '30%' },
  { subZona: 'Campuran Intensitas Tinggi', kdb: '70%', klb: '2.1', kdh: '10%' },
  { subZona: 'Campuran Intensitas Menengah/Sedang', kdb: '70%', klb: '2.1', kdh: '10%' },
  { subZona: 'Perdagangan dan jasa skala kota', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'Perdagangan dan jasa skala WP', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'Perdagangan dan jasa skala SWP', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'SPU Skala Kota', kdb: '70%', klb: '4.2', kdh: '10%' },
  { subZona: 'SPU Skala Kecamatan', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'SPU Skala Kelurahan', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'Perkantoran', kdb: '70%', klb: '4.2', kdh: '10%' },
  { subZona: 'Pergudangan', kdb: '60%', klb: '2.4', kdh: '10%' },
  { subZona: 'Kawasan Peruntukan Industri', kdb: '60%', klb: '3.6', kdh: '10%' },
  { subZona: 'Tanaman Pangan di luar LP2B', kdb: '40%', klb: '0.4', kdh: '30%' },
  { subZona: 'Tanaman Pangan LP2B', kdb: 'TD', klb: 'TD', kdh: 'TD' },
  { subZona: 'Hortikultura', kdb: '45%', klb: '0.45', kdh: '30%' },
  { subZona: 'Transportasi', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'Pertahanan dan Keamanan', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'Rimba Kota', kdb: '10%', klb: '0.2', kdh: '90%' },
  { subZona: 'Taman Kota', kdb: '20%', klb: '0.4', kdh: '80%' },
  { subZona: 'Taman Kecamatan', kdb: '20%', klb: '0.4', kdh: '80%' },
  { subZona: 'Taman Kelurahan', kdb: '20%', klb: '0.2', kdh: '80%' },
  { subZona: 'Pemakaman', kdb: '20%', klb: '0.2', kdh: '80%' },
];

export const INTENSITAS_BORDER_YIA_FALLBACK: RdtrIntensitasRow[] = [
  { subZona: 'Perumahan Kepadatan Sedang', kdb: '70%', klb: '1.4', kdh: '20%' },
  { subZona: 'Perumahan Kepadatan Rendah', kdb: '70%', klb: '1.4', kdh: '20%' },
  { subZona: 'Perdagangan dan jasa skala WP', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'Perdagangan dan jasa skala SWP', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'Kawasan Peruntukan Industri', kdb: '70%', klb: '2.1', kdh: '20%' },
  { subZona: 'SPU Skala Kecamatan', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'SPU Skala Kelurahan', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'Suaka Pesisir', kdb: '45%', klb: '0.45', kdh: '30%' },
  { subZona: 'Hortikultura', kdb: '50%', klb: '1', kdh: '30%' },
  { subZona: 'Tanaman Pangan', kdb: 'TD', klb: 'TD', kdh: 'TD' },
  { subZona: 'Perkantoran', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'Pergudangan', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'Pariwisata Pantai', kdb: '30%', klb: '1', kdh: '50%' },
  { subZona: 'Pariwisata Darat', kdb: '70%', klb: '2.1', kdh: '20%' },
  { subZona: 'Transportasi', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'Pertahanan dan Keamanan', kdb: '70%', klb: '2.8', kdh: '10%' },
  { subZona: 'Taman Kelurahan', kdb: '20%', klb: '0.2', kdh: '80%' },
  { subZona: 'Taman RW', kdb: '20%', klb: '0.2', kdh: '80%' },
  { subZona: 'Taman RT', kdb: '20%', klb: '0.2', kdh: '80%' },
  { subZona: 'Pemakaman', kdb: '20%', klb: '0.2', kdh: '80%' },
];

export const parseRdtrIntensitasCsv = (csvText: string): RdtrIntensitasRow[] => {
  const cleanText = csvText.replace(/^\uFEFF/, '');
  const lines = cleanText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const headerIdx = lines.findIndex((l) => l.toLowerCase().startsWith('sub zona;'));
  if (headerIdx === -1) return [];

  const rows: RdtrIntensitasRow[] = [];
  for (let i = headerIdx + 1; i < lines.length; i++) {
    const cols = lines[i].split(';').map((c) => c.trim());
    if (cols.length < 4 || !cols[0]) continue;
    rows.push({
      subZona: cols[0],
      kdb: cols[1] || '-',
      klb: cols[2] || '-',
      kdh: cols[3] || '-',
    });
  }
  return rows;
};

const normalizeSubZona = (s: string): string =>
  s
    .toLowerCase()
    .replace(/^zona\s+/i, '')
    .replace(/^kawasan\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();

const parseNumericValue = (raw: string, fallback: number): number => {
  const cleaned = raw.replace('%', '').replace(',', '.').trim();
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : fallback;
};

export const resolveRdtrIntensitas = (
  sourceLayerLabel: string | undefined,
  namobj: string | undefined,
  zoneName: string | undefined,
  fallbackKdb: number,
  fallbackKlb: number,
  fallbackKdh: number,
  pwjRows: RdtrIntensitasRow[] = INTENSITAS_PWJ_KTA_FALLBACK,
  borderRows: RdtrIntensitasRow[] = INTENSITAS_BORDER_YIA_FALLBACK
): ResolvedIntensitas => {
  const lowerSource = (sourceLayerLabel || '').toLowerCase();
  const isRdtr = lowerSource.includes('rdtr');

  if (!isRdtr) {
    return {
      kdbMax: fallbackKdb,
      klbMax: fallbackKlb,
      kdhMin: fallbackKdh,
      kdbDisplay: `${fallbackKdb}%`,
      klbDisplay: `${fallbackKlb}`,
      kdhDisplay: `${fallbackKdh}%`,
    };
  }

  const isBorder =
    lowerSource.includes('yia') ||
    lowerSource.includes('perbatasan') ||
    lowerSource.includes('border');

  const rows = isBorder
    ? borderRows.length > 0
      ? borderRows
      : INTENSITAS_BORDER_YIA_FALLBACK
    : pwjRows.length > 0
    ? pwjRows
    : INTENSITAS_PWJ_KTA_FALLBACK;

  const rawName = (namobj || zoneName || '').trim();
  const lowerName = rawName.toLowerCase();
  const normName = normalizeSubZona(rawName);

  // Special case 1: RDTR PWJ-KTA Tanaman Pangan (memiliki 2 baris: LP2B & di luar LP2B)
  if (!isBorder && lowerName.includes('tanaman pangan')) {
    const lp2b = rows.find((r) => r.subZona.toLowerCase().includes('lp2b') && !r.subZona.toLowerCase().includes('luar'));
    const nonLp2b = rows.find((r) => r.subZona.toLowerCase().includes('luar lp2b'));
    if (lp2b && nonLp2b) {
      return {
        kdbMax: parseNumericValue(nonLp2b.kdb, 40),
        klbMax: parseNumericValue(nonLp2b.klb, 0.4),
        kdhMin: parseNumericValue(nonLp2b.kdh, 30),
        kdbDisplay: `${lp2b.kdb} / ${nonLp2b.kdb}`,
        klbDisplay: `${lp2b.klb} / ${nonLp2b.klb}`,
        kdhDisplay: `${lp2b.kdh} / ${nonLp2b.kdh}`,
        note: `LP2B: KDB ${lp2b.kdb}, KLB ${lp2b.klb}, KDH ${lp2b.kdh} · Di luar LP2B: KDB ${nonLp2b.kdb}, KLB ${nonLp2b.klb}, KDH ${nonLp2b.kdh} (TD = Tidak Diizinkan)`,
      };
    }
  }

  // Special case 2: RDTR Border Pariwisata (memiliki 2 baris: Pantai & Darat)
  if (isBorder && lowerName.includes('pariwisata')) {
    const pantai = rows.find((r) => r.subZona.toLowerCase().includes('pantai'));
    const darat = rows.find((r) => r.subZona.toLowerCase().includes('darat'));
    if (pantai && darat) {
      return {
        kdbMax: parseNumericValue(darat.kdb, 70),
        klbMax: parseNumericValue(darat.klb, 2.1),
        kdhMin: parseNumericValue(darat.kdh, 20),
        kdbDisplay: `${pantai.kdb} / ${darat.kdb}`,
        klbDisplay: `${pantai.klb} / ${darat.klb}`,
        kdhDisplay: `${pantai.kdh} / ${darat.kdh}`,
        note: `Pariwisata Pantai: KDB ${pantai.kdb}, KLB ${pantai.klb}, KDH ${pantai.kdh} · Pariwisata Darat: KDB ${darat.kdb}, KLB ${darat.klb}, KDH ${darat.kdh}`,
      };
    }
  }

  // Exact or normalized match
  const matched =
    rows.find((r) => r.subZona.toLowerCase() === lowerName) ||
    rows.find((r) => normalizeSubZona(r.subZona) === normName);

  if (!matched) {
    return {
      kdbMax: fallbackKdb,
      klbMax: fallbackKlb,
      kdhMin: fallbackKdh,
      kdbDisplay: `${fallbackKdb}%`,
      klbDisplay: `${fallbackKlb}`,
      kdhDisplay: `${fallbackKdh}%`,
    };
  }

  const isTd =
    matched.kdb.toUpperCase() === 'TD' ||
    matched.klb.toUpperCase() === 'TD' ||
    matched.kdh.toUpperCase() === 'TD';

  return {
    kdbMax: parseNumericValue(matched.kdb, isTd ? 0 : fallbackKdb),
    klbMax: parseNumericValue(matched.klb, isTd ? 0 : fallbackKlb),
    kdhMin: parseNumericValue(matched.kdh, isTd ? 100 : fallbackKdh),
    kdbDisplay: matched.kdb,
    klbDisplay: matched.klb,
    kdhDisplay: matched.kdh,
    note: isTd ? 'TD = Tidak Diizinkan / Tidak Ditentukan' : undefined,
  };
};

export const RTRW_SIMULATION_ZONE_CODES = [
  'PK',
  'PD',
  'P-1',
  'P-2',
  'KR',
  'P-3',
  'P-4',
  'IK-2',
  'KPI',
  'W',
  'KHP',
  'MN',
  'PTL',
  'HK',
  'HL',
  'SP',
  'SPS',
  'EM',
  'BA',
  'SS',
  'DW',
  'LGE-4',
  'CB',
] as const;

const rdtrRowToIntensityOption = (row: RdtrIntensitasRow): IntensityZoneOption => {
  const isTd =
    row.kdb.toUpperCase() === 'TD' ||
    row.klb.toUpperCase() === 'TD' ||
    row.kdh.toUpperCase() === 'TD';

  return {
    id: row.subZona,
    name: row.subZona,
    label: row.subZona,
    kdbMax: parseNumericValue(row.kdb, 0),
    klbMax: parseNumericValue(row.klb, 0),
    kdhMin: parseNumericValue(row.kdh, 100),
    kdbDisplay: row.kdb,
    klbDisplay: row.klb,
    kdhDisplay: row.kdh,
    isTd,
    note: isTd ? 'TD = Tidak Diizinkan' : undefined,
  };
};

export const getIntensityOptionsForPlan = (
  planType: SpatialPlanType,
  pwjRows: RdtrIntensitasRow[] = INTENSITAS_PWJ_KTA_FALLBACK,
  borderRows: RdtrIntensitasRow[] = INTENSITAS_BORDER_YIA_FALLBACK
): IntensityZoneOption[] => {
  if (planType === 'rtrw') {
    return RTRW_SIMULATION_ZONE_CODES.map((code) => {
      const item = aturanZonasi[code];
      const kdbMax = item?.intensitasBangunan?.kdbMax ?? 0;
      const klbMax = item?.intensitasBangunan?.klbMax ?? 0;
      const kdhMin = item?.intensitasBangunan?.kdhMin ?? 100;
      return {
        id: item.kodeZona,
        code: item.kodeZona,
        name: item.namaKawasan,
        label: `${item.kodeZona} — ${item.namaKawasan}`,
        kdbMax,
        klbMax,
        kdhMin,
        kdbDisplay: `${kdbMax}%`,
        klbDisplay: `${klbMax}`,
        kdhDisplay: `${kdhMin}%`,
        isTd: false,
      };
    });
  }

  const rows =
    planType === 'rdtr_yia'
      ? borderRows.length > 0
        ? borderRows
        : INTENSITAS_BORDER_YIA_FALLBACK
      : pwjRows.length > 0
      ? pwjRows
      : INTENSITAS_PWJ_KTA_FALLBACK;

  return rows.map(rdtrRowToIntensityOption);
};

export const inferSpatialPlanFromSourceLayer = (sourceLayer?: string): SpatialPlanType => {
  const lower = (sourceLayer || '').toLowerCase();
  if (!lower.includes('rdtr')) return 'rtrw';
  if (lower.includes('yia') || lower.includes('perbatasan') || lower.includes('border')) {
    return 'rdtr_yia';
  }
  return 'rdtr_pwj_kta';
};

export const findMatchingIntensityOption = (
  planType: SpatialPlanType,
  options: IntensityZoneOption[],
  zoneCode?: string,
  subZoneName?: string
): IntensityZoneOption => {
  if (planType === 'rtrw') {
    const rawCode = (zoneCode || '').trim().toUpperCase();
    const aliasMap: Record<string, string> = {
      HPT: 'KHP',
      HP: 'KHP',
      'HPT/W': 'KHP',
      MBT: 'MN',
      P1: 'P-1',
    };
    const normalizedCode = aliasMap[rawCode] || rawCode;
    const byCode =
      options.find((opt) => opt.id.toUpperCase() === normalizedCode) ||
      options.find((opt) => opt.code?.toUpperCase() === normalizedCode);
    if (byCode) return byCode;
  }

  if (subZoneName) {
    const rawName = subZoneName.trim();
    const lowerName = rawName.toLowerCase();
    const normName = normalizeSubZona(rawName);

    if (planType === 'rdtr_pwj_kta' && lowerName.includes('tanaman pangan')) {
      const nonLp2b = options.find((opt) => opt.name.toLowerCase().includes('luar lp2b'));
      if (nonLp2b) return nonLp2b;
    }
    if (planType === 'rdtr_yia' && lowerName.includes('pariwisata')) {
      const darat = options.find((opt) => opt.name.toLowerCase().includes('darat'));
      if (darat) return darat;
    }

    const byName =
      options.find((opt) => opt.name.toLowerCase() === lowerName) ||
      options.find((opt) => normalizeSubZona(opt.name) === normName) ||
      options.find(
        (opt) =>
          normalizeSubZona(opt.name).includes(normName) ||
          normName.includes(normalizeSubZona(opt.name))
      );
    if (byName) return byName;
  }

  return options[0];
};

