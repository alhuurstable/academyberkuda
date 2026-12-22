import { useState } from 'react';
import type { AcademyPage } from './TopNav';

interface AcademyFooterProps {
  onNavigate: (page: AcademyPage) => void;
  onResetProgress: () => void;
}

export function AcademyFooter({ onNavigate, onResetProgress }: AcademyFooterProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <footer className="border-t border-[#E2DDD3] bg-[#F2EFE8] transition-colors dark:border-[#1E3126] dark:bg-[#0F1B14]">
      <div className="mx-auto max-w-6xl px-4 sm:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="font-display text-xl font-bold text-[#12271C] dark:text-[#F3F0E8]">HORAS</div>
          <p className="mt-1 text-xs text-[#5E655E] dark:text-[#9AA398]">
            Horseman Academy and Society · Platform pembelajaran dan praktik berkuda dasar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#4A534B] dark:text-[#B9C1B6]">
          <button
            type="button"
            onClick={() => onNavigate('CURRICULUM')}
            className="hover:text-[#12271C] dark:hover:text-[#F3F0E8] whitespace-nowrap"
          >
            Kurikulum
          </button>
          <button
            type="button"
            onClick={() => onNavigate('EQUIPMENT')}
            className="hover:text-[#12271C] dark:hover:text-[#F3F0E8] whitespace-nowrap"
          >
            Alat Berkuda
          </button>
          <button
            type="button"
            onClick={() => onNavigate('SIMULATOR_HUB')}
            className="hover:text-[#12271C] dark:hover:text-[#F3F0E8] whitespace-nowrap"
          >
            Ruang Simulasi
          </button>

          <span className="hidden sm:inline text-[#CBC3B6] dark:text-[#355240]" aria-hidden="true">
            ·
          </span>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-[#6E675C] hover:text-rose-700 dark:text-[#9AA398] dark:hover:text-rose-400 whitespace-nowrap"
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
                className="text-[#5E655E] hover:text-[#12271C] dark:text-[#9AA398] dark:hover:text-[#F3F0E8] whitespace-nowrap"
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
