'use client';

import { motion, useReducedMotion } from 'motion/react';
import { BlurText } from '@/components/motion';
import { useCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { BookingScreen, ChatScreen, ExploreScreen, PhoneFrame } from './phone-preview';

const PHONES = [
  { Screen: BookingScreen, scheme: 'light', tilt: -6 },
  { Screen: ExploreScreen, scheme: 'dark', tilt: 0 },
  { Screen: ChatScreen, scheme: 'dark', tilt: 6 },
] as const;

/** The mobile app on its own: three phones on a clean, inverted frame. */
export function AppShowcase() {
  const t = useCopy().app;
  const reduce = useReducedMotion();
  return (
    <section id="app" className="panel flip relative isolate scroll-mt-3 pb-14 pt-20 sm:pb-20 sm:pt-28">
      <div
        className="animate-glow pointer-events-none absolute left-1/2 top-[38%] -z-10 size-[min(1100px,150%)] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)]"
        aria-hidden
      />
      <div className="mx-auto flex max-w-[760px] flex-col items-center px-6 text-center">
        <BlurText
          className="display text-[clamp(36px,4.6vw,70px)]"
          parts={[{ text: t.title1 }, { br: true }, { text: t.title2, className: 'text-faint' }]}
        />
      </div>

      <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[calc(50%-126px)] py-8 md:snap-none md:justify-center md:gap-8 md:overflow-visible md:px-4 lg:mt-16 lg:gap-16">
        {PHONES.map(({ Screen, scheme, tilt }, i) => (
          <motion.figure
            key={i}
            initial={reduce ? false : { opacity: 0, y: 120 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 1.1, delay: i === 1 ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={cn('flex shrink-0 snap-center flex-col items-center', i === 1 ? 'order-first md:order-none md:-translate-y-6' : 'md:mt-12')}
          >
            <div
              className="transition-transform duration-700 ease-out [zoom:0.84] md:rotate-[var(--tilt)] md:[zoom:0.72] md:hover:rotate-0 lg:[zoom:0.96]"
              style={{ '--tilt': `${tilt}deg` } as React.CSSProperties}
              aria-hidden
            >
              <PhoneFrame scheme={scheme}>
                <Screen />
              </PhoneFrame>
            </div>
            <figcaption className="mt-8 text-center">
              <p className="text-[24px] font-light leading-none tracking-[-0.06em]">{t.phones[i][0]}</p>
              <p className="mt-2 max-w-[240px] text-balance text-[15px] text-muted">{t.phones[i][1]}</p>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}
