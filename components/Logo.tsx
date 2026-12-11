export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lm-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFC65C" />
          <stop offset="1" stopColor="#FFB13B" />
        </linearGradient>
        <linearGradient id="lm-arc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1D4ED8" />
          <stop offset="1" stopColor="#2F6BFF" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="#0A1E3F" />
      <path d="M11 24a9 9 0 0 1 18 0Z" fill="url(#lm-sun)" />
      <path d="M7 24.5c3.5 6 8 8.5 13 8.5s9.5-2.5 13-8.5" fill="none" stroke="#8CC8FF" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className="flex items-baseline gap-1.5 leading-none">
        <span className={`font-display text-[21px] font-semibold ${dark ? "text-white" : "text-ink"}`}>Brightside</span>{" "}
        <span className={`text-[15px] font-medium ${dark ? "text-white/60" : "text-ink-2"}`}>Dental</span>
      </span>
    </span>
  );
}
