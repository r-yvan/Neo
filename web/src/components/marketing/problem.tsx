'use client';

import { ItemArt } from '@/components/item-art';
import { BlurText, Reveal } from '@/components/motion';
import { useCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Section } from './section';

export function Problem() {
  const t = useCopy().idea;
  return (
    <Section id="idea">
      <p className="eyebrow">{t.eyebrow}</p>
      <BlurText
        className="mt-5 max-w-[1080px] display text-[clamp(34px,4.2vw,64px)]"
        parts={[{ text: t.muted, className: 'text-faint' }, { text: t.strong }]}
      />
      <Reveal className="mt-14">
        <div className="grid gap-3 md:grid-cols-3">
          {t.columns.map(([label, body, foot], i) => (
            <div
              key={i}
              className={cn(
                'relative flex min-h-[400px] flex-col overflow-hidden rounded-4xl p-8',
                i === 0 && 'bg-surface-2',
                i === 1 && 'bg-accent text-white',
                i === 2 && 'flip',
              )}
            >
              <p className={cn('text-[15px] font-bold tracking-[-0.03em]', i === 1 ? 'text-white/80' : 'text-muted')}>{label}</p>
              <p className="mt-6 text-[25px] font-light leading-[1.02] tracking-[-0.06em]">{body}</p>
              {foot && <p className="mt-3 max-w-[300px] text-[15px] leading-snug text-muted">{foot}</p>}
              <ItemArt kind={ART[i]} className="mt-auto ml-auto size-36 translate-y-2 pt-6" />
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}

const ART = ['camera', 'box', 'laptop'] as const;
