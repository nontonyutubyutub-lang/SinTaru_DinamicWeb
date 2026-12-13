import {
  KETENTUAN_PEMANFAATAN_RTRW_CSV_DATA,
  RtrwKetentuanRow
} from '../data/ketentuanPemanfaatanRtrwData';

export type { RtrwKetentuanRow };
export { KETENTUAN_PEMANFAATAN_RTRW_CSV_DATA };

export const KETENTUAN_CATEGORY_ORDER = [1, 3, 2, 4, 5] as const;

export interface RtrwKetentuanGroup {
  kodeKategori: number;
  kategori: string;
  items: RtrwKetentuanRow[];
}

export interface RtrwKetentuanResult {
  kawasanLabel: string;
  rujukanSummary: string;
  totalItems: number;
  groups: RtrwKetentuanGroup[];
}

export const parseKetentuanPemanfaatanCsv = (csvText: string): RtrwKetentuanRow[] => {
  const cleanText = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const c = cleanText[i];
    if (inQuotes) {
      if (c === '"' && cleanText[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        inQuotes = false;
      } else {
        field += c;
      }
    } else {
      if (c === '"') {
        inQuotes = true;
      } else if (c === ',') {
        row.push(field);
        field = '';
      } else if (c === '\r') {
        // ignore CR
      } else if (c === '\n') {
        if (row.length > 0 || field.length > 0) {
          row.push(field);
          rows.push(row);
        }
        row = [];
        field = '';
      } else {
        field += c;
      }
    }
  }
  if (row.length > 0 || field.length > 0) {
    row.push(field);
    rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  const idx = (name: string) => headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());

  const iNo = idx('No');
  const iHuruf = idx('Huruf');
  const iKawasan = idx('Kawasan');
  const iSub = idx('Sub_Kawasan');
  const iRujukan = idx('Rujukan');
  const iKodeKat = idx('Kode_Kategori');
  const iKat = idx('Kategori');
  const iKegiatan = idx('Kegiatan');
  const iSyarat = idx('Syarat_Catatan');

  return rows
    .slice(1)
    .map((cols) => ({
      no: Number((cols[iNo] || '').trim()) || 0,
      huruf: (cols[iHuruf] || '').trim(),
      kawasan: (cols[iKawasan] || '').trim(),
      subKawasan: (cols[iSub] || '').trim(),
      rujukan: (cols[iRujukan] || '').trim(),
      kodeKategori: Number((cols[iKodeKat] || '').trim()) || 0,
      kategori: (cols[iKat] || '').trim(),
      kegiatan: (cols[iKegiatan] || '').trim(),
      syaratCatatan: (cols[iSyarat] || '').trim()
    }))
    .filter((r) => Boolean(r.kegiatan));
};

export const getKetentuanPemanfaatanForRtrwZone = (
  rows: RtrwKetentuanRow[],
  zoneCode: string,
  polygonNamobj?: string
): RtrwKetentuanResult | null => {
  const source = rows && rows.length > 0 ? rows : KETENTUAN_PEMANFAATAN_RTRW_CSV_DATA;
  const code = (zoneCode || '').trim().toUpperCase();
  const nam = (polygonNamobj || '').trim().toLowerCase();

  let matched: RtrwKetentuanRow[] = [];

  if (nam.includes('hutan produksi') && nam.includes('pariwisata')) {
    matched = source.filter((r) => r.huruf === 'a' || r.huruf === 'g');
  } else if (code === 'KHP' || code === 'HPT' || code === 'HP' || nam.includes('hutan produksi')) {
    matched = source.filter((r) => r.huruf === 'a');
  } else if (code === 'KR' || code === 'P-3' || nam.includes('perkebunan')) {
    matched = source.filter((r) => r.huruf === 'b');
  } else if (code === 'P-1' || code === 'P1' || nam.includes('tanaman pangan') || nam.includes('kp2b')) {
    matched = source.filter(
      (r) => r.huruf === 'c' && r.subKawasan.toLowerCase() === 'tanaman pangan'
    );
  } else if (code === 'P-2' || code === 'P2' || nam.includes('hortikultura')) {
    matched = source.filter(
      (r) => r.huruf === 'c' && r.subKawasan.toLowerCase() === 'hortikultura'
    );
  } else if (code === 'P-4' || code === 'P4' || nam.includes('peternakan')) {
    matched = source.filter(
      (r) => r.huruf === 'c' && r.subKawasan.toLowerCase() === 'peternakan'
    );
  } else if (code === 'IK-2' || code === 'IK-1' || nam.includes('perikanan')) {
    matched = source.filter((r) => r.huruf === 'd');
  } else if (
    code === 'MN' ||
    code === 'MBT' ||
    nam.includes('pertambangan') ||
    nam.includes('batuan') ||
    nam.includes('mineral')
  ) {
    matched = source.filter((r) => r.huruf === 'e');
  } else if (code === 'KPI' || nam.includes('industri')) {
    matched = source.filter((r) => r.huruf === 'f');
  } else if (code === 'W' || nam.includes('pariwisata') || nam.includes('wisata')) {
    matched = source.filter((r) => r.huruf === 'g');
  } else if (code === 'PK' || nam.includes('permukiman perkotaan')) {
    matched = source.filter((r) => r.huruf === 'h');
  } else if (code === 'PD' || nam.includes('permukiman perdesaan')) {
    matched = source.filter((r) => r.huruf === 'i');
  } else if (code === 'HK' || nam.includes('pertahanan') || nam.includes('keamanan')) {
    matched = source.filter((r) => r.huruf === 'j');
  } else if (code === 'SPS' || code === 'SP' || nam.includes('suaka pesisir')) {
    matched = source.filter((r) => r.huruf === 'k');
  }

  if (matched.length === 0) return null;

  const uniqueKawasan = Array.from(
    new Set(
      matched.map((m) => (m.subKawasan ? `${m.kawasan} (${m.subKawasan})` : m.kawasan))
    )
  );

  // Extract concise pasal summary (e.g. "Pasal 40" or "Pasal 47 ayat (2)" or "Pasal 35 huruf a")
  const pasalMatches = Array.from(
    new Set(
      matched.map((m) => {
        const parenMatch = m.rujukan.match(/Pasal\s+\d+(?:\s+ayat\s+\(\d+\))?/i);
        return parenMatch ? parenMatch[0] : m.rujukan;
      })
    )
  );

  const groups: RtrwKetentuanGroup[] = [];
  for (const kode of KETENTUAN_CATEGORY_ORDER) {
    const items = matched.filter((r) => r.kodeKategori === kode);
    if (items.length > 0) {
      groups.push({
        kodeKategori: kode,
        kategori: items[0].kategori,
        items
      });
    }
  }

  return {
    kawasanLabel: uniqueKawasan.join(' & '),
    rujukanSummary: `${pasalMatches.join(', ')}, Perda No. 10/2021`,
    totalItems: matched.length,
    groups
  };
};
