'use client';

import { ItemArt } from '@/components/item-art';
import { BlurText, Reveal } from '@/components/motion';
import { useCopy } from '@/lib/i18n';
import { Section } from './section';

const ART = ['car', 'laptop', 'dress', 'drill', 'tent', 'ball', 'house', 'box'] as const;

export function Categories() {
  const t = useCopy().categories;
  return (
    <Section id="categories">
      <p className="eyebrow">{t.eyebrow}</p>
      <BlurText
        className="mt-5 display text-[clamp(34px,4.2vw,64px)]"
        parts={[{ text: t.title1 }, { text: t.title2, className: 'text-faint' }]}
      />
      <Reveal className="mt-14">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {t.items.map(([name, examples], i) => (
            <li key={i} className="group flex flex-col rounded-4xl bg-surface-2 p-5 transition-colors hover:bg-surface-3 sm:p-7">
              <ItemArt kind={ART[i]} className="mx-auto my-4 size-28 transition-transform duration-500 group-hover:-translate-y-1.5 sm:size-36" />
              <p className="mt-6 text-[clamp(19px,1.8vw,24px)] font-light leading-none tracking-[-0.06em]">{name}</p>
              <p className="mt-2 text-[14px] leading-snug text-muted">{examples}</p>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
