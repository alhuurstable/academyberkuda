import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroSlide } from '../data/curriculum';

interface HeroSliderProps {
  slides: HeroSlide[];
  onAction: (slide: HeroSlide) => void;
}

const SLIDE_INTERVAL_MS = 6000;

export function HeroSlider({ slides, onAction }: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const count = slides.length;
  const activeSlide = slides[activeIndex] ?? slides[0];

  useEffect(() => {
    if (paused || count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (typeof endX === 'number') {
      const delta = endX - touchStartXRef.current;
      if (Math.abs(delta) > 48) {
        if (delta < 0) goNext();
        else goPrev();
      }
    }
    touchStartXRef.current = null;
  };

  if (!activeSlide) return null;

  return (
    <section
      className="relative w-full h-[76svh] sm:h-[84svh] min-h-[500px] max-h-[820px] overflow-hidden bg-[#0B0B0B] select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Galeri utama Academy Berkuda Al-Huur Stable, Kab. Bandung"
    >
      {/* Crossfading Full-Bleed Slides */}
      {slides.map((slide, idx) => {
        const active = idx === activeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              active ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.image}
              alt={slide.alt}
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover object-center transition-transform duration-[6500ms] ease-out ${
                active ? 'scale-100' : 'scale-[1.06]'
              }`}
            />
          </div>
        );
      })}

      {/* Measured Atmospheric Scrims for Exclusive Dark Contrast */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#000000]/92 via-[#000000]/36 to-[#000000]/28"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-[#000000]/78 via-[#000000]/24 to-transparent"
        aria-hidden="true"
      />

      {/* Minimal Foreground Content */}
      <div className="relative z-[3] mx-auto flex h-full max-w-6xl flex-col justify-end px-5 sm:px-8 pb-10 sm:pb-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-amber-300/95">
              {activeSlide.kicker}
            </div>
            <h1 className="mt-3 font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[1.04] text-[#FFFFFF] text-balance">
              {activeSlide.title}
            </h1>
            <p className="mt-3 max-w-lg text-sm sm:text-base leading-relaxed text-[#E5E5EA]">
              {activeSlide.subtitle}
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onAction(activeSlide)}
                className="inline-flex items-center gap-2.5 rounded-lg bg-amber-700 px-6 py-3 text-sm font-semibold text-[#FFFFFF] hover:bg-amber-600 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                <span>{activeSlide.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Slide Navigation Controls */}
          <div className="flex flex-col items-start md:items-end gap-4 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Foto sebelumnya"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#0C0C0C]/45 text-[#FFFFFF] backdrop-blur-sm hover:border-amber-400 hover:bg-[#0C0C0C]/75 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Foto berikutnya"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#0C0C0C]/45 text-[#FFFFFF] backdrop-blur-sm hover:border-amber-400 hover:bg-[#0C0C0C]/75 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div
              className="flex items-center gap-2 sm:gap-3"
              role="tablist"
              aria-label="Pilih foto slider"
            >
              {slides.map((slide, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Tampilkan foto ${idx + 1}: ${slide.title}`}
                    onClick={() => setActiveIndex(idx)}
                    className="group flex flex-col items-start gap-1.5 py-1 focus-visible:outline-2 focus-visible:outline-amber-400"
                  >
                    <span
                      className={`font-mono-tabular text-[11px] font-semibold tracking-wider transition-colors ${
                        active
                          ? 'text-[#FFFFFF]'
                          : 'text-white/55 group-hover:text-white/85'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      className={`block h-[2px] rounded-full transition-all duration-300 ${
                        active
                          ? 'w-9 sm:w-12 bg-amber-400'
                          : 'w-5 sm:w-7 bg-white/30 group-hover:bg-white/60'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
