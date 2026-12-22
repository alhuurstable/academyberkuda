export function HorseLogo() {
  return (
    <div className="flex items-center gap-4 select-none">
      <svg
        width="56"
        height="56"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          fill="#173B2A"
          stroke="#D97706"
          strokeWidth="2"
        />
        {/* Stylized Stirrup & Horse Silhouette Crest */}
        <path
          d="M19 46C19 37 23 30 28 24L25 16L31 19C35 16 41 16 45 20C48 23 48 27 45 30L39 32L37 46"
          stroke="#FAF8F4"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M27 33C31 35 37 35 41 32"
          stroke="#D97706"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="38" cy="22.5" r="1.8" fill="#D97706" />
        <path
          d="M16 47H48"
          stroke="#D97706"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#FAF8F4] leading-none">
          HORAS
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm uppercase tracking-[0.18em] text-[#E6E0D4] font-semibold">
          Horseman Academy and Society
        </p>
      </div>
    </div>
  );
}
