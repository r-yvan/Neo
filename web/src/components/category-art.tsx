import type { CategoryCode } from '@/lib/types';
import { cn } from '@/lib/utils';

/**
 * Line-art stand-ins for listings without photos: one drawing per category,
 * greyscale with a single coral detail, on a soft tile.
 */
function Drawing({ code }: { code: CategoryCode }) {
  switch (code) {
    case 'TENTS':
      return (
        <g>
          <path d="M80 30V20" />
          <path d="M81 19l10 3.5-10 3.5z" className="ca-acc" />
          <path d="M80 28C77 46 62 60 40 66a6.7 5.6 0 0 0 13.3 0a6.7 5.6 0 0 0 13.4 0a6.7 5.6 0 0 0 13.3 0a6.7 5.6 0 0 0 13.4 0a6.7 5.6 0 0 0 13.3 0a6.7 5.6 0 0 0 13.3 0C98 60 83 46 80 28Z" className="ca-fill" />
          <path d="M50 74H110L114 98H46Z" className="ca-fill" />
          <path d="M80 76C77 84 73 92 68 98H92C87 92 83 84 80 76Z" className="ca-hole" />
          <path d="M34 98H126" />
        </g>
      );
    case 'CHAIRS':
      return (
        <g>
          {[52, 108].map((x) => (
            <g key={x}>
              <path d={`M${x - 16} 28 H${x + 16}`} />
              <path d={`M${x - 15} 28 V64 M${x + 15} 28 V64`} />
              {[-8, 0, 8].map((dx) => (
                <path key={dx} d={`M${x + dx} 32 V62`} className="ca-thin" />
              ))}
              <path d={`M${x - 20} 64 H${x + 20} L${x + 17} 70 H${x - 17} Z`} className="ca-acc-soft" />
              <path d={`M${x - 16} 70 L${x - 19} 98 M${x + 16} 70 L${x + 19} 98`} />
              <path d={`M${x - 17} 86 H${x + 17}`} className="ca-thin" />
            </g>
          ))}
          <path d="M26 98H134" />
        </g>
      );
    case 'TABLES':
      return (
        <g>
          <ellipse cx="80" cy="58" rx="46" ry="9" className="ca-fill" />
          <path d="M34 58 L30 92 Q55 99 80 94 Q105 99 130 92 L126 58" className="ca-fill" />
          <path d="M76 49 h8 v-10 h-8 z" className="ca-fill" />
          <circle cx="72" cy="32" r="4" className="ca-acc" />
          <circle cx="80" cy="28" r="4" className="ca-fill" />
          <circle cx="88" cy="32" r="4" className="ca-acc" />
          <path d="M24 100H136" />
        </g>
      );
    case 'SPEAKERS':
      return (
        <g>
          <rect x="58" y="22" width="44" height="72" rx="6" className="ca-fill" />
          <rect x="70" y="30" width="20" height="11" rx="3" />
          <circle cx="80" cy="66" r="15" className="ca-fill" />
          <circle cx="80" cy="66" r="6" />
          <circle cx="95" cy="28" r="1.8" className="ca-acc" stroke="none" />
          <path d="M112 50 q8 10 0 20 M120 44 q13 16 0 32" className="ca-acc-line" />
          <path d="M48 50 q-8 10 0 20 M40 44 q-13 16 0 32" className="ca-thin" />
          <path d="M66 94 L62 102 M94 94 L98 102" />
        </g>
      );
    case 'LIGHTS':
      return (
        <g>
          <path d="M14 30 Q80 92 146 30" />
          {[0.12, 0.26, 0.4, 0.54, 0.68, 0.82].map((t, i) => {
            const x = (1 - t) ** 2 * 14 + 2 * (1 - t) * t * 80 + t ** 2 * 146;
            const y = (1 - t) ** 2 * 30 + 2 * (1 - t) * t * 92 + t ** 2 * 30;
            return (
              <g key={t}>
                <path d={`M${x} ${y} v5`} />
                <circle cx={x} cy={y + 12} r="11" className="ca-glow" stroke="none" />
                <path
                  d={`M${x - 4} ${y + 6} h8 v3 q2 3 2 6 a6 6 0 0 1 -12 0 q0 -3 2 -6 z`}
                  className={i % 2 === 0 ? 'ca-acc' : 'ca-fill'}
                />
              </g>
            );
          })}
        </g>
      );
    case 'COOLERS':
      return (
        <g>
          <path d="M60 38 Q80 24 100 38" />
          <rect x="40" y="40" width="80" height="16" rx="5" className="ca-fill" />
          <rect x="44" y="56" width="72" height="40" rx="5" className="ca-fill" />
          <rect x="74" y="50" width="12" height="10" rx="2" className="ca-acc" />
          <path d="M56 70 h48 M56 80 h48" className="ca-thin" />
          <path d="M34 100H126" />
        </g>
      );
    case 'GENERATORS':
      return (
        <g>
          <rect x="42" y="40" width="76" height="50" rx="6" className="ca-fill" />
          <path d="M38 40 V96 M122 40 V96 M38 40 Q80 30 122 40" />
          <circle cx="62" cy="65" r="11" />
          <circle cx="62" cy="65" r="4" className="ca-thin" />
          <path d="M92 52 l-8 14 h8 l-6 14 l14 -18 h-8 l6 -10 z" className="ca-acc" />
          <path d="M30 100H130" />
        </g>
      );
    case 'DECORATIONS':
      return (
        <g>
          <path d="M40 100 V62 A40 40 0 0 1 120 62 V100" className="ca-thin" />
          {Array.from({ length: 11 }, (_, i) => {
            const a = Math.PI - (i / 10) * Math.PI;
            const x = 80 + Math.cos(a) * 40;
            const y = 62 - Math.sin(a) * 40;
            return <circle key={i} cx={x} cy={y} r="7" className={i % 3 === 1 ? 'ca-acc' : 'ca-fill'} />;
          })}
          <circle cx="40" cy="80" r="7" className="ca-fill" />
          <circle cx="120" cy="80" r="7" className="ca-fill" />
          <path d="M60 100 H100" className="ca-acc-line" />
          <path d="M26 100H134" />
        </g>
      );
    default:
      return (
        <g>
          <path d="M44 50 L80 36 L116 50 L80 64 Z" className="ca-fill" />
          <path d="M44 50 V86 L80 100 V64" className="ca-fill" />
          <path d="M116 50 V86 L80 100" className="ca-fill" />
          <path d="M62 43 L98 57 V70" className="ca-acc-line" />
        </g>
      );
  }
}

export function CategoryArt({ code, className, compact }: { code: CategoryCode; className?: string; compact?: boolean }) {
  return (
    <div
      className={cn(
        'relative isolate flex items-center justify-center overflow-hidden',
        'bg-[radial-gradient(120%_90%_at_50%_10%,#f7f7f7,#e8e8e8)] dark:bg-[radial-gradient(120%_90%_at_50%_10%,#252525,#191919)]',
        className,
      )}
    >
      <div
        className="absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(var(--line-strong)_1px,transparent_1px)] [background-size:14px_14px] [mask-image:radial-gradient(70%_70%_at_50%_50%,black,transparent)]"
        aria-hidden
      />
      <svg
        viewBox="0 0 160 120"
        className={cn('h-[78%] w-[78%]', compact && 'h-[88%] w-[88%]')}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <style>{`
          .ca-root *{vector-effect:non-scaling-stroke}
          .ca-root{stroke:var(--muted);stroke-width:1.6;opacity:.9}
          .ca-thin{stroke-width:1.1;opacity:.7}
          .ca-fill{fill:var(--surface)}
          .ca-hole{fill:var(--surface-3)}
          .ca-acc{fill:#F4442E;stroke:#F4442E}
          .ca-acc-soft{fill:rgb(244 68 46 / .18);stroke:#F4442E}
          .ca-acc-line{stroke:#F4442E}
          .ca-glow{fill:rgb(244 68 46 / .12)}
        `}</style>
        <g className="ca-root">
          <Drawing code={code} />
        </g>
      </svg>
    </div>
  );
}
