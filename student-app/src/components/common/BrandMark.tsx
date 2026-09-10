interface BrandMarkProps {
  size?: number;
}

/**
 * Placeholder badge in the spirit of the existing Mazain Solution mark
 * (circular, ringed, teal glyph on dark). Swap the <circle>/<path> below
 * for the real exported logo asset (e.g. public/logo.png) when it's handed
 * over — this keeps the layout working today without needing that file.
 */
export function BrandMark({ size = 72 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 72 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Mazain Solution"
    >
      <circle cx="36" cy="36" r="35" fill="#14141C" stroke="#7C3AED" strokeWidth="2" />
      <circle cx="36" cy="36" r="27" fill="none" stroke="#2A2A38" strokeWidth="1" />
      <path
        d="M20 40 L28 26 L36 40 L44 26 L52 40"
        stroke="#2DD4BF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="20" cy="40" r="2.2" fill="#2DD4BF" />
      <circle cx="28" cy="26" r="2.2" fill="#2DD4BF" />
      <circle cx="36" cy="40" r="2.2" fill="#2DD4BF" />
      <circle cx="44" cy="26" r="2.2" fill="#2DD4BF" />
      <circle cx="52" cy="40" r="2.2" fill="#2DD4BF" />
    </svg>
  );
}
