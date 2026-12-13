import type L from 'leaflet';

export interface StrukturPerkotaanClassification {
  kind: 'pusat_permukiman' | 'terminal_b' | 'terminal_c' | 'stasiun' | 'pelabuhan' | 'terminal_khusus' | 'energi' | 'telekomunikasi' | 'sda' | 'tpa' | 'ipal' | 'limbah_b3' | 'evakuasi' | 'default';
  label: string;
  color: string;
  tooltipTitle: string;
}

export function getStrukturRuangLineStyle(
  feature: { properties?: Record<string, any> } | null | undefined,
  opacity: number = 0.9
): L.PathOptions {
  const cat = String(feature?.properties?._srCategory || '');
  const name = String(
    feature?.properties?.NAMOBJ ||
      feature?.properties?.NAMA_ ||
      feature?.properties?.REMARK ||
      ''
  ).toLowerCase();
  const op = Math.max(0, Math.min(1, opacity));

  // 1. Transportasi Darat (9 kelas Sistem Jaringan Transportasi + fallback)
  if (name.includes('arteri') || name.includes('jkp-1') || name.includes('lintas')) {
    return { stroke: true, color: '#dc2626', weight: 4, opacity: op };
  }
  if (name.includes('kolektor primer') || name.includes('jkp-2')) {
    return { stroke: true, color: '#ea580c', weight: 3.2, opacity: op };
  }
  if (name.includes('kolektor sekunder')) {
    return { stroke: true, color: '#f59e0b', weight: 2.5, opacity: op };
  }
  if (name.includes('kolektor')) {
    return { stroke: true, color: '#ea580c', weight: 3, opacity: op };
  }
  if (name.includes('strategis')) {
    return { stroke: true, color: '#16a34a', weight: 2.5, dashArray: '6, 4', opacity: op };
  }
  if (name.includes('kereta') || name.includes('ka ') || name.includes('rel')) {
    return { stroke: true, color: '#0f172a', weight: 2.8, dashArray: '8, 4', opacity: op };
  }
  if (name.includes('lokal primer')) {
    return { stroke: true, color: '#eab308', weight: 2, opacity: op };
  }
  if (name.includes('lokal sekunder') || name.includes('lokal')) {
    return { stroke: true, color: '#ca8a04', weight: 1.5, opacity: op };
  }
  if (name.includes('lingkungan')) {
    return { stroke: true, color: '#64748b', weight: 1.2, opacity: Math.max(0.15, op * 0.85) };
  }
  if (name.includes('khusus')) {
    return { stroke: true, color: '#7c3aed', weight: 2.2, dashArray: '4, 3', opacity: op };
  }
  if (name.includes('sekunder')) {
    return { stroke: true, color: '#facc15', weight: 1.6, opacity: op };
  }

  // 2. Transportasi Laut
  if (name.includes('pelayaran') || name.includes('alur')) {
    return { stroke: true, color: '#2563eb', weight: 2.2, dashArray: '6, 4', opacity: op };
  }

  // 3. Jaringan Energi
  if (
    name.includes('sutt') ||
    name.includes('sutet') ||
    name.includes('tegangan tinggi') ||
    name.includes('tegangan ekstra')
  ) {
    return { stroke: true, color: '#dc2626', weight: 2.5, opacity: op };
  }
  if (name.includes('sutm') || name.includes('tegangan menengah')) {
    return { stroke: true, color: '#2563eb', weight: 2, opacity: op };
  }

  // 4. Telekomunikasi
  if (
    cat === 'telekomunikasi' ||
    name.includes('telekomunikasi') ||
    name.includes('serat optik') ||
    name.includes('fiber')
  ) {
    return { stroke: true, color: '#16a34a', weight: 2, dashArray: '5, 3', opacity: op };
  }

  // 5. Sumber Daya Air
  if (name.includes('irigasi primer') || name.includes('primer')) {
    return { stroke: true, color: '#0284c7', weight: 3.5, opacity: op };
  }
  if (name.includes('irigasi sekunder') || name.includes('sekunder') || name.includes('tanggul')) {
    return { stroke: true, color: '#38bdf8', weight: 2, opacity: op };
  }
  if (name.includes('air baku') || name.includes('spam') || name.includes('bersih')) {
    return { stroke: true, color: '#0ea5e9', weight: 2.2, dashArray: '6, 3', opacity: op };
  }
  if (cat === 'sumber_daya_air') {
    return { stroke: true, color: '#0284c7', weight: 2.5, opacity: op };
  }

  // 6. Prasarana Lainnya
  if (name.includes('evakuasi') || name.includes('bencana')) {
    return { stroke: true, color: '#f97316', weight: 2.5, dashArray: '6, 3', opacity: op };
  }

  return { stroke: true, color: '#64748b', weight: 1.8, opacity: Math.max(0.15, op * 0.9) };
}

export function classifyStrukturPerkotaanPoint(
  feature: { properties?: Record<string, any> } | null | undefined
): StrukturPerkotaanClassification {
  const cat = String(feature?.properties?._srCategory || '');
  const rawName = String(
    feature?.properties?.NAMOBJ ||
      feature?.properties?.NAMA_ ||
      feature?.properties?.REMARK ||
      ''
  );
  const name = rawName.toLowerCase();

  if (
    cat === 'pusat_permukiman' ||
    name.includes('pkl') ||
    name.includes('ppk') ||
    name.includes('ppl') ||
    name.includes('kegiatan lokal') ||
    name.includes('pelayanan kawasan') ||
    name.includes('pelayanan lingkungan')
  ) {
    const isPkl = name.includes('pkl') || name.includes('kegiatan lokal');
    const isPpk = name.includes('ppk') || name.includes('pelayanan kawasan');
    return {
      kind: 'pusat_permukiman',
      label: isPkl ? 'PKL' : isPpk ? 'PPK' : 'PPL',
      color: isPkl ? '#EF4444' : isPpk ? '#3B82F6' : '#10B981',
      tooltipTitle: isPkl
        ? 'Pusat Kegiatan Lokal (PKL)'
        : isPpk
        ? 'Pusat Pelayanan Kawasan (PPK)'
        : 'Pusat Pelayanan Lingkungan (PPL)',
    };
  }

  if (name.includes('terminal') && (name.includes('tipe b') || name.includes(' b'))) {
    return { kind: 'terminal_b', label: 'B', color: '#000000', tooltipTitle: 'Terminal Penumpang Tipe B' };
  }
  if (name.includes('terminal') && (name.includes('tipe c') || name.includes(' c'))) {
    return { kind: 'terminal_c', label: 'C', color: '#000000', tooltipTitle: 'Terminal Penumpang Tipe C' };
  }
  if (name.includes('stasiun')) {
    return { kind: 'stasiun', label: 'KA', color: '#0f172a', tooltipTitle: 'Stasiun Kereta Api' };
  }
  if (name.includes('pelabuhan pengumpan') || name.includes('pengumpan') || name.includes('ppi')) {
    return { kind: 'pelabuhan', label: 'PPI', color: '#2563eb', tooltipTitle: 'Pelabuhan Perikanan Pantai (PPI) Kertojayan' };
  }
  if (name.includes('terminal khusus') || name.includes('pelabuhan khusus')) {
    return { kind: 'terminal_khusus', label: 'K', color: '#000000', tooltipTitle: 'Terminal / Prasarana Khusus' };
  }
  if (
    name.includes('gardu') ||
    name.includes('plta') ||
    name.includes('pltu') ||
    name.includes('pltp') ||
    name.includes('pltmh') ||
    name.includes('plts') ||
    name.includes('pltm')
  ) {
    return { kind: 'energi', label: 'GI', color: '#eab308', tooltipTitle: rawName };
  }
  if (name.includes('bts') || name.includes('menara') || cat === 'telekomunikasi') {
    return { kind: 'telekomunikasi', label: 'BTS', color: '#dc2626', tooltipTitle: 'Menara BTS (Jaringan Bergerak)' };
  }
  if (name.includes('bendungan') || name.includes('waduk') || name.includes('embung') || cat === 'titik_sda') {
    return { kind: 'sda', label: 'SDA', color: '#0284c7', tooltipTitle: rawName || 'Bendungan / Prasarana SDA' };
  }
  if (name.includes('tpa') || name.includes('sampah')) {
    return { kind: 'tpa', label: 'TPA', color: '#44403c', tooltipTitle: 'Tempat Pemrosesan Akhir (TPA)' };
  }
  if (name.includes('ipal') || name.includes('iplt') || (name.includes('limbah') && !name.includes('b3'))) {
    return { kind: 'ipal', label: 'IPAL', color: '#0e7490', tooltipTitle: 'Instalasi Pengolahan Air Limbah (IPAL)' };
  }
  if (name.includes('b3')) {
    return { kind: 'limbah_b3', label: 'B3', color: '#f59e0b', tooltipTitle: 'Sistem Pengelolaan Limbah B3' };
  }
  if (name.includes('evakuasi')) {
    return { kind: 'evakuasi', label: 'EV', color: '#ea580c', tooltipTitle: 'Ruang / Titik Evakuasi Bencana' };
  }

  return {
    kind: 'default',
    label: 'SR',
    color: '#4f46e5',
    tooltipTitle: rawName || 'Simpul Struktur Ruang',
  };
}
