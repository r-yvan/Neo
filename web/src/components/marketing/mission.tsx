'use client';

import { ItemArt } from '@/components/item-art';
import { BlurText, Reveal } from '@/components/motion';
import { useCopy } from '@/lib/i18n';
import { Section } from './section';

const ART = ['laptop', 'camera', 'bike', 'suit'] as const;

export function Mission() {
  const t = useCopy().mission;
  return (
    <Section id="mission" flip>
      <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <BlurText
          className="display text-[clamp(34px,4.2vw,64px)]"
          parts={[{ text: t.title1 }, { br: true }, { text: t.title2, className: 'text-faint' }]}
        />
        <Reveal delay={0.1}>
          <p className="text-[clamp(17px,1.5vw,20px)] leading-[1.35] tracking-[-0.03em] text-muted">{t.body}</p>
        </Reveal>
      </div>
      <Reveal className="mt-16">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {t.cards.map(([item, rest], i) => (
            <div key={i} className="group flex min-h-[320px] flex-col rounded-4xl bg-surface p-7">
              <ItemArt kind={ART[i]} className="size-32 transition-transform duration-500 group-hover:-translate-y-1 group-hover:-rotate-3" />
              <p className="mt-auto pt-8 text-[21px] font-light leading-[1.08] tracking-[-0.055em]">
                {item} <span className="text-muted">{rest}</span>
              </p>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
