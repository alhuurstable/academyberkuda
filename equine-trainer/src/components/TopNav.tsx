import { Moon, Sun } from 'lucide-react';

export type AcademyPage =
  | 'HOME'
  | 'CURRICULUM'
  | 'EQUIPMENT'
  | 'LESSON'
  | 'SIMULATOR_HUB';

interface TopNavProps {
  page: AcademyPage;
  hasProgress: boolean;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onNavigate: (page: AcademyPage) => void;
  onPrimaryAction: () => void;
}

const NAV_ITEMS: Array<{ id: AcademyPage; label: string }> = [
  { id: 'HOME', label: 'Beranda' },
  { id: 'CURRICULUM', label: 'Kurikulum' },
  { id: 'EQUIPMENT', label: 'Alat Berkuda' },
  { id: 'SIMULATOR_HUB', label: 'Simulasi' },
];

export function TopNav({
  page,
  hasProgress,
  darkMode,
  onToggleDarkMode,
  onNavigate,
  onPrimaryAction,
}: TopNavProps) {
  const isNavActive = (id: AcademyPage) =>
    id === page || (id === 'CURRICULUM' && page === 'LESSON');

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E5EA] bg-[#F3F3F5]/95 backdrop-blur-sm transition-colors dark:border-[#161616] dark:bg-[#0D0D0D]/95">
      {/* Strict 3-Zone Top Bar Contract */}
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-8">
        {/* Zone 1: Single text element display wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('HOME')}
          className="font-display text-2xl font-bold tracking-tight text-[#0A0A0A] dark:text-[#F5F5F7] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-700"
        >
          <img src={import.meta.env.BASE_URL + 'logo.png'} alt="" className="mr-2 inline-block h-8 w-8 rounded-lg align-middle" />
          <span className="align-middle">Academy Berkuda</span>
        </button>

        {/* Zone 2: 4 clean single-line text links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B4B4B] dark:text-[#BCBCBC]"
          aria-label="Navigasi utama Academy Berkuda"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-amber-700 text-[#0A0A0A] font-semibold dark:border-amber-400 dark:text-[#F5F5F7]'
                    : 'border-transparent hover:text-[#0A0A0A] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme toggle + primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={darkMode ? 'Mode Terang' : 'Mode Gelap'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6D6DB] bg-white/80 text-[#0A0A0A] hover:border-amber-700 hover:text-amber-800 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500 dark:border-[#262626] dark:bg-[#0B0B0B] dark:text-[#E8E8ED] dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            {darkMode ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onPrimaryAction}
            className="rounded-lg bg-amber-700 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-[#FFFFFF] hover:bg-amber-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500"
          >
            {hasProgress ? 'Lanjutkan' : 'Mulai Belajar'}
          </button>
        </div>
      </div>

      {/* Compact single-row mobile navigation links */}
      <nav
        className="flex md:hidden items-center justify-between gap-2 border-t border-[#E8E8ED] px-4 py-2 text-xs font-medium text-[#4B4B4B] overflow-x-auto dark:border-[#161616] dark:text-[#BCBCBC]"
        aria-label="Navigasi mobile Academy Berkuda"
      >
        {NAV_ITEMS.map((item) => {
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-amber-700 text-[#0A0A0A] font-semibold dark:border-amber-400 dark:text-[#F5F5F7]'
                  : 'border-transparent'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
