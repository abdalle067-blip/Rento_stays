type Props = {
  size?: number;
  className?: string;
};

export function Logo({ size = 28, className }: Props) {
  return (
    <span
      aria-hidden
      className={className}
      style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="32" height="32" rx="9" fill="url(#rento-grad)" />
        <path
          d="M8 22V14L16 8L24 14V22"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="18" r="2.2" fill="white" />
        <defs>
          <linearGradient id="rento-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3A6BFF" />
            <stop offset="1" stopColor="#6D4ED8" />
          </linearGradient>
        </defs>
      </svg>
    </span>
  );
}
