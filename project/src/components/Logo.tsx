interface LogoProps {
  size?: number;
  showText?: boolean;
  className?: string;
}

export function Logo({ size = 40, showText = true, className = '' }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        {/* paintbrush roof */}
        <path d="M14 28 L32 14 L50 28 L50 30 L14 30 Z" fill="#f17a9c" />
        <rect x="12" y="27" width="40" height="4" rx="2" fill="#ddc79e" />
        <rect x="44" y="16" width="8" height="14" rx="2" fill="#c9ad7d" transform="rotate(25 48 23)" />
        <rect x="46" y="14" width="5" height="6" rx="1.5" fill="#2ba39f" transform="rotate(25 48.5 17)" />
        {/* house body */}
        <rect x="18" y="30" width="28" height="22" rx="3" fill="#fff" />
        <rect x="18" y="30" width="28" height="22" rx="3" fill="none" stroke="#2ba39f" strokeWidth="2" />
        {/* smiling window */}
        <rect x="26" y="36" width="12" height="10" rx="2" fill="#b0ebe7" />
        <rect x="26" y="36" width="12" height="10" rx="2" fill="none" stroke="#1f8582" strokeWidth="1.5" />
        <line x1="32" y1="36" x2="32" y2="46" stroke="#1f8582" strokeWidth="1" />
        <line x1="26" y1="41" x2="38" y2="41" stroke="#1f8582" strokeWidth="1" />
        {/* smile */}
        <path d="M29 43 Q32 45 35 43" stroke="#1f8582" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        {/* doors */}
        <rect x="22" y="44" width="5" height="8" rx="1" fill="#f7a8c0" />
        <rect x="37" y="44" width="5" height="8" rx="1" fill="#f7a8c0" />
      </svg>
      {showText && (
        <div className="leading-none">
          <p className="font-display text-lg font-semibold text-ink-700">
            Mayp House
          </p>
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-blush-400">
            Decors
          </p>
        </div>
      )}
    </div>
  );
}
