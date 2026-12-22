export function HorseLogo() {
  return (
    <div className="flex items-center gap-4 select-none">
      <img src={import.meta.env.BASE_URL + 'logo.png'} alt="Academy Berkuda" width="56" height="56" className="shrink-0 rounded-xl" />
      <div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#FFFFFF] leading-none">
          Academy Berkuda
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm uppercase tracking-[0.18em] text-[#E5E5EA] font-semibold">
          Al-Huur Stable, Kab. Bandung
        </p>
      </div>
    </div>
  );
}
