import React from 'react';
import { soundEffects } from '../utils/audio';
import { Compass, Calculator, ArrowRight } from 'lucide-react';

interface MkCtaProps {
  onOpenKkprCalc: () => void;
  onOpenCekItr: () => void;
}

export const MkCta: React.FC<MkCtaProps> = ({ onOpenKkprCalc, onOpenCekItr }) => {
  return (
    <section className="py-12 sm:py-24 px-4 sm:px-8 bg-[#FAF7FB]">
      <div className="max-w-7xl mx-auto">
        <div className="bg-[#2E0B38] text-white rounded-2xl sm:rounded-3xl p-6 sm:p-14 lg:p-16 relative overflow-hidden theme-dark border border-[#581C67]/40">
          <div className="max-w-2xl relative z-10">
            <p className="text-xs font-medium text-[#4ADE80] mb-3 sm:mb-4">
              Layanan Informasi Tata Ruang
            </p>

            <h2 className="font-onest font-bold text-2xl sm:text-5xl text-white leading-tight tracking-tight mb-4 sm:mb-5 [text-wrap:balance]">
              Cek kesesuaian zonasi lahan di{' '}
              <span className="font-spectral italic font-normal text-[#4ADE80]">Kabupaten Purworejo</span>
            </h2>

            <p className="font-onest text-sm sm:text-base text-[#D8C7DE] leading-relaxed mb-6 sm:mb-8">
              Periksa peruntukan pola ruang RTRW dan RDTR langsung pada peta interaktif menggunakan klik lokasi atau input koordinat geografis.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  onOpenCekItr();
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#15803D] hover:bg-[#166534] text-white font-onest font-bold text-sm sm:text-lg px-5 sm:px-8 py-3.5 sm:py-4 rounded-xl transition-colors cursor-pointer min-h-[48px]"
              >
                <Compass className="w-5 h-5 shrink-0" />
                <span>Cek ITR Sekarang</span>
                <ArrowRight className="w-5 h-5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  onOpenKkprCalc();
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm sm:text-base px-5 sm:px-6 py-3.5 sm:py-4 rounded-xl transition-colors cursor-pointer min-h-[48px]"
              >
                <Calculator className="w-4 h-4 text-[#4ADE80] shrink-0" />
                <span>Simulasi Intensitas Bangunan</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
