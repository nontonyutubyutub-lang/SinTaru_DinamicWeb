import React, { useMemo, useState } from 'react';
import {
  Download,
  FileArchive,
  FileJson,
  Layers,
  Loader2,
  MapPin,
  RotateCcw,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  IntersectApiResponse,
  IntersectZoneSummary,
  TargetLayerKey,
} from '../types/intersect';
import { classifyPolaRuangFeature, getAturanZonasi } from '../utils/spatialRules';
import { soundEffects } from '../utils/audio';

interface IntersectResultPanelProps {
  result: IntersectApiResponse;
  downloadingFormat: 'geojson' | 'shp' | null;
  downloadError: string | null;
  onClose: () => void;
  onClear: () => void;
  onOpenUpload: () => void;
  onDownload: (format: 'geojson' | 'shp') => void;
  onFocusZone: (layerKey: TargetLayerKey, namobj: string, wadmkc?: string | null) => void;
  onInspectZoneDetail: (
    layerKey: TargetLayerKey,
    sourceLayer: string,
    namobj: string,
    wadmkc?: string | null
  ) => void;
}

const LAYER_BADGE_LABELS: Record<TargetLayerKey, string> = {
  pola_ruang: 'RTRW',
  rdtr_pwj_kta: 'RDTR PWJ-KTA',
  rdtr_border: 'RDTR YIA',
};

function formatAreaM2(val: number): string {
  return val.toLocaleString('id-ID', { maximumFractionDigits: 2 });
}

function formatAreaHa(val: number): string {
  return val.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
}

export const IntersectResultPanel: React.FC<IntersectResultPanelProps> = ({
  result,
  downloadingFormat,
  downloadError,
  onClose,
  onClear,
  onOpenUpload,
  onDownload,
  onFocusZone,
  onInspectZoneDetail,
}) => {
  const [layerFilter, setLayerFilter] = useState<'all' | TargetLayerKey>('all');

  const filteredZones = useMemo(() => {
    if (layerFilter === 'all') return result.zones_summary;
    return result.zones_summary.filter((z) => z.layer_key === layerFilter);
  }, [result.zones_summary, layerFilter]);

  const activeLayerStats = useMemo(() => {
    if (layerFilter === 'all') return null;
    return result.layers_summary.find((l) => l.layer_key === layerFilter) || null;
  }, [result.layers_summary, layerFilter]);

  return (
    <aside className="fixed sm:absolute inset-x-0 bottom-0 sm:inset-x-auto sm:top-16 sm:bottom-3 sm:right-4 md:right-6 w-full sm:w-[420px] md:w-[460px] z-40 max-h-[84dvh] sm:max-h-[calc(100dvh-76px)] flex flex-col bg-white/98 backdrop-blur-xl border-t sm:border border-slate-300 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden font-sans animate-in fade-in slide-in-from-bottom sm:slide-in-from-right duration-250 select-text pb-safe">
      {/* Mobile Sheet Handle */}
      <div className="sm:hidden pt-2.5 pb-1 flex justify-center bg-white/95 shrink-0" aria-hidden="true">
        <div className="w-10 h-1 rounded-full bg-slate-300" />
      </div>

      {/* Header */}
      <div className="px-4 py-3 sm:p-4.5 border-b border-slate-200 bg-white/95 backdrop-blur-md flex items-start justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
              HASIL INTERSECT SPASIAL
            </span>
            <span className="text-[10px] text-slate-500 font-mono truncate max-w-[200px]" title={result.filename}>
              {result.filename}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
            Analisis Overlay Tata Ruang
          </h2>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              onOpenUpload();
            }}
            title="Unggah Polygon Lain"
            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Ganti File</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              onClose();
            }}
            title="Tutup Panel (Layer tetap di peta)"
            aria-label="Tutup Panel Hasil Intersect"
            className="w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs text-slate-800 leading-relaxed no-scrollbar">
        {/* Ringkasan Polygon Input */}
        <div className="grid grid-cols-3 gap-2">
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="text-[10px] font-semibold text-slate-500">Luas Polygon Upload</div>
            <div className="font-black text-slate-900 text-xs sm:text-sm mt-0.5 font-mono">
              {formatAreaHa(result.input_total_luas_ha)} Ha
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              {formatAreaM2(result.input_total_luas_m2)} m²
            </div>
          </div>
          <div className="p-2.5 rounded-2xl bg-blue-50/70 border border-blue-200">
            <div className="text-[10px] font-semibold text-blue-700">Poligon Teriris</div>
            <div className="font-black text-blue-900 text-xs sm:text-sm mt-0.5 font-mono">
              {result.matched_feature_count}
            </div>
            <div className="text-[10px] text-blue-700">
              dari {result.input_feature_count} fitur input
            </div>
          </div>
          <div className="p-2.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
            <div className="text-[10px] font-semibold text-emerald-700">Zona Teridentifikasi</div>
            <div className="font-black text-emerald-900 text-xs sm:text-sm mt-0.5 font-mono">
              {result.zones_summary.length}
            </div>
            <div className="text-[10px] text-emerald-700">
              {result.layers_summary.filter((l) => l.matched_features > 0).length} layer aktif
            </div>
          </div>
        </div>

        {/* Filter Per Dataset Target */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              Cakupan Data Tata Ruang
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setLayerFilter('all')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                layerFilter === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Semua ({result.matched_feature_count})
            </button>
            {result.layers_summary.map((layer) => (
              <button
                key={layer.layer_key}
                type="button"
                onClick={() => setLayerFilter(layer.layer_key)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                  layerFilter === layer.layer_key
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {LAYER_BADGE_LABELS[layer.layer_key]} ({layer.matched_features})
              </button>
            ))}
          </div>

          {activeLayerStats && (
            <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200 text-[11px] text-blue-950 flex items-center justify-between gap-2">
              <span className="font-semibold truncate">{activeLayerStats.source_layer}</span>
              <span className="font-mono font-bold shrink-0">
                {formatAreaHa(activeLayerStats.total_luas_ha)} Ha ({activeLayerStats.persentase}%)
              </span>
            </div>
          )}
        </div>

        {/* Daftar Zona Hasil Intersect */}
        {result.matched_feature_count === 0 ? (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs space-y-1.5">
            <div className="font-bold">Tidak Ada Area Yang Beririsan</div>
            <p className="text-[11px] leading-relaxed">
              Polygon yang Anda unggah berada di luar cakupan wilayah data RTRW/RDTR pada layer yang dipilih,
              atau tidak beririsan dengan poligon rencana tata ruang di Purworejo.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Rincian Zona Hasil Intersect ({filteredZones.length})
              </span>
              <span className="text-[10px] text-slate-400">Klik kartu untuk zoom di peta</span>
            </div>

            <div className="space-y-2">
              {filteredZones.map((zone: IntersectZoneSummary, idx: number) => {
                const stubFeature = {
                  properties: {
                    NAMOBJ: zone.namobj,
                    WADMKC: zone.wadmkc || undefined,
                  },
                };
                const classified = classifyPolaRuangFeature(stubFeature);
                const aturan = getAturanZonasi(stubFeature);
                const pctClamped = Math.min(100, Math.max(0, zone.persentase));

                return (
                  <div
                    key={`${zone.layer_key}-${zone.namobj}-${zone.wadmkc || ''}-${idx}`}
                    onClick={() => {
                      soundEffects.playClick();
                      onFocusZone(zone.layer_key, zone.namobj, zone.wadmkc);
                    }}
                    className="p-3 rounded-2xl border border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/30 transition-all cursor-pointer shadow-2xs space-y-2"
                  >
                    <div className="flex items-start gap-2.5">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-[10px] text-white shrink-0 border border-black/15 shadow-2xs"
                        style={{ backgroundColor: classified.color || aturan.color || '#2563eb' }}
                      >
                        {classified.subCode || classified.code || aturan.kodeZona}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[9.5px] font-bold">
                            {LAYER_BADGE_LABELS[zone.layer_key]}
                          </span>
                          {zone.wadmkc && (
                            <span className="text-[10px] font-semibold text-slate-500 truncate">
                              {zone.wadmkc}
                            </span>
                          )}
                          <span className="ml-auto font-mono font-black text-blue-700 text-[11px]">
                            {zone.persentase}%
                          </span>
                        </div>
                        <div className="font-bold text-xs text-slate-900 leading-snug">
                          {zone.namobj}
                        </div>
                      </div>
                    </div>

                    {/* Progress bar persentase */}
                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pctClamped}%`,
                          backgroundColor: classified.color || '#2563eb',
                        }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-600 pt-0.5">
                      <span className="font-mono">
                        <strong>{formatAreaM2(zone.total_luas_m2)} m²</strong> ({formatAreaHa(zone.total_luas_ha)} Ha) &bull; {zone.feature_count} poligon
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundEffects.playClick();
                          onInspectZoneDetail(
                            zone.layer_key,
                            zone.source_layer,
                            zone.namobj,
                            zone.wadmkc
                          );
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[10px] border border-blue-200 shrink-0 cursor-pointer"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>Aturan Zona</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {downloadError && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-semibold">
            {downloadError}
          </div>
        )}
      </div>

      {/* Footer Download & Clear Actions */}
      <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/95 space-y-2 shrink-0">
        {result.matched_feature_count > 0 && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={downloadingFormat !== null}
              onClick={() => {
                soundEffects.playClick();
                onDownload('geojson');
              }}
              className="py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              {downloadingFormat === 'geojson' ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <FileJson className="w-4 h-4 shrink-0" />
              )}
              <span>Download GeoJSON</span>
            </button>

            <button
              type="button"
              disabled={downloadingFormat !== null}
              onClick={() => {
                soundEffects.playClick();
                onDownload('shp');
              }}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              {downloadingFormat === 'shp' ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <FileArchive className="w-4 h-4 shrink-0" />
              )}
              <span>Download SHP (.zip)</span>
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              onOpenUpload();
            }}
            className="flex-1 py-2 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
            <span>Upload Polygon Baru</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              onClear();
            }}
            className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Bersihkan Peta</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
