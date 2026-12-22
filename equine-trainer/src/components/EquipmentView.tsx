import { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import {
  ACADEMY_IMAGES,
  EQUIPMENT_ITEMS,
  type EquipmentCategory,
} from '../data/curriculum';
import {
  EQUIPMENT_VISUALS,
  EquipmentIllustration,
} from './EquipmentIllustration';
import { TackAnatomyDiagram } from './TackAnatomyDiagram';

interface EquipmentViewProps {
  onOpenLesson: (lessonId: string) => void;
}

type FilterValue = 'ALL' | EquipmentCategory;

export function EquipmentView({ onOpenLesson }: EquipmentViewProps) {
  const [filter, setFilter] = useState<FilterValue>('ALL');
  const [selectedId, setSelectedId] = useState<string>(EQUIPMENT_ITEMS[0].id);

  const visibleItems =
    filter === 'ALL'
      ? EQUIPMENT_ITEMS
      : EQUIPMENT_ITEMS.filter((item) => item.category === filter);

  const activeItem =
    visibleItems.find((item) => item.id === selectedId) ?? visibleItems[0];
  const activeVisual = EQUIPMENT_VISUALS[activeItem.id] ?? {
    image: ACADEMY_IMAGES.tackRoom,
    imageClass: 'object-center',
    caption: activeItem.shortDesc,
  };

  const handleFilterChange = (next: FilterValue) => {
    setFilter(next);
    const list =
      next === 'ALL'
        ? EQUIPMENT_ITEMS
        : EQUIPMENT_ITEMS.filter((item) => item.category === next);
    if (!list.some((i) => i.id === selectedId) && list[0]) {
      setSelectedId(list[0].id);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-8 py-10 sm:py-14">
      {/* Page Heading & Visual Lead */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pb-10 border-b border-[#E5E5EA] dark:border-[#1C1C1C]">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="text-xs font-medium text-[#5F5F5F] dark:text-[#9A9A9A]">
            Academy Berkuda · Perlengkapan Dasar
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0A0A0A] dark:text-[#F5F5F7] text-balance">
            Pengenalan Alat Berkuda
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#404040] dark:text-[#C7C7CC]">
            Kenali nama, bentuk asli, letak di tubuh kuda, serta ilustrasi pemeriksaan aman
            untuk setiap perlengkapan sebelum masuk ke arena.
          </p>

          {/* Interactive Category Filter */}
          <div
            className="mt-6 inline-flex flex-wrap rounded-lg bg-[#E2E2E4] p-1 gap-1 self-start dark:bg-[#0D0D0D] dark:border dark:border-[#1C1C1C]"
            role="tablist"
            aria-label="Filter kategori alat berkuda"
          >
            {[
              { id: 'ALL' as const, label: 'Semua Alat' },
              { id: 'PENUNGGANG' as const, label: 'Penunggang' },
              { id: 'KUDA' as const, label: 'Perlengkapan Kuda' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => handleFilterChange(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-[#0A0A0A] text-[#FFFFFF] dark:bg-amber-700 dark:text-[#FFFFFF]'
                    : 'text-[#4B4B4B] hover:text-[#0A0A0A] dark:text-[#BCBCBC] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="h-64 lg:h-full min-h-[240px] w-full overflow-hidden rounded-xl border border-[#E5E5EA] bg-[#DADADF] dark:border-[#1C1C1C] dark:bg-[#0B0B0B]">
            <img
              src={ACADEMY_IMAGES.tackRoom}
              alt="Perlengkapan berkuda kulit seperti pelana, kekang, helm, boot, dan sikat perawatan di ruang tack"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Interactive Tack Placement Map on Real Horse */}
      <div className="mt-10">
        <TackAnatomyDiagram />
      </div>

      {/* Two-Zone Interactive Equipment Deck with Thumbnails & Visual Check Illustrations */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left List with Visual Thumbnails */}
        <div className="lg:col-span-5 grid grid-cols-1 gap-2">
          {visibleItems.map((item) => {
            const active = item.id === activeItem.id;
            const visual = EQUIPMENT_VISUALS[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left rounded-xl p-2.5 border transition-colors flex items-center gap-3 ${
                  active
                    ? 'bg-[#0A0A0A] border-[#0A0A0A] text-[#FFFFFF] dark:bg-amber-700/20 dark:border-amber-500 dark:text-[#F5F5F7]'
                    : 'bg-white border-[#E5E5EA] text-[#0A0A0A] hover:border-[#A87B1F] dark:bg-[#0B0B0B] dark:border-[#1C1C1C] dark:text-[#F5F5F7] dark:hover:border-amber-500/70'
                }`}
              >
                {visual && (
                  <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-black/10 bg-[#DADADF] dark:border-white/10 dark:bg-[#050505]">
                    <img
                      src={visual.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover ${visual.imageClass}`}
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1 pr-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold truncate">
                      {item.name}
                    </span>
                    <span
                      className={`text-[11px] shrink-0 ${
                        active
                          ? 'text-[#D2D2D7] dark:text-amber-300'
                          : 'text-[#6E675C] dark:text-[#9A9A9A]'
                      }`}
                    >
                      {item.category === 'PENUNGGANG' ? 'Penunggang' : 'Kuda'}
                    </span>
                  </div>
                  <p
                    className={`mt-0.5 text-xs leading-snug line-clamp-2 ${
                      active
                        ? 'text-[#DCD6C8] dark:text-[#DFDACF]'
                        : 'text-[#5F5F5F] dark:text-[#A9B1A6]'
                    }`}
                  >
                    {item.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Detail Panel with Photo + Bespoke Safety Check Illustration */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 rounded-xl border border-[#E5E5EA] bg-white overflow-hidden dark:border-[#1C1C1C] dark:bg-[#0B0B0B]">
          {/* Equipment Photo Banner */}
          <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-[#050505]">
            <img
              src={activeVisual.image}
              alt={`${activeItem.name} (${activeItem.englishName})`}
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover transition-all duration-300 ${activeVisual.imageClass}`}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#000000]/82 via-[#000000]/22 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-[#FFFFFF]">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300">
                {activeItem.category === 'PENUNGGANG'
                  ? 'Perlengkapan Penunggang'
                  : 'Perlengkapan Kuda (Tack)'}{' '}
                · {activeItem.englishName}
              </div>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold leading-tight">
                {activeItem.name}
              </h2>
            </div>
          </div>

          <div className="p-6 sm:p-7">
            <p className="text-sm text-[#5F5F5F] dark:text-[#A9B1A6]">
              {activeVisual.caption}
            </p>

            {/* Bespoke Safety-Check Visual Illustration */}
            <div className="mt-5 rounded-xl border border-[#E8E8ED] bg-[#F0F0F2] p-4 dark:border-[#1C1C1C] dark:bg-[#050505]">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#0A0A0A] dark:text-amber-300">
                <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>Ilustrasi Pemakaian &amp; Pemeriksaan Aman</span>
              </div>
              <EquipmentIllustration itemId={activeItem.id} />
            </div>

            <div className="mt-6 space-y-5 pt-5 border-t border-[#E8E8ED] dark:border-[#161616]">
              <div>
                <h3 className="text-sm font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
                  Fungsi Utama
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#404040] dark:text-[#C7C7CC]">
                  {activeItem.functionText}
                </p>
              </div>

              <div className="pt-4 border-t border-[#EAEAEC] dark:border-[#161616]">
                <h3 className="text-sm font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
                  Pemeriksaan Keselamatan
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#404040] dark:text-[#C7C7CC]">
                  {activeItem.safetyCheck}
                </p>
              </div>

              <div className="pt-4 border-t border-[#EAEAEC] dark:border-[#161616]">
                <h3 className="text-sm font-semibold text-[#0A0A0A] dark:text-[#F5F5F7]">
                  Catatan untuk Pemula
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#404040] dark:text-[#C7C7CC]">
                  {activeItem.beginnerTip}
                </p>
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-[#E8E8ED] dark:border-[#161616] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#5F5F5F] dark:text-[#9A9A9A]">
                Sudah mengenal alat dasar? Uji pemahaman Anda lewat kuis singkat Modul 01.
              </p>
              <button
                type="button"
                onClick={() => onOpenLesson('alat-berkuda')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-amber-600 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Buka Modul 01</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
