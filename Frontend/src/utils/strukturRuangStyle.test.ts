import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getStrukturRuangLineStyle,
  classifyStrukturPerkotaanPoint,
} from './strukturRuangStyle';
import {
  parseDashArray,
  pointToSegmentDistanceSq,
  deduplicatePointFeatures,
  latLngToTilePoint,
} from './pmtilesGeometry';

test('getStrukturRuangLineStyle maps all 9 NAMOBJ road/rail categories from struktur_ruang.pmtiles', () => {
  const cases: Array<[string, string, number, string | undefined]> = [
    ['Jalan Arteri Primer', '#dc2626', 4, undefined],
    ['Jalan Kolektor Primer', '#ea580c', 3.2, undefined],
    ['Jalan Kolektor Sekunder', '#f59e0b', 2.5, undefined],
    ['Jalan Lokal Primer', '#eab308', 2, undefined],
    ['Jalan Lokal Sekunder', '#ca8a04', 1.5, undefined],
    ['Jalan Lingkungan Sekunder', '#64748b', 1.2, undefined],
    ['Jalan Strategis', '#16a34a', 2.5, '6, 4'],
    ['Jalan Khusus', '#7c3aed', 2.2, '4, 3'],
    ['Jaringan Jalur Kereta Api Antarkota', '#0f172a', 2.8, '8, 4'],
  ];

  for (const [namobj, expectedColor, expectedWeight, expectedDash] of cases) {
    const style = getStrukturRuangLineStyle({ properties: { NAMOBJ: namobj } }, 0.9);
    assert.equal(style.stroke, true, `${namobj} must have stroke=true`);
    assert.equal(style.color, expectedColor, `${namobj} color`);
    assert.equal(style.weight, expectedWeight, `${namobj} weight`);
    assert.equal(style.dashArray, expectedDash, `${namobj} dashArray`);
    assert.ok((style.opacity ?? 0) > 0, `${namobj} opacity must be > 0`);
  }
});

test('getStrukturRuangLineStyle scales opacity with slider value', () => {
  const low = getStrukturRuangLineStyle({ properties: { NAMOBJ: 'Jalan Arteri Primer' } }, 0.25);
  const high = getStrukturRuangLineStyle({ properties: { NAMOBJ: 'Jalan Arteri Primer' } }, 1);
  assert.equal(low.opacity, 0.25);
  assert.equal(high.opacity, 1);
});

test('classifyStrukturPerkotaanPoint maps PKL, PPK, PPL from STRUKTUR_PERKOTAAN.pmtiles', () => {
  const pkl = classifyStrukturPerkotaanPoint({ properties: { NAMOBJ: 'Pusat Kegiatan Lokal (PKL)' } });
  assert.equal(pkl.kind, 'pusat_permukiman');
  assert.equal(pkl.label, 'PKL');
  assert.equal(pkl.color, '#EF4444');

  const ppk = classifyStrukturPerkotaanPoint({ properties: { NAMOBJ: 'Pusat Pelayanan Kawasan (PPK)' } });
  assert.equal(ppk.kind, 'pusat_permukiman');
  assert.equal(ppk.label, 'PPK');
  assert.equal(ppk.color, '#3B82F6');

  const ppl = classifyStrukturPerkotaanPoint({ properties: { NAMOBJ: 'Pusat Pelayanan Lingkungan (PPL)' } });
  assert.equal(ppl.kind, 'pusat_permukiman');
  assert.equal(ppl.label, 'PPL');
  assert.equal(ppl.color, '#10B981');
});

test('pmtilesLayer helpers parse dash arrays, measure segment distance, and deduplicate tile-boundary points', () => {
  assert.deepEqual(parseDashArray('6, 4'), [6, 4]);
  assert.deepEqual(parseDashArray(undefined), []);

  assert.equal(pointToSegmentDistanceSq(5, 3, 0, 0, 10, 0), 9);
  assert.equal(pointToSegmentDistanceSq(15, 0, 0, 0, 10, 0), 25);

  const deduped = deduplicatePointFeatures([
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [110.00898, -7.7131] },
      properties: { NAMOBJ: 'Pusat Kegiatan Lokal (PKL)' },
    },
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [110.00899, -7.71311] },
      properties: { NAMOBJ: 'Pusat Kegiatan Lokal (PKL)' },
    },
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [110.05159, -7.63969] },
      properties: { NAMOBJ: 'Pusat Pelayanan Kawasan (PPK)' },
    },
  ]);
  assert.equal(deduped.length, 2);

  const tile = latLngToTilePoint(-7.7131, 110.00898, 12);
  assert.equal(tile.z, 12);
  assert.ok(tile.x > 0 && tile.y > 0);
});
