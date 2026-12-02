'use client';

import {
  BadgeCheck,
  Bookmark,
  CalendarCheck,
  Check,
  Compass,
  Lock,
  MessageCircle,
  Search,
  Star,
  Store,
} from 'lucide-react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { AppIcon } from '@/components/brand';
import { ItemTile } from '@/components/item-art';
import { CountUp } from '@/components/motion';
import { useCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const TIMES = ['0.4 s', '1.6 s', '2.8 s', '3.9 s'];

/**
 * The product window under the hero. Plays a scripted booking on a loop
 * while visible: search typed → listing found → total counts up → status
 * steps tick through acceptance, MoMo payment and pickup.
 */
export function HeroMockup() {
  const t = useCopy().mock;
  const query = t.query;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.25 });
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState(0); // 0 idle · 1 result · 2 dates · 3 total · 4..7 steps · 8 receipt
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (reduce) {
      setTyped(query.length);
      setPhase(8);
      return;
    }
    if (!inView) return;
    setTyped(0);
    setPhase(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 1; i <= query.length; i++) timers.push(setTimeout(() => setTyped(i), 350 + i * 55));
    const base = 350 + query.length * 55;
    [400, 1000, 1500, 2500, 3500, 4500, 5500, 6100].forEach((at, i) =>
      timers.push(setTimeout(() => setPhase(i + 1), base + at)),
    );
    timers.push(setTimeout(() => setCycle((c) => c + 1), base + 11_000));
    return () => timers.forEach(clearTimeout);
  }, [inView, cycle, reduce, query]);

  const stepDone = (i: number) => phase >= 4 + i;

  return (
    <div ref={ref} className="glow-frame mx-auto w-full max-w-[1180px]">
      <div className="overflow-hidden bg-surface">
        {/* window chrome */}
        <div className="flex h-12 items-center gap-2 border-b border-line bg-surface-2 px-4">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <div className="mx-auto flex h-6 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-[10.5px] text-muted">
            <Lock className="size-3" /> RentIt
          </div>
          <span className="w-12" />
        </div>

        <div className="grid min-h-[520px] grid-cols-1 md:grid-cols-[1fr_270px] lg:grid-cols-[200px_1fr_280px]">
          {/* sidebar */}
          <aside className="hidden flex-col border-r border-line p-3 lg:flex">
            <div className="flex items-center gap-2 px-2 py-1.5">
              <AppIcon className="size-5" />
              <span className="text-[14px] font-bold tracking-tight">RentIt</span>
              <Search className="ml-auto size-3.5 text-muted" />
            </div>
            <nav className="mt-3 flex flex-col gap-0.5 text-[12.5px]">
              {[
                { icon: Compass, label: t.nav[0], active: true },
                { icon: CalendarCheck, label: t.nav[1] },
                { icon: MessageCircle, label: t.nav[2], badge: 2 },
                { icon: Bookmark, label: t.nav[3] },
                { icon: Store, label: t.nav[4] },
              ].map(({ icon: Icon, label, active, badge }) => (
                <span
                  key={label}
                  className={cn(
                    'flex items-center gap-2.5 rounded-full px-3 py-2',
                    active ? 'bg-surface-3 text-fg' : 'text-muted',
                  )}
                >
                  <Icon className={cn('size-3.5', active && 'text-accent')} />
                  {label}
                  {badge && (
                    <span className="ml-auto grid size-4 place-items-center rounded-full bg-accent text-[9px] font-bold text-white">
                      {badge}
                    </span>
                  )}
                </span>
              ))}
            </nav>
            <p className="mono-label mt-6 px-2 text-[9.5px]">{t.savedTitle}</p>
            <div className="mt-2 flex flex-col gap-1.5 px-2 text-[11.5px] text-muted">
              {t.saved.map((s) => (
                <span key={s} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-line-strong" /> {s}
                </span>
              ))}
            </div>
            <div className="mt-auto flex items-center gap-2 rounded-full border border-line p-2">
              <span className="grid size-7 place-items-center rounded-full bg-accent-soft text-[10px] font-bold text-accent">AM</span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[11.5px] font-medium">{t.user}</p>
                <p className="truncate text-[10px] text-muted">{t.userSub}</p>
              </div>
            </div>
          </aside>

          {/* main */}
          <div className="flex flex-col p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11.5px] text-muted">{t.kicker}</p>
                <p className="text-[24px] font-light leading-none tracking-[-0.07em]">{t.title}</p>
              </div>
              <span className="hidden rounded-full border border-line px-2.5 py-1 text-[9.5px] text-muted sm:inline">
                {t.place}
              </span>
            </div>

            <div
              className={cn(
                'mt-4 rounded-xl border px-3.5 py-2.5 transition-colors duration-500',
                phase === 0 ? 'border-accent shadow-[0_0_0_4px_var(--accent-soft)]' : 'border-line',
              )}
            >
              <p className="text-[10px] font-medium text-accent">{t.search}</p>
              <p className="mt-0.5 flex items-center text-[14px] font-medium">
                {query.slice(0, typed)}
                {phase === 0 && <span className="animate-caret ml-px inline-block h-4 w-px bg-fg" />}
                {typed === 0 && <span className="text-faint">{t.hint}</span>}
              </p>
            </div>

            <div className="mt-3 min-h-[86px]">
              <AnimatePresence>
                {phase >= 1 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex items-center gap-3 rounded-xl border border-line p-2.5"
                  >
                    <ItemTile kind="camera" className="size-16 shrink-0 rounded-[18px]" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-bold tracking-tight">{t.item}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
                        {t.owner} <BadgeCheck className="size-3 text-success" /> {t.verified}
                        <Star className="ml-1 size-3 fill-star text-star" /> 4.9
                      </p>
                      <p className="mt-1 text-[12px]">
                        <span className="font-bold">RWF 15,000</span>
                        <span className="text-muted"> / {t.perDay}</span>
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className={cn('transition-opacity duration-500', phase >= 2 ? 'opacity-100' : 'opacity-30')}>
              <p className="mt-2 text-[10.5px] text-muted">{t.pay}</p>
              <p className="text-[40px] font-light leading-none tracking-[-0.07em]">
                <span className="mr-2 text-[0.5em] tracking-[-0.04em] font-medium text-muted">RWF</span>
                <CountUp value={phase >= 3 ? 30000 : 0} duration={1.1} />
              </p>
              <div className="mt-3 divide-y divide-line rounded-xl border border-line text-[11.5px]">
                {t.rows.map(([k, v]) => (
                  <div key={k} className="flex justify-between px-3 py-2">
                    <span className="text-muted">{k}</span>
                    <span className="text-right">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <motion.div
              animate={phase === 4 ? { scale: [1, 0.97, 1] } : {}}
              transition={{ duration: 0.35 }}
              className={cn(
                'mt-4 grid h-12 place-items-center rounded-full text-[13px] font-medium transition-colors duration-500',
                phase >= 3 ? 'bg-accent text-white' : 'bg-surface-3 text-muted',
              )}
            >
              {phase >= 4 ? `${t.requested} ✓` : `${t.request} · RWF 30,000`}
            </motion.div>
          </div>

          {/* live status */}
          <div className="hidden flex-col border-l border-line bg-surface-2/50 p-5 md:flex">
            <p className="text-[11.5px] text-muted">{t.status}</p>
            <ol className="relative mt-3 flex flex-col gap-4">
              <span className="absolute bottom-3 left-[11px] top-3 w-px bg-line" aria-hidden />
              {t.steps.map(([title, sub], i) => (
                <li key={title} className="relative flex items-start gap-3">
                  <span
                    className={cn(
                      'relative z-10 grid size-[23px] shrink-0 place-items-center rounded-full border transition-all duration-500',
                      stepDone(i) ? 'border-accent bg-accent text-white' : 'border-line-strong bg-surface text-transparent',
                    )}
                  >
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-[12.5px] font-medium transition-colors', stepDone(i) ? 'text-fg' : 'text-muted')}>
                      {title}
                    </p>
                    <p className="text-[10.5px] text-faint">{sub}</p>
                  </div>
                  <span className="text-[9.5px] text-faint">{stepDone(i) ? TIMES[i] : ''}</span>
                </li>
              ))}
            </ol>

            <AnimatePresence>
              {phase >= 8 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-5 rounded-xl border border-line bg-surface p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="mono-label text-[9.5px]">{t.receipt}</span>
                    <span className="text-[9.5px] text-accent">7K2M4Q</span>
                  </div>
                  <p className="mt-1.5 text-[17px] font-bold tracking-tight">RWF 30,000</p>
                  <p className="text-[10.5px] text-muted">{t.receiptItem}</p>
                  <p className="mt-2 rounded-full bg-surface-3 px-2.5 py-1 text-[10px] text-muted">
                    {t.receiptNote}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-auto pt-5">
              <p className="text-[10.5px] text-faint">{t.recent}</p>
              {t.recents.map(([a, b]) => (
                <div key={a} className="mt-2 flex justify-between gap-2 text-[11px]">
                  <span className="truncate">{a}</span>
                  <span className="shrink-0 text-muted">{b}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
