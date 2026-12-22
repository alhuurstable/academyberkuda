import { useState } from 'react';
import type { AcademyPage } from './TopNav';

interface AcademyFooterProps {
  onNavigate: (page: AcademyPage) => void;
  onResetProgress: () => void;
}

export function AcademyFooter({ onNavigate, onResetProgress }: AcademyFooterProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <footer className="border-t border-[#E5E5EA] bg-[#EDEDEF] transition-colors dark:border-[#161616] dark:bg-[#050505]">
      <div className="mx-auto max-w-6xl px-4 sm:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="font-display text-xl font-bold text-[#0A0A0A] dark:text-[#F5F5F7]">Academy Berkuda</div>
          <p className="mt-1 text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">
            Al-Huur Stable, Kab. Bandung · Platform pembelajaran dan praktik berkuda dasar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#4B4B4B] dark:text-[#BCBCBC]">
          <button
            type="button"
            onClick={() => onNavigate('CURRICULUM')}
            className="hover:text-[#0A0A0A] dark:hover:text-[#F5F5F7] whitespace-nowrap"
          >
            Kurikulum
          </button>
          <button
            type="button"
            onClick={() => onNavigate('EQUIPMENT')}
            className="hover:text-[#0A0A0A] dark:hover:text-[#F5F5F7] whitespace-nowrap"
          >
            Alat Berkuda
          </button>
          <button
            type="button"
            onClick={() => onNavigate('SIMULATOR_HUB')}
            className="hover:text-[#0A0A0A] dark:hover:text-[#F5F5F7] whitespace-nowrap"
          >
            Ruang Simulasi
          </button>

          <span className="hidden sm:inline text-[#CBC3B6] dark:text-[#393939]" aria-hidden="true">
            ·
          </span>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-[#6E675C] hover:text-rose-700 dark:text-[#9A9A9A] dark:hover:text-rose-400 whitespace-nowrap"
            >
              Reset Progres
            </button>
          ) : (
            <span className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="font-semibold text-rose-700 dark:text-rose-400 hover:underline whitespace-nowrap"
              >
                Ya, hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[#5F5F5F] hover:text-[#0A0A0A] dark:text-[#9A9A9A] dark:hover:text-[#F5F5F7] whitespace-nowrap"
              >
                Batal
              </button>
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
