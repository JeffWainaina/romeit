// Stylised laptop illustration — screen gradient varies per product.
export default function LaptopVisual({ gradient = ["#d9c8f0", "#8e7cc3"], id, className = "" }) {
  const gid = `g-${id}`;
  return (
    <svg viewBox="0 0 320 210" className={className} role="img" aria-label="Laptop illustration">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={gradient[0]} />
          <stop offset="100%" stopColor={gradient[1]} />
        </linearGradient>
      </defs>
      {/* lid */}
      <rect x="60" y="18" width="200" height="140" rx="10" fill="#2b241d" />
      <rect x="68" y="26" width="184" height="124" rx="5" fill={`url(#${gid})`} />
      {/* screen glare */}
      <path d="M68 26 L140 26 L92 150 L68 150 Z" fill="#ffffff" opacity="0.14" />
      {/* base */}
      <path d="M40 162 L280 162 L296 184 Q297 190 290 190 L30 190 Q23 190 24 184 Z" fill="#3a322a" />
      <path d="M40 162 L280 162 L283 167 L37 167 Z" fill="#4a4038" />
      {/* notch */}
      <rect x="138" y="162" width="44" height="5" rx="2.5" fill="#241e18" />
    </svg>
  );
}
