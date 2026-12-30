export function SakuraCrest({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Kizuna"
    >
      {/* sakura-pink field with champagne shine */}
      <rect width="64" height="64" rx="16" fill="#D9536F" />
      <rect width="64" height="64" rx="16" fill="url(#kz-shine)" />
      {/* sweeping crescent */}
      <path
        d="M47 14a24 24 0 1 0 3 30 20 20 0 1 1-3-30Z"
        fill="#fff"
        fillOpacity="0.92"
      />
      {/* sakura blossom */}
      <g transform="translate(32 30)" fill="#fff">
        {[0, 72, 144, 216, 288].map((r) => (
          <path
            key={r}
            transform={`rotate(${r})`}
            d="M0-13.5c2.6 0 4.6 1.7 4.6 4.2 0 1.9-1.4 3.1-3 4.1l-1.6 1-1.6-1c-1.6-1-3-2.2-3-4.1 0-2.5 2-4.2 4.6-4.2Z"
          />
        ))}
        <circle r="2.6" fill="#E7C894" />
      </g>
      <defs>
        <linearGradient id="kz-shine" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" stopOpacity="0.18" />
          <stop offset="0.5" stopColor="#F3DDB8" stopOpacity="0.06" />
          <stop offset="1" stopColor="#8F2D46" stopOpacity="0.35" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function CrestDataUri(): string {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#C81D3A"/><path d="M47 14a24 24 0 1 0 3 30 20 20 0 1 1-3-30Z" fill="#fff" fill-opacity="0.92"/><g transform="translate(32 30)" fill="#fff"><path transform="rotate(0)" d="M0-13.5c2.6 0 4.6 1.7 4.6 4.2 0 1.9-1.4 3.1-3 4.1l-1.6 1-1.6-1c-1.6-1-3-2.2-3-4.1 0-2.5 2-4.2 4.6-4.2Z"/><path transform="rotate(72)" d="M0-13.5c2.6 0 4.6 1.7 4.6 4.2 0 1.9-1.4 3.1-3 4.1l-1.6 1-1.6-1c-1.6-1-3-2.2-3-4.1 0-2.5 2-4.2 4.6-4.2Z"/><path transform="rotate(144)" d="M0-13.5c2.6 0 4.6 1.7 4.6 4.2 0 1.9-1.4 3.1-3 4.1l-1.6 1-1.6-1c-1.6-1-3-2.2-3-4.1 0-2.5 2-4.2 4.6-4.2Z"/><path transform="rotate(216)" d="M0-13.5c2.6 0 4.6 1.7 4.6 4.2 0 1.9-1.4 3.1-3 4.1l-1.6 1-1.6-1c-1.6-1-3-2.2-3-4.1 0-2.5 2-4.2 4.6-4.2Z"/><path transform="rotate(288)" d="M0-13.5c2.6 0 4.6 1.7 4.6 4.2 0 1.9-1.4 3.1-3 4.1l-1.6 1-1.6-1c-1.6-1-3-2.2-3-4.1 0-2.5 2-4.2 4.6-4.2Z"/><circle r="2.6" fill="#C81D3A"/></g></svg>`,
  )}`;
}
