import Link from 'next/link';

/** Travel Bellz logo — framed wordmark, plane trail, "LIVE YOUR DREAMS". Rebuilt as SVG from the brand artwork. */
export function LogoMark({ color = '#2b3a63', height = 46, className = '' }: { color?: string; height?: number; className?: string }) {
  const w = Math.round((height * 1450) / 650);
  return (
    <svg viewBox="140 80 1450 650" width={w} height={height} className={className} role="img" aria-label="Travel Bellz — Live your dreams">
      <g fill="none" stroke={color} strokeWidth="39">
        <path d="M182 491 V194 A87 87 0 0 1 269 107 H1207 A87 87 0 0 1 1294 194 V462" />
        <path d="M182 570 V611 A87 87 0 0 0 269 698 H1207 A87 87 0 0 0 1294 611 V570" />
      </g>
      <path d="M162 491 L1368 514 L1368 526 L162 538 Z" fill={color} />
      <path
        fill={color}
        d="M1565 521 C1560 510 1540 503 1520 502 L1503 502 L1460 430 L1442 430 L1465 502 L1400 507 L1378 480 L1365 480 L1372 512 L1365 515 L1365 525 L1372 528 L1365 558 L1378 558 L1400 532 L1465 538 L1440 612 L1458 612 L1503 542 L1520 542 C1540 541 1560 533 1565 521 Z"
      />
      <text x="262" y="402" textLength="953" lengthAdjust="spacingAndGlyphs" fill={color}
        style={{ fontFamily: 'var(--font-logo), "Barlow Condensed", "Arial Narrow", sans-serif', fontWeight: 700, fontSize: 246 }}>
        Travel Bellz
      </text>
      <text x="313" y="627" textLength="852" lengthAdjust="spacingAndGlyphs" fill={color}
        style={{ fontFamily: 'var(--font-tag), Jost, "Century Gothic", sans-serif', fontWeight: 500, fontSize: 68, letterSpacing: 12 }}>
        LIVE YOUR DREAMS
      </text>
    </svg>
  );
}

export default function Logo({ light = false, height = 52 }: { light?: boolean; height?: number }) {
  return (
    <Link href="/" className="flex shrink-0 items-center" aria-label="Travel Bellz home">
      <LogoMark color={light ? '#ffffff' : '#2b3a63'} height={height} />
    </Link>
  );
}
