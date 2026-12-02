import { cn } from '@/lib/utils';

export type ItemKind = 'camera' | 'laptop' | 'dress' | 'suit' | 'bike' | 'car' | 'guitar' | 'drill' | 'tent' | 'ball' | 'house' | 'box';

const RED = '#f4442e';
const PEN = '#141414';
const PALE = '#d4d4d4';
const GREY = '#8c8c8c';
const INK = 'var(--hs-ink)';

/** Flat drawings of things people rent, each in a 120 × 120 box. */
export function ItemShape({ kind }: { kind: ItemKind }) {
  switch (kind) {
    case 'camera':
      return (
        <>
          <path d="M38 34L46 22H74L82 34Z" fill={PALE} />
          <rect x="12" y="32" width="96" height="66" rx="16" fill={INK} />
          <path d="M12 52H108V66H12Z" fill={RED} />
          <circle cx="60" cy="65" r="27" fill="#fff" />
          <circle cx="60" cy="65" r="17" fill={INK} />
          <circle cx="54" cy="59" r="5" fill="#fff" stroke="none" />
          <circle cx="94" cy="43" r="5" fill="#fff" />
        </>
      );
    case 'laptop':
      return (
        <>
          <rect x="22" y="24" width="76" height="54" rx="9" fill={INK} />
          <rect x="29" y="31" width="62" height="40" rx="5" fill="#fff" />
          <path d="M40 60L52 48L61 56L78 40" fill="none" stroke={RED} strokeWidth="5" />
          <path d="M8 82H112L104 97Q102 100 97 100H23Q18 100 16 97Z" fill={PALE} />
          <path d="M48 82H72V87H48Z" fill={GREY} stroke="none" />
        </>
      );
    case 'dress':
      return (
        <>
          <path d="M60 22V12Q68 12 68 6" fill="none" strokeWidth="3.4" />
          <path d="M44 22H54Q60 32 66 22H76L80 50L98 106Q60 118 22 106L40 50Z" fill={RED} />
          <path d="M40 50Q60 58 80 50" fill="none" stroke="#fff" strokeWidth="5" />
          <path d="M48 66L42 98M60 68V102M72 66L78 98" fill="none" strokeWidth="2" />
        </>
      );
    case 'suit':
      return (
        <>
          <path d="M60 20V12Q68 12 68 6" fill="none" strokeWidth="3.4" />
          <path d="M42 22L18 34L14 98H32L34 62V110H86V62L88 98H106L102 34L78 22L60 36Z" fill={INK} />
          <path d="M46 24L60 62L74 24L60 32Z" fill="#fff" />
          <path d="M60 36L54 44L60 64L66 44Z" fill={RED} />
          <circle cx="60" cy="78" r="3" fill="#fff" stroke="none" />
          <circle cx="60" cy="92" r="3" fill="#fff" stroke="none" />
        </>
      );
    case 'bike':
      return (
        <>
          <circle cx="28" cy="80" r="23" fill="none" stroke="var(--fg)" strokeWidth="5" />
          <circle cx="92" cy="80" r="23" fill="none" stroke="var(--fg)" strokeWidth="5" />
          <path d="M28 80L46 46H80L58 80ZM46 46L58 80M92 80L78 36" fill="none" stroke={RED} strokeWidth="6" />
          <path d="M34 42H54M78 36L90 32M78 36H70" fill="none" stroke="var(--fg)" strokeWidth="6" />
          <circle cx="58" cy="80" r="7" fill="#fff" />
        </>
      );
    case 'car':
      return (
        <>
          <path d="M22 54L34 28Q37 22 44 22H76Q83 22 86 28L98 54Z" fill={PALE} />
          <path d="M31 52L40 31H80L89 52Z" fill="#fff" />
          <rect x="10" y="50" width="100" height="42" rx="15" fill={RED} />
          <circle cx="27" cy="68" r="8" fill="#fff" />
          <circle cx="93" cy="68" r="8" fill="#fff" />
          <rect x="44" y="64" width="32" height="10" rx="5" fill={INK} />
          <path d="M16 90H36V102Q36 106 32 106H20Q16 106 16 102ZM84 90H104V102Q104 106 100 106H88Q84 106 84 102Z" fill={INK} />
        </>
      );
    case 'guitar':
      return (
        <g transform="rotate(34 60 60)">
          <rect x="55" y="0" width="10" height="58" rx="4" fill={INK} />
          <rect x="51" y="-8" width="18" height="16" rx="5" fill={RED} />
          <path d="M60 46C78 46 80 60 75 68C90 78 86 108 60 108C34 108 30 78 45 68C40 60 42 46 60 46Z" fill={RED} />
          <circle cx="60" cy="76" r="9" fill={INK} />
          <path d="M50 94H70" stroke="#fff" strokeWidth="5" />
        </g>
      );
    case 'drill':
      return (
        <>
          <path d="M94 44H114" strokeWidth="6" stroke={GREY} />
          <path d="M76 34L98 38V50L76 54Z" fill={PALE} />
          <path d="M22 26H76Q80 26 80 32V56Q80 62 74 62H22Q12 62 12 44Q12 26 22 26Z" fill={RED} />
          <path d="M26 62H50L46 92H22Z" fill={INK} />
          <rect x="14" y="90" width="42" height="18" rx="7" fill={PALE} />
          <path d="M54 62Q60 72 50 78" fill="none" strokeWidth="4" />
          <path d="M26 38H50M26 48H44" stroke="#fff" strokeWidth="4" />
        </>
      );
    case 'tent':
      return (
        <>
          <path d="M60 22V8L76 14L60 19" fill={RED} />
          <path d="M60 20C58 42 38 58 10 64H110C82 58 62 42 60 20Z" fill="#fff" />
          <path d="M60 20C58 42 46 58 36 64H60ZM60 20C66 42 78 58 84 64H110C82 58 62 42 60 20Z" fill={RED} stroke="none" />
          <path d="M60 20C58 42 38 58 10 64H110C82 58 62 42 60 20Z" fill="none" />
          <path d="M20 64V106M100 64V106" stroke="var(--fg)" strokeWidth="5" />
          <path d="M36 106V82H84V106Z" fill={PALE} />
        </>
      );
    case 'ball':
      return (
        <>
          <circle cx="60" cy="60" r="46" fill="#fff" />
          <path d="M60 42L77 54L71 74H49L43 54Z" fill={INK} />
          <path d="M60 42V15M77 54L103 46M71 74L86 97M49 74L34 97M43 54L17 46" fill="none" />
          <path d="M44 18Q60 26 76 18Q60 10 44 18ZM104 46Q94 56 102 76Q108 60 104 46ZM16 46Q26 56 18 76Q12 60 16 46Z" fill={RED} />
        </>
      );
    case 'house':
      return (
        <>
          <path d="M22 56H98V104Q98 108 94 108H26Q22 108 22 104Z" fill="#fff" />
          <path d="M10 60L54 18Q60 12 66 18L110 60Z" fill={RED} />
          <path d="M50 108V80Q50 74 60 74Q70 74 70 80V108Z" fill={INK} />
          <rect x="30" y="70" width="14" height="16" rx="4" fill={PALE} />
          <rect x="76" y="70" width="14" height="16" rx="4" fill={PALE} />
        </>
      );
    case 'box':
      return (
        <>
          <path d="M16 44H104V98Q104 106 96 106H24Q16 106 16 98Z" fill={PALE} />
          <path d="M16 44L30 22H90L104 44Z" fill="#fff" />
          <path d="M50 22H70V66L60 58L50 66Z" fill={RED} />
        </>
      );
  }
}

export function ItemArt({ kind, className }: { kind: ItemKind; className?: string }) {
  return (
    <svg viewBox="-4 -8 128 128" className={cn('shrink-0', className)} stroke={PEN} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      <ItemShape kind={kind} />
    </svg>
  );
}

/** A drawing on a soft tile, standing in for a listing photo. */
export function ItemTile({ kind, className, art }: { kind: ItemKind; className?: string; art?: string }) {
  return (
    <span className={cn('grid place-items-center overflow-hidden bg-surface-3', className)}>
      <ItemArt kind={kind} className={cn('size-[72%]', art)} />
    </span>
  );
}
