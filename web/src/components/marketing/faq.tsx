'use client';

import { Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { AppIcon } from '@/components/brand';
import { BlurText, Reveal } from '@/components/motion';
import { useCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Section } from './section';

function Ticket() {
  const t = useCopy().faq.ticket;
  return (
    <div className="relative mx-auto mt-10 w-full max-w-[400px] [perspective:1200px] lg:mx-0">
      <div className="relative rotate-[-4deg] rounded-[34px] border border-line bg-gradient-to-br from-surface to-surface-2 p-6 opacity-80 shadow-pop [transform:rotateX(14deg)_rotateY(-10deg)] [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
        <div className="flex items-center justify-between">
          <AppIcon className="size-8" />
          <span className="text-[11px] text-faint">7K2M4Q</span>
        </div>
        <p className="mt-8 text-[11px] tracking-[-0.01em] text-muted">{t.label}</p>
        <p className="mt-1 text-[20px] font-light tracking-[-0.07em]">{t.item}</p>
        <div className="my-5 border-t border-dashed border-line-strong" />
        <div className="grid grid-cols-3 gap-3 text-[12px]">
          {t.rows.map(([k, v]) => (
            <div key={k}>
              <p className="text-faint">{k}</p>
              <p className="mt-0.5 font-medium">{v}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex gap-[3px]" aria-hidden>
          {Array.from({ length: 38 }, (_, i) => (
            <span key={i} className="h-8 rounded-full bg-fg/70" style={{ width: (i * 7) % 3 === 0 ? 3 : 1.5 }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Faq() {
  const t = useCopy().faq;
  const [open, setOpen] = useState(0);
  return (
    <Section id="faq">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <BlurText
            className="mt-5 display text-[clamp(34px,4.2vw,64px)]"
            parts={[{ text: t.title1 }, { text: t.title2, className: 'text-faint' }]}
          />
          <Reveal>
            <Ticket />
          </Reveal>
        </div>
        <Reveal>
          <ul className="flex flex-col gap-2.5">
            {t.items.map(([q, a], i) => {
              const isOpen = open === i;
              return (
                <li key={i} className={cn('rounded-3xl px-6 transition-colors', isOpen ? 'flip' : 'bg-surface-2 hover:bg-surface-3')}>
                  <button
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left"
                  >
                    <span className="text-[19px] font-light leading-[1.05] tracking-[-0.07em] text-fg">{q}</span>
                    <span
                      className={cn(
                        'grid size-9 shrink-0 place-items-center rounded-full border transition-colors',
                        isOpen ? 'border-accent bg-accent text-white' : 'border-line text-muted',
                      )}
                    >
                      <Plus className={cn('size-4 transition-transform duration-300', isOpen && 'rotate-45')} />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[560px] pb-6 text-[15.5px] leading-relaxed text-muted">{a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
