import React from 'react';
import { soundEffects } from '../utils/audio';
import { ArrowUp, Phone, ArrowUpRight, Compass } from 'lucide-react';

interface MkFooterProps {
  onOpenKkprCalc: () => void;
  onOpenCekItr?: () => void;
}

export const MkFooter: React.FC<MkFooterProps> = ({ onOpenKkprCalc, onOpenCekItr }) => {
  const scrollToTop = () => {
    soundEffects.playClick();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="contact" className="bg-[#24082C] text-white pt-12 sm:pt-16 pb-10 sm:pb-12 px-4 sm:px-8 relative overflow-hidden theme-dark border-t border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="border-b border-white/15 pb-8 sm:pb-10 mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
          <div className="font-onest font-black text-3xl sm:text-6xl leading-none text-white tracking-tight">
            Sintaru Purworejo
          </div>
          <p className="text-xs sm:text-sm text-[#D8C7DE]">
            Sistem Informasi Tata Ruang Kabupaten Purworejo
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6">
          {/* Card 1: Navigasi */}
          <div className="md:col-span-4 bg-white/5 border border-white/12 rounded-2xl p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#4ADE80] mb-4">
                Navigasi Situs
              </p>
              <ul className="space-y-2.5 sm:space-y-3 font-onest font-medium text-sm text-[#D8C7DE]">
                {onOpenCekItr && (
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        soundEffects.playClick();
                        onOpenCekItr();
                      }}
                      className="text-[#4ADE80] font-bold hover:underline inline-flex items-center gap-2 cursor-pointer py-1"
                    >
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>Cek ITR (Peta Tata Ruang)</span>
                    </button>
                  </li>
                )}
                <li><a href="#mkh" className="hover:text-[#4ADE80] transition-colors inline-block py-0.5">Beranda</a></li>
                <li><a href="#layanan-tata-ruang" className="hover:text-[#4ADE80] transition-colors inline-block py-0.5">Layanan Tata Ruang</a></li>
                <li><a href="#layanan" className="hover:text-[#4ADE80] transition-colors inline-block py-0.5">Pilar Layanan</a></li>
                <li><a href="#regulasi" className="hover:text-[#4ADE80] transition-colors inline-block py-0.5">Dasar Regulasi</a></li>
              </ul>
            </div>

            <div className="pt-5 sm:pt-6 mt-5 sm:mt-6 border-t border-white/12 flex items-center justify-between text-xs text-white/50">
              <span>16 Kecamatan</span>
              <span>WGS 84 / UTM 49S</span>
            </div>
          </div>

          {/* Card 2: Layanan Kontak */}
          <div className="md:col-span-4 flex flex-col gap-4">
            <a
              href="tel:085173171048"
              className="bg-white/5 border border-white/12 hover:border-[#4ADE80] rounded-2xl p-4 sm:p-5 flex items-center justify-between text-white text-sm transition-colors group min-h-[64px]"
            >
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#4ADE80] shrink-0" />
                <div>
                  <span className="text-[11px] text-[#D8C7DE]/70 block">Layanan Informasi I</span>
                  <span className="font-mono font-semibold">0851-7317-1048</span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-white/40 group-hover:text-[#4ADE80] transition-colors shrink-0" />
            </a>

            <a
              href="tel:082223149044"
              className="bg-white/5 border border-white/12 hover:border-[#4ADE80] rounded-2xl p-4 sm:p-5 flex items-center justify-between text-white text-sm transition-colors group min-h-[64px]"
            >
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#4ADE80] shrink-0" />
                <div>
                  <span className="text-[11px] text-[#D8C7DE]/70 block">Layanan Informasi II</span>
                  <span className="font-mono font-semibold">0822-2314-9044</span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-white/40 group-hover:text-[#4ADE80] transition-colors shrink-0" />
            </a>

            <div className="bg-white/5 border border-white/12 rounded-2xl p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
              <p className="font-onest font-semibold text-base text-white">
                Alat Bantu Penataan Ruang
              </p>
              <div className="flex flex-wrap gap-2">
                {onOpenCekItr && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playClick();
                      onOpenCekItr();
                    }}
                    className="px-4 py-2.5 min-h-[40px] rounded-lg bg-[#15803D] hover:bg-[#166534] text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    Cek ITR
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playClick();
                    onOpenKkprCalc();
                  }}
                  className="px-4 py-2.5 min-h-[40px] rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer text-left"
                >
                  Simulasi Intensitas Bangunan
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: Tentang & Kembali ke Atas */}
          <div className="md:col-span-4 bg-white/5 border border-white/12 rounded-2xl p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <p className="font-onest font-bold text-lg text-white mb-2">
                Sintaru
              </p>
              <p className="text-xs sm:text-sm text-[#D8C7DE] leading-relaxed mb-6">
                Platform informasi geospasial satu pintu untuk pengecekan Informasi Tata Ruang (ITR) serta acuan Kesesuaian Kegiatan Pemanfaatan Ruang (KKPR) di Kabupaten Purworejo.
              </p>
            </div>

            <div className="pt-5 sm:pt-6 border-t border-white/12 flex items-center justify-between text-xs text-white/60">
              <span>SinTaru Purworejo © 2026</span>
              <button
                type="button"
                onClick={scrollToTop}
                className="w-11 h-11 rounded-xl border border-white/20 hover:border-[#4ADE80] flex items-center justify-center text-white cursor-pointer hover:bg-white/5 transition-colors"
                aria-label="Kembali ke atas"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
