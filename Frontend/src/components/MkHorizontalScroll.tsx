import React, { useState, useEffect } from 'react';
import { soundEffects } from '../utils/audio';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import layananKkprBerusahaImg from '../assets/images/layanan_kkpr_berusaha_1796717171377.jpg';
import layananKkprNonBerusahaImg from '../assets/images/layanan_kkpr_non_berusaha_1796717173512.jpg';

const KKPR_BERUSAHA_HTML_SRC = '/KKPR_Berusaha.html';
const KKPR_NON_BERUSAHA_URL =
  'https://izin.purworejokab.go.id/pendaftaran/jenisdaftar?ijin=124';

export const MkHorizontalScroll: React.FC = () => {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [isKkprBerusahaOpen, setIsKkprBerusahaOpen] = useState(false);

  useEffect(() => {
    if (!isKkprBerusahaOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsKkprBerusahaOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isKkprBerusahaOpen]);

  const handleOpenKkprBerusaha = () => {
    soundEffects.playClick();
    setIsKkprBerusahaOpen(true);
  };

  return (
    <section
      id="layanan-tata-ruang"
      className="relative bg-[#FAF7FB] py-14 sm:py-24 px-4 sm:px-8 border-b border-[#581C67]/10"
    >
      <div className="max-w-7xl mx-auto">
        {/* Clean Section Header */}
        <div className="mb-8 sm:mb-12">
          <p className="text-xs font-medium text-[#581C67] mb-2">
            Pemanfaatan &amp; Perizinan Ruang
          </p>
          <h2 className="font-onest font-bold text-2xl sm:text-4xl text-[#2E0B38] [text-wrap:balance]">
            Layanan Tata Ruang
          </h2>
        </div>

        {/* Intro Card + 2 Main Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {/* Intro Card in Deep Mangosteen Purple */}
          <div className="md:col-span-2 lg:col-span-1 bg-[#24082C] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between border border-[#581C67]/40">
            <div>
              <p className="text-xs font-medium text-[#4ADE80] mb-2.5 sm:mb-3">
                2 Layanan Utama
              </p>
              <h3 className="font-onest font-bold text-2xl sm:text-3xl text-white leading-tight">
                Layanan{' '}
                <span className="font-spectral italic font-normal text-[#4ADE80]">
                  Tata Ruang
                </span>
              </h3>
              <p className="text-sm text-[#D8C7DE] leading-relaxed mt-3 sm:mt-4">
                Layanan informasi dan pendaftaran Kesesuaian Kegiatan Pemanfaatan Ruang (KKPR) Kabupaten Purworejo untuk mendukung kegiatan berusaha maupun non-berusaha secara tertib dan transparan.
              </p>
            </div>
          </div>

          {/* Card 1: Layanan KKPR Berusaha */}
          <article className="bg-white border border-[#581C67]/14 hover:border-[#15803D] rounded-2xl overflow-hidden transition-colors duration-200 flex flex-col justify-between group">
            <button
              type="button"
              onClick={handleOpenKkprBerusaha}
              aria-label="Buka detail Layanan KKPR Berusaha"
              className="relative h-48 sm:h-56 overflow-hidden bg-[#2E0B38] w-full text-left cursor-pointer block"
            >
              {!imgErrors['kkpr-berusaha'] ? (
                <img
                  src={layananKkprBerusahaImg}
                  alt="Kawasan kegiatan berusaha dan komersial Kabupaten Purworejo"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgErrors((prev) => ({ ...prev, 'kkpr-berusaha': true }))
                  }
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#2E0B38]">
                  <span className="font-mono text-xl font-bold text-[#4ADE80] tracking-wider">
                    KKPR BERUSAHA
                  </span>
                  <span className="font-onest font-semibold text-sm text-white mt-1">
                    Layanan KKPR Berusaha
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#24082C]/85 via-[#24082C]/20 to-transparent pointer-events-none" />

              <div className="absolute bottom-3 left-3.5 right-3.5 sm:left-4 sm:right-4 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-white font-mono text-[11px] sm:text-xs">
                <span>KKPR Berusaha</span>
                <span aria-hidden="true">·</span>
                <span>Kegiatan Usaha</span>
              </div>
            </button>

            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5E4766] mb-2">
                  <span className="font-mono font-bold text-[#581C67]">
                    01. KKPR-B
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Layanan Utama</span>
                </div>
                <h3 className="font-onest font-bold text-base sm:text-lg text-[#2E0B38] group-hover:text-[#15803D] transition-colors mb-2 leading-snug">
                  Layanan KKPR Berusaha
                </h3>
                <p className="text-xs sm:text-sm text-[#5E4766] leading-relaxed">
                  Penjelasan lengkap terkait ketentuan, alur konfirmasi maupun persetujuan Kesesuaian Kegiatan Pemanfaatan Ruang bagi pelaku usaha.
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-[#581C67]/10 flex items-center justify-between text-xs font-semibold">
                <button
                  type="button"
                  onClick={handleOpenKkprBerusaha}
                  className="inline-flex items-center gap-1.5 text-[#2E0B38] hover:text-[#15803D] cursor-pointer text-left transition-colors py-2 min-h-[40px] whitespace-nowrap"
                >
                  <span>Detail</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#15803D]" />
                </button>
              </div>
            </div>
          </article>

          {/* Card 2: Layanan KKPR Non-Berusaha */}
          <article className="bg-white border border-[#581C67]/14 hover:border-[#15803D] rounded-2xl overflow-hidden transition-colors duration-200 flex flex-col justify-between group">
            <a
              href={KKPR_NON_BERUSAHA_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundEffects.playClick()}
              aria-label="Buka portal Layanan KKPR Non-Berusaha di tab baru"
              className="relative h-48 sm:h-56 overflow-hidden bg-[#2E0B38] w-full text-left cursor-pointer block"
            >
              {!imgErrors['kkpr-non-berusaha'] ? (
                <img
                  src={layananKkprNonBerusahaImg}
                  alt="Kawasan permukiman dan fasilitas non-berusaha Kabupaten Purworejo"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgErrors((prev) => ({
                      ...prev,
                      'kkpr-non-berusaha': true,
                    }))
                  }
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#2E0B38]">
                  <span className="font-mono text-xl font-bold text-[#4ADE80] tracking-wider">
                    KKPR NON-BERUSAHA
                  </span>
                  <span className="font-onest font-semibold text-sm text-white mt-1">
                    Layanan KKPR Non-Berusaha
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#24082C]/85 via-[#24082C]/20 to-transparent pointer-events-none" />

              <div className="absolute bottom-3 left-3.5 right-3.5 sm:left-4 sm:right-4 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-white font-mono text-[11px] sm:text-xs">
                <span>KKPR Non-Berusaha</span>
                <span aria-hidden="true">·</span>
                <span>Portal Perizinan</span>
              </div>
            </a>

            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5E4766] mb-2">
                  <span className="font-mono font-bold text-[#581C67]">
                    02. KKPR-NB
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Layanan Utama</span>
                </div>
                <h3 className="font-onest font-bold text-base sm:text-lg text-[#2E0B38] group-hover:text-[#15803D] transition-colors mb-2 leading-snug">
                  Layanan KKPR Non-Berusaha
                </h3>
                <p className="text-xs sm:text-sm text-[#5E4766] leading-relaxed">
                  Akses pendaftaran langsung Kesesuaian Kegiatan Pemanfaatan Ruang untuk kegiatan non-berusaha melalui portal resmi Kabupaten Purworejo.
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-[#581C67]/10 flex items-center justify-between text-xs font-semibold">
                <a
                  href={KKPR_NON_BERUSAHA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => soundEffects.playClick()}
                  className="inline-flex items-center gap-1.5 text-[#2E0B38] hover:text-[#15803D] cursor-pointer text-left transition-colors py-2 min-h-[40px] whitespace-nowrap"
                >
                  <span>Detail</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#15803D]" />
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>

      {/* Fullscreen Iframe Modal for Layanan KKPR Berusaha */}
      {isKkprBerusahaOpen && (
        <div
          className="fixed inset-0 z-50 w-full h-[100dvh] bg-white flex flex-col overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kkpr-berusaha-modal-title"
        >
          <div className="px-4 sm:px-6 py-2.5 sm:py-3 border-b border-[#581C67]/12 bg-[#FAF7FB] flex items-center justify-between gap-4 shrink-0">
            <div className="min-w-0">
              <h3
                id="kkpr-berusaha-modal-title"
                className="font-onest font-bold text-sm sm:text-base text-[#2E0B38] truncate"
              >
                Layanan KKPR Berusaha
              </h3>
              <p className="text-[11px] sm:text-xs text-[#5E4766] truncate">
                Penjelasan Kesesuaian Kegiatan Pemanfaatan Ruang · Kabupaten Purworejo
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEffects.playClick();
                setIsKkprBerusahaOpen(false);
              }}
              aria-label="Tutup penjelasan KKPR Berusaha"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl bg-[#F3ECF6] hover:bg-[#E7DCEF] text-[#2E0B38] text-xs font-semibold cursor-pointer shrink-0 transition-colors"
            >
              <X className="w-4 h-4" />
              <span>Tutup</span>
            </button>
          </div>

          <div className="flex-1 w-full bg-white overflow-hidden">
            <iframe
              src={KKPR_BERUSAHA_HTML_SRC}
              title="Penjelasan Layanan KKPR Berusaha"
              allowFullScreen
              className="w-full h-full border-0 bg-white"
            />
          </div>
        </div>
      )}
    </section>
  );
};
