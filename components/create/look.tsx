/** Shared look for Upbreed Create: film grain, the brand's curved stripes, and small UI mockups. */

export const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

/** A dark or lime surface with grain on top. */
export function Grain({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`} style={{ backgroundImage: GRAIN }} />;
}

/** The curved stripes from the Upbreed "B", drawn faintly behind a section. */
export function Stripes({ className = '', color = '#D0EA50', opacity = 0.09 }: { className?: string; color?: string; opacity?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 600 600" className={`pointer-events-none absolute ${className}`} fill="none" style={{ opacity }}>
      {[0, 1, 2, 3, 4].map(i => (
        <path key={i} d={`M${60 + i * 44} 600 V${300} a${240 - i * 44} ${240 - i * 44} 0 0 1 ${480 - i * 88} 0 V600`} stroke={color} strokeWidth="18" />
      ))}
    </svg>
  );
}

/** A browser window frame around a mockup. */
export function Window({ url, children, className = '' }: { url: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl bg-white text-[#00230F] shadow-[0_30px_60px_-20px_rgba(0,0,0,.45)] ring-1 ring-black/5 ${className}`}>
      <div className="flex items-center gap-2 border-b border-[#EEF1EA] px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-[#E3E8E0]" />
        <span className="size-2.5 rounded-full bg-[#E3E8E0]" />
        <span className="size-2.5 rounded-full bg-[#E3E8E0]" />
        <span className="mx-auto rounded-full bg-[#F3F5F0] px-3 py-0.5 text-[10px] text-[#5E6B63]">{url}</span>
      </div>
      {children}
    </div>
  );
}

export function Pill({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-semibold backdrop-blur ${
        dark ? 'bg-white/10 text-white ring-1 ring-white/15' : 'bg-[#00230F]/8 text-[#00230F] ring-1 ring-[#00230F]/10'
      }`}
    >
      <span className={`size-2.5 rounded-full ${dark ? 'bg-[#D0EA50]' : 'bg-[#00230F]'}`} />
      {children}
    </span>
  );
}
