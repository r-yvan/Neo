'use client';

import { BadgeCheck, CircleCheck, MessageSquareText, ShieldCheck, Star } from 'lucide-react';
import { BlurText, Reveal } from '@/components/motion';
import { useCopy } from '@/lib/i18n';
import { Section } from './section';

function Head({ icon: Icon, title }: { icon: typeof BadgeCheck; title: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon className="size-4 text-accent" />
      <span className="text-[20px] font-light leading-none tracking-[-0.07em] text-fg">{title}</span>
    </div>
  );
}

export function Features() {
  const t = useCopy().how;
  return (
    <Section id="how" flip>
      <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-16">
        <BlurText
          className="display text-[clamp(34px,4.2vw,64px)]"
          parts={[{ text: t.title1 }, { br: true }, { text: t.title2, className: 'text-faint' }]}
        />
        <Reveal delay={0.1}>
          <p className="text-[clamp(18px,1.8vw,22px)] leading-[1.25] tracking-[-0.022em] text-fg-2">
            {t.body}
          </p>
        </Reveal>
      </div>

      <Reveal className="mt-16">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="flex flex-col gap-8 rounded-4xl bg-surface p-7 sm:p-8">
            <Head icon={BadgeCheck} title={t.cards[0]} />
            <div className="rounded-3xl bg-surface-2">
              <div className="border-b border-line px-4 py-3">
                <p className="text-[11px] text-muted">{t.listing}</p>
                <p className="text-[15px] font-bold tracking-tight">{t.item}</p>
              </div>
              <div className="flex items-center gap-3 px-4 py-3">
                <span className="grid size-9 place-items-center rounded-full bg-fg text-[12px] font-bold text-bg">KI</span>
                <div>
                  <p className="text-[14px] font-medium">{t.owner}</p>
                  <p className="flex items-center gap-1 text-[12px] text-success">
                    <BadgeCheck className="size-3.5" /> {t.verified}
                    <span className="ml-1 inline-flex items-center gap-0.5 text-muted">
                      <Star className="size-3 fill-star text-star" /> 4.9 (48)
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-8 rounded-4xl bg-surface p-7 sm:p-8">
            <Head icon={ShieldCheck} title={t.cards[1]} />
            <ol className="flex flex-col">
              {t.steps.map(([title, sub], i) => (
                <li key={title} className="flex items-start gap-3 border-b border-line py-3 last:border-0">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-[11px] font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-[14px] font-medium">{title}</p>
                    <p className="text-[12px] text-faint">{sub}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col gap-8 rounded-4xl bg-surface p-7 sm:p-8">
            <Head icon={MessageSquareText} title={t.cards[2]} />
            <div className="mx-auto w-full max-w-[250px] rounded-[38px] border-[7px] border-surface-3 bg-surface p-4">
              <p className="text-center text-[10px] text-faint">{t.messages}</p>
              <div className="mt-2 rounded-2xl bg-surface-3 px-3 py-2.5 text-[12px] leading-snug text-fg-2">
                <span className="font-medium text-fg">RentIt:</span> {t.message}
              </div>
              <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-success">
                <CircleCheck className="size-3.5" /> {t.delivered}
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
