interface BrandLogoProps {
  inverted?: boolean;
  label?: string;
}

export function BrandLogo({ inverted = false, label = 'Nazim Tour' }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="18"
          cy="18"
          r="16.5"
          stroke={inverted ? '#D4AF37' : '#0F2942'}
          strokeWidth="1.6"
        />
        <ellipse
          cx="18"
          cy="18"
          rx="8"
          ry="16.2"
          stroke={inverted ? 'rgba(212,175,55,0.45)' : 'rgba(15,41,66,0.28)'}
          strokeWidth="1.2"
        />
        <path
          d="M2.5 18H33.5"
          stroke={inverted ? 'rgba(212,175,55,0.35)' : 'rgba(15,41,66,0.2)'}
          strokeWidth="1.2"
        />
        <path
          d="M11 22.5L26.5 13.5L24.5 16.8L27.5 18.2L25.5 19.6L21.5 18.3L16 24L14.2 23.2L16.8 18.2L12.5 19.2L10.2 21.8L11 22.5Z"
          fill="#D4AF37"
        />
      </svg>
      <span
        dir="ltr"
        className={`font-display text-xl font-bold tracking-tight ${
          inverted ? 'text-white' : 'text-[#0F2942]'
        }`}
      >
        {label}
      </span>
    </span>
  );
}
