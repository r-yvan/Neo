'use client';

import { motion, useReducedMotion } from 'motion/react';
import { ItemShape, type ItemKind } from '@/components/item-art';
import { useCopy } from '@/lib/i18n';

/**
 * The hero illustration: a cargo bike pulls a swaying tent full of things to
 * rent past the hills. Drawn on 860 × 1000; the road is at y = 900 and the tent
 * stands on the platform at y = 762.
 */

const RED = '#f4442e';
const SKIN = ['#8d5b3e', '#6a412a', '#a5714f'];
const GREY = '#8c8c8c';
const PALE = '#d4d4d4';
const INK = 'var(--hs-ink)'; // clothes and hair, lifted in dark mode
const PEN = '#141414'; // contour lines

/* ------------------------------------------------------------ body parts */

function Limb({ d, w, c }: { d: string; w: number; c: string }) {
  return <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}

/** A thin contour, the loose pen line over flat shapes. */
function Line({ d, c = PEN }: { d: string; c?: string }) {
  return <path d={d} fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" />;
}

function Shoe({ x, y, r = 0, flip, c = RED }: { x: number; y: number; r?: number; flip?: boolean; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-13 0C-15-9-13-17-7-19L7-17C10-10 22-9 27-5Q31 0 25 0Z" fill={c} />
      <path d="M-13 0H27" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Head({
  x,
  y,
  skin,
  hair,
  flip,
  tilt = 0,
}: {
  x: number;
  y: number;
  skin: string;
  hair: 'fade' | 'bun' | 'afro' | 'cap' | 'braids';
  flip?: boolean;
  tilt?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${flip ? -1 : 1} 1)`}>
      {hair === 'afro' && <circle cx="-3" cy="-9" r="29" fill="var(--hs-hair)" stroke="var(--hs-rim)" strokeWidth="1.5" />}
      {hair === 'bun' && <circle cx="-17" cy="-23" r="12" fill="var(--hs-hair)" stroke="var(--hs-rim)" strokeWidth="1.5" />}
      {hair === 'braids' && <Limb d="M-14-6Q-28 14-22 40M-10 0Q-18 20-12 42" w={7} c="var(--hs-hair)" />}
      <path d="M-18-8C-18-24 18-26 20-6L23 3L19 5C19 20 8 24-3 22C-14 20-18 8-18-8Z" fill={skin} />
      {hair === 'fade' && <path d="M-20-4C-24-28 16-34 21-11C10-15-4-15-8-9C-10-4-13-6-14 1Z" fill="var(--hs-hair)" stroke="var(--hs-rim)" strokeWidth="1.5" />}
      {hair === 'bun' && <path d="M-20 0C-26-30 18-34 22-9C10-17-6-14-10-4Z" fill="var(--hs-hair)" stroke="var(--hs-rim)" strokeWidth="1.5" />}
      {hair === 'braids' && <path d="M-20 2C-28-30 18-36 22-9C10-18-6-15-11-4Z" fill="var(--hs-hair)" stroke="var(--hs-rim)" strokeWidth="1.5" />}
      {hair === 'afro' && <path d="M-20-2C-20-24 14-28 20-10C8-15-6-12-11-2Z" fill="var(--hs-hair)" stroke="var(--hs-rim)" strokeWidth="1.5" />}
      {hair === 'cap' && (
        <>
          <path d="M-20-6C-22-32 20-34 22-9Z" fill={RED} />
          <path d="M14-10L38-8Q40-5 36-4L12-5Z" fill={RED} />
        </>
      )}
      <circle cx="-10" cy="4" r="4.5" fill={skin} stroke={PEN} strokeWidth="1.2" strokeOpacity="0.35" />
      <circle cx="11" cy="-2" r="1.9" fill={PEN} />
      <path d="M6 11Q12 15 16 9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
}

/* ----------------------------------------------------------------- people */

function Dancer() {
  const skin = SKIN[2];
  return (
    <g>
      <Limb d="M4-196Q-46-210-52-252" w={22} c={RED} />
      <Limb d="M-52-250L-38-288" w={15} c={skin} />
      <circle cx="-36" cy="-292" r="10" fill={skin} />
      {/* legs */}
      <Limb d="M-4-104Q-40-80-28-46" w={38} c={GREY} />
      <Limb d="M-28-46L-46-20" w={27} c={GREY} />
      <Limb d="M-47-20L-50-10" w={13} c={skin} />
      <Shoe x={-50} y={0} flip c="var(--fg)" />
      <Limb d="M8-104Q62-102 56-62" w={40} c={GREY} />
      <Limb d="M56-62L42-24" w={27} c={GREY} />
      <Limb d="M41-22L40-10" w={13} c={skin} />
      <Shoe x={40} y={0} c="var(--fg)" />
      {/* skirted top */}
      <path d="M-22-202C-14-216 22-216 28-202C34-160 26-140 40-92Q4-74-34-94C-18-140-30-168-22-202Z" fill={RED} />
      <Line d="M-20-112Q4-100 26-110" c="#fff" />
      <Limb d="M4-208L6-226" w={16} c={skin} />
      <Head x={7} y={-244} skin={skin} hair="afro" tilt={10} />
      <Limb d="M18-196Q62-188 66-232" w={25} c={RED} />
      <Limb d="M66-230L92-266" w={17} c={skin} />
      <circle cx="95" cy="-271" r="11" fill={skin} />
    </g>
  );
}

/** Head, torso and arms; `children` is what the hands hold. */
function Bust({ skin, top, hair, flip, children }: { skin: string; top: string; hair: 'fade' | 'bun' | 'afro' | 'cap' | 'braids'; flip?: boolean; children?: React.ReactNode }) {
  return (
    <g>
      <path d="M-34-84C-24-104 24-104 34-84L40 20H-40Z" fill={top} />
      <Limb d="M0-92V-110" w={16} c={skin} />
      <Head x={0} y={-128} skin={skin} hair={hair} flip={flip} />
      {children}
    </g>
  );
}

function Item({ kind, x, y, s }: { kind: ItemKind; x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={PEN} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <ItemShape kind={kind} />
    </g>
  );
}

/** A price tag on a string, naming how the thing is charged. */
function Tag({ x, y, label, red, delay = 0 }: { x: number; y: number; label: string; red?: boolean; delay?: number }) {
  const w = label.length * 8.6 + 40;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="hs-sway" style={{ animationDelay: `${delay}s`, transformOrigin: '0px -18px' }}>
        <path d="M0-20V2" stroke={PEN} strokeWidth="2" />
        <rect x={-w / 2} y="0" width={w} height="32" rx="16" fill={red ? RED : '#fff'} stroke={PEN} strokeWidth="2.2" />
        <circle cx={-w / 2 + 15} cy="16" r="4.5" fill={red ? '#fff' : RED} />
        <text x="8" y="21" textAnchor="middle" fontSize="15" fontWeight="700" letterSpacing="-0.5" fill={red ? '#fff' : PEN}>
          {label}
        </text>
      </g>
    </g>
  );
}

function Cloud({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="hs-cloud" style={{ animationDelay: `${delay}s` }} d="M0 40C10 18 36 20 46 22C58-4 104-8 120 16C146 6 176 22 184 40Z" fill="var(--surface)" />
    </g>
  );
}

/* ------------------------------------------------------------------ load */

function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="var(--surface-2)" stroke="var(--fg)" strokeWidth="9" />
      <g className="hs-wheel">
        <circle r={r - 6} fill="none" />
        <path d={`M0 ${-r + 6}V${r - 6}M${-r + 6} 0H${r - 6}M${-r * 0.6} ${-r * 0.6}L${r * 0.6} ${r * 0.6}M${r * 0.6} ${-r * 0.6}L${-r * 0.6} ${r * 0.6}`} stroke="var(--fg)" strokeWidth="2" />
      </g>
      <circle r="9" fill={RED} stroke={PEN} strokeWidth="2" />
    </g>
  );
}

function Lounge() {
  return (
    <g>
      <path d="M176 454V250M438 454V250" stroke="var(--fg)" strokeWidth="6" />
      {/* clothes on a rail */}
      <path d="M176 272H438" stroke="var(--fg)" strokeWidth="4" />
      <Item kind="suit" x={172} y={268} s={0.86} />
      <Item kind="dress" x={234} y={268} s={0.86} />
      {/* speaker and ball, under the clothes */}
      <rect x="186" y="372" width="44" height="82" rx="10" fill={INK} stroke={PEN} strokeWidth="2.4" />
      <circle cx="208" cy="392" r="9" fill="#fff" stroke={PEN} strokeWidth="2.4" />
      <g className="hs-thump" style={{ transformOrigin: '208px 428px' }}>
        <circle cx="208" cy="428" r="15" fill="#fff" stroke={PEN} strokeWidth="2.4" />
        <circle cx="208" cy="428" r="7" fill={RED} />
      </g>
      <Item kind="ball" x={229} y={418} s={0.34} />
      {/* sofa, guitarist, laptop */}
      <g transform="translate(74 -14)">
        <g stroke={PEN} strokeWidth="2.6" strokeLinejoin="round">
          <path d="M206 448V464M344 448V464" stroke="var(--fg)" strokeWidth="9" />
          <rect x="200" y="356" width="150" height="80" rx="24" fill={INK} />
          <rect x="186" y="392" width="36" height="58" rx="17" fill={INK} />
          <rect x="328" y="392" width="36" height="58" rx="17" fill={INK} />
          <rect x="212" y="412" width="126" height="38" rx="13" fill={GREY} />
        </g>
        <Item kind="laptop" x={300} y={366} s={0.46} />
        <g className="hs-bounce" style={{ animationDuration: '1.4s', transformOrigin: '262px 440px' }}>
          <g transform="translate(262 422) scale(.74)">
            <Bust skin={SKIN[2]} top="#fff" hair="afro">
              <Item kind="guitar" x={-48} y={-92} s={0.98} />
              <Limb d="M-32-74Q-60-36-18-28" w={20} c="#fff" />
              <circle cx="-12" cy="-26" r="10" fill={SKIN[2]} />
              <Limb d="M32-74Q62-60 46-88" w={20} c="#fff" />
              <circle cx="44" cy="-92" r="10" fill={SKIN[2]} />
            </Bust>
          </g>
        </g>
        <Limb d="M250 430L242 452M276 430L286 452" w={18} c={PALE} />
        <g transform="translate(240 468) scale(-.72 .72)">
          <Shoe x={0} y={0} />
        </g>
        <g transform="translate(288 468) scale(.72)">
          <Shoe x={0} y={0} />
        </g>
      </g>
    </g>
  );
}

function Canopy() {
  const top = (x: number) => 305 + (x - 305) * 0.16;
  const edges = [132, 190, 248, 305, 362, 420, 478];
  return (
    <g>
      <g transform="translate(305 176) scale(.8)">
        <Bust skin={SKIN[0]} top={INK} hair="bun">
          <Item kind="camera" x={-34} y={-116} s={0.66} />
          <Limb d="M-32-74Q-56-40-28-64" w={20} c={INK} />
          <Limb d="M34-74Q64-40 42-64" w={20} c={INK} />
          <circle cx="-26" cy="-70" r="10" fill={SKIN[0]} />
          <circle cx="42" cy="-70" r="10" fill={SKIN[0]} />
        </Bust>
      </g>
      <g stroke={PEN} strokeWidth="3" strokeLinejoin="round">
        {edges.slice(0, -1).map((x, i) => {
          const n = edges[i + 1];
          return (
            <path
              key={x}
              d={`M${top(x)} 172Q${(top(x) + x) / 2 - (305 - x) * 0.12} 236 ${x} 258A${(n - x) / 2} 20 0 0 0 ${n} 258Q${(top(n) + n) / 2 - (305 - n) * 0.12} 236 ${top(n)} 172Z`}
              fill={i % 2 ? '#fff' : RED}
            />
          );
        })}
      </g>
    </g>
  );
}

/** A clock tied to the corner of the tent. */
function Clock() {
  return (
    <g className="hs-sway" style={{ transformOrigin: '478px 258px', animationDuration: '3.8s' }}>
      <path d="M476 258V284" stroke="var(--fg)" strokeWidth="3" />
      <circle cx="476" cy="302" r="18" fill="#fff" stroke={PEN} strokeWidth="3" />
      <path d="M476 291V302L484 306" fill="none" stroke={RED} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function Rider() {
  const skin = SKIN[1];
  return (
    <g>
      {/* far leg, frame, near leg */}
      <Limb d="M564 726L626 752L580 816" w={30} c={GREY} />
      <g fill="none" stroke={RED} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
        <path d="M470 774L590 850L558 742M590 850L676 734M564 762L672 744M676 722L706 846" />
      </g>
      <path d="M534 738H582" stroke="var(--fg)" strokeWidth="14" strokeLinecap="round" />
      <path d="M676 724L668 694L640 690" fill="none" stroke="var(--fg)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      {/* basket and its passenger */}
      <g className="hs-bounce" style={{ animationDuration: '1.2s', transformOrigin: '742px 690px' }}>
        <path d="M716 690C712 650 722 630 746 628C774 628 778 660 772 690Z" fill="#fff" stroke={PEN} strokeWidth="3" />
        <path d="M722 634C704 630 702 660 714 664C722 660 726 648 722 634Z" fill={PEN} />
        <path d="M766 650Q792 648 790 662Q784 672 766 668Z" fill="#fff" stroke={PEN} strokeWidth="3" />
        <circle cx="788" cy="656" r="5" fill={PEN} />
        <circle cx="757" cy="648" r="3.4" fill={PEN} />
        <path d="M776 669Q778 684 784 678Q786 672 782 668" fill={RED} />
      </g>
      <path d="M690 684H786L776 734Q774 740 768 740H708Q702 740 700 734Z" fill={PALE} stroke={PEN} strokeWidth="3" strokeLinejoin="round" />
      <path d="M694 702H782M698 720H778" stroke={PEN} strokeWidth="2.4" />
      <circle cx="590" cy="850" r="18" fill="var(--fg)" />
      <Limb d="M560 726L640 776L604 866" w={34} c={GREY} />
      <g transform="translate(602 890)">
        <Shoe x={0} y={0} c="var(--fg)" />
      </g>
      <path d="M538 738C526 680 560 610 604 602C632 602 640 628 626 660L594 742Q564 756 538 738Z" fill="#fff" stroke={PEN} strokeWidth="2.4" />
      <path d="M548 688L618 644" stroke={RED} strokeWidth="11" />
      <Limb d="M608 606L620 586" w={18} c={skin} />
      <g transform="translate(630 566) scale(1.14)">
        <Head x={0} y={0} skin={skin} hair="cap" />
      </g>
      <Limb d="M606 626Q602 680 644 690" w={24} c="#fff" />
      <circle cx="650" cy="690" r="12" fill={skin} />
    </g>
  );
}

/* ----------------------------------------------------------------- scene */

const EASE = [0.16, 1, 0.3, 1] as const;

export function HeroScene() {
  const reduce = useReducedMotion();
  const t = useCopy();
  const from = <T,>(v: T) => (reduce ? (false as const) : v);
  const per = (k: keyof typeof t.periods) => `/ ${t.periods[k]}`;

  return (
    <svg
      viewBox="0 0 860 1000"
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label={t.hero.sceneLabel}
      className="absolute inset-x-0 bottom-0 size-full overflow-visible lg:h-[calc(100%-56px)]"
    >
      <motion.circle cx="676" cy="268" r="128" fill={RED} initial={from({ y: 260 })} animate={{ y: 0 }} transition={{ duration: 1.6, ease: EASE }} />
      <Cloud x={560} y={300} />
      <Cloud x={-20} y={150} s={0.9} delay={-5} />
      <Cloud x={660} y={110} s={0.7} delay={-9} />
      <path d="M560 180q12-14 24 0q12-14 24 0M636 128q9-11 18 0q9-11 18 0" fill="none" stroke="var(--fg)" strokeWidth="3.4" strokeLinecap="round" />

      <path d="M-900 1000V720Q-560 560-260 690Q-20 520 220 660Q520 480 740 620Q1000 500 1800 700V1000Z" fill="var(--surface-3)" />
      <g opacity="0.9">
        <Item kind="house" x={716} y={532} s={0.56} />
        <Item kind="house" x={784} y={530} s={0.46} />
      </g>
      <path d="M-900 1000V820Q-500 720-160 810Q120 730 420 820Q660 730 900 800Q1240 730 1800 820V1000Z" fill="var(--line-strong)" />
      <path d="M-900 896H1800V1400H-900Z" fill="var(--fg)" />
      <path className="hs-road" d="M-900 952H1800" stroke="var(--bg)" strokeWidth="7" strokeDasharray="64 56" strokeLinecap="round" />

      {/* running to keep up */}
      <motion.g initial={from({ opacity: 0, x: -140 })} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.1, delay: 1, ease: EASE }}>
        <g transform="translate(54 902) scale(.74)">
          <g className="hs-bounce">
            <Dancer />
          </g>
        </g>
      </motion.g>

      <motion.g initial={from({ x: -900 })} animate={{ x: 0 }} transition={{ duration: 1.7, delay: 0.1, ease: EASE }}>
        <Wheel x={222} y={848} r={48} />
        <Wheel x={404} y={848} r={48} />
        <Wheel x={706} y={846} r={50} />
        {/* a drill tied under the platform */}
        <g className="hs-sway" style={{ transformOrigin: '313px 784px', animationDuration: '2.9s' }}>
          <path d="M313 780V812" stroke="var(--fg)" strokeWidth="3" />
          <Item kind="drill" x={277} y={796} s={0.6} />
        </g>
        <rect x="104" y="762" width="406" height="24" rx="12" fill="var(--fg)" />
        {/* the tent, standing on the platform */}
        <g transform="translate(305 762) scale(1.4) translate(-305 -454)">
          <g className="hs-lean" style={{ transformOrigin: '305px 454px' }}>
            <Lounge />
            <Canopy />
            <Clock />
            <g transform="translate(148 280) scale(.66)">
              <Tag x={0} y={0} label={per('hour')} red />
            </g>
            <g transform="translate(216 350) scale(.66)">
              <Tag x={0} y={0} label={per('day')} delay={-0.6} />
            </g>
            <g transform="translate(422 286) scale(.66)">
              <Tag x={0} y={0} label={per('week')} delay={-1} />
            </g>
          </g>
        </g>
        <Rider />
      </motion.g>
    </svg>
  );
}
