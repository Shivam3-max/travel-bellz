import manifest from '@/data/generated/images.json';

const have = new Set(manifest as string[]);

// Local photo with a branded fallback when no image is available yet.
export default function Img({ src, group = 'dest', alt, className = '', label, eager = false }: { src?: string; group?: 'dest' | 'theme' | 'svc'; alt: string; className?: string; label?: string; eager?: boolean }) {
  if (src && src.startsWith('/')) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`img-cover ${className}`} />;
  }
  if (!src || !have.has(`${group}/${src}`)) {
    return (
      <div className={`ph relative grid h-full w-full place-items-center ${className}`} role="img" aria-label={alt}>
        <svg viewBox="0 0 120 60" className="absolute inset-0 h-full w-full opacity-40" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d="M0 48 L22 30 L36 40 L58 18 L80 38 L94 28 L120 46 L120 60 L0 60Z" fill="#b9cffb" />
          <circle cx="96" cy="14" r="6" fill="#ffe14d" />
        </svg>
        {label && <span className="relative px-3 text-center font-display text-lg font-semibold text-brand-800/80">{label}</span>}
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/img/${group}/${src}.jpg`} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`img-cover ${className}`} />;
}
