'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowRight, MapPin } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { CategoryArt } from '@/components/category-art';
import { BlurText, CountUp, Reveal } from '@/components/motion';
import { LinkButton } from '@/components/ui/button';
import { api } from '@/lib/api';
import { mediaUrl, rwf } from '@/lib/format';
import { useCopy } from '@/lib/i18n';
import type { Equipment, Paginated } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Section } from './section';

const COMMISSION = 0.1;

const RATES = {
  hour: { price: 2000, max: 20_000, step: 500, times: 20, maxTimes: 120 },
  day: { price: 10_000, max: 100_000, step: 1000, times: 8, maxTimes: 25 },
  week: { price: 50_000, max: 500_000, step: 5000, times: 2, maxTimes: 4 },
  month: { price: 150_000, max: 2_000_000, step: 10_000, times: 1, maxTimes: 1 },
};
type Period = keyof typeof RATES;

function Calculator() {
  const copy = useCopy();
  const t = copy.earn;
  const [period, setPeriod] = useState<Period>('day');
  const [price, setPrice] = useState(RATES.day.price);
  const [times, setTimes] = useState(RATES.day.times);
  const rate = RATES[period];
  const gross = price * times;

  const choose = (p: Period) => {
    setPeriod(p);
    setPrice(RATES[p].price);
    setTimes(RATES[p].times);
  };

  return (
    <div className="grid gap-3 md:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col gap-9 rounded-4xl bg-surface-2 p-7 sm:p-9">
        <div>
          <p className="text-[14px] font-medium">{t.charge}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(Object.keys(RATES) as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => choose(p)}
                aria-pressed={p === period}
                className={cn(
                  'h-11 rounded-full px-5 text-[15px] font-medium tracking-[-0.03em] transition-colors',
                  p === period ? 'bg-fg text-bg' : 'bg-surface text-fg-2 hover:bg-surface-3',
                )}
              >
                / {copy.periods[p]}
              </button>
            ))}
          </div>
        </div>
        {[
          { label: `${t.price} ${copy.periods[period]}`, shown: rwf(price), value: price, set: setPrice, min: rate.step, max: rate.max, step: rate.step },
          { label: t.rentals, shown: `${times}×`, value: times, set: setTimes, min: 1, max: rate.maxTimes, step: 1 },
        ]
          .filter((s) => s.max > s.min)
          .map((s) => (
            <label key={s.label} className="block">
              <span className="flex items-center justify-between text-[14px]">
                <span className="font-medium">{s.label}</span>
                <span className="text-muted">{s.shown}</span>
              </span>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.value}
                onChange={(e) => s.set(Number(e.target.value))}
                className="mt-3 w-full accent-[var(--accent)]"
              />
            </label>
          ))}
        <p className="mt-auto text-[13px] text-faint">{t.note}</p>
      </div>
      <div className="flip flex flex-col justify-between gap-8 rounded-4xl p-7 sm:p-9">
        <div>
          <p className="mono-label tracking-[-0.01em]">{t.youEarn}</p>
          <p className="mt-3 text-[clamp(42px,5.0vw,69px)] font-light leading-none tracking-[-0.07em]">
            <span className="mr-2.5 text-[0.4em] tracking-[-0.04em] font-medium text-muted">RWF</span>
            <CountUp value={gross * (1 - COMMISSION)} duration={0.5} />
          </p>
          <p className="mt-2 text-[14px] text-muted">{t.after}</p>
        </div>
        <div className="space-y-1.5 text-[13px]">
          <div className="flex justify-between">
            <span className="text-muted">{t.gross}</span>
            <span className="tabular">{rwf(gross)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">{t.commission}</span>
            <span className="tabular">− {rwf(gross * COMMISSION)}</span>
          </div>
        </div>
        <LinkButton href="/sign-in?new=1&intent=owner" size="lg" className="w-full">
          {t.start} <ArrowRight className="size-4" />
        </LinkButton>
      </div>
    </div>
  );
}

function LiveWall() {
  const copy = useCopy();
  const t = copy.earn;
  const { data, isLoading } = useQuery({
    queryKey: ['public', 'popular'],
    queryFn: () => api<Paginated<Equipment>>('/equipment/popular', { query: { limit: 3 } }),
    staleTime: 60_000,
  });
  const items = data?.data ?? [];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => {
        const item = items[i];
        if (!item) {
          return (
            <div key={i} className="flex min-h-[220px] flex-col justify-between rounded-4xl bg-surface-2 p-6">
              <div className="space-y-2.5">
                <div className={cn('h-2.5 w-3/4 rounded-full bg-surface-3', isLoading && 'skeleton')} />
                <div className={cn('h-2.5 w-1/2 rounded-full bg-surface-3', isLoading && 'skeleton')} />
                <div className={cn('h-2.5 w-2/3 rounded-full bg-surface-3', isLoading && 'skeleton')} />
              </div>
              <p className="text-[13px] text-faint">{i === 1 ? t.first : t.empty}</p>
            </div>
          );
        }
        const img = mediaUrl(item.images?.[0]);
        return (
          <Link key={item.id} href={`/app/equipment/${item.id}`} className="group flex flex-col gap-4 rounded-4xl bg-surface-2 p-3 pb-6 transition-colors hover:bg-surface-3">
            <div className="aspect-[4/3] overflow-hidden rounded-[32px]">
              {img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
              ) : (
                <CategoryArt code={item.category} className="size-full transition-transform duration-500 group-hover:scale-105" />
              )}
            </div>
            <div className="px-3">
              <p className="truncate text-[18px] font-light tracking-[-0.07em]">{item.title}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[12.5px] text-muted">
                <MapPin className="size-3" /> {item.location}
              </p>
              <p className="mt-2 text-[14px]">
                <span className="font-bold">{rwf(item.pricePerDay)}</span>
                <span className="text-muted"> / {copy.periods.day}</span>
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export function Owners() {
  const t = useCopy().earn;
  return (
    <Section id="owners">
      <p className="eyebrow">{t.eyebrow}</p>
      <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <BlurText
          className="max-w-[800px] display text-[clamp(34px,4.2vw,64px)]"
          parts={[{ text: t.title1 }, { text: t.title2, className: 'text-faint' }]}
        />
        <p className="max-w-[340px] text-[14.5px] leading-relaxed text-muted">
          {t.body}
        </p>
      </div>
      <Reveal className="mt-12">
        <Calculator />
      </Reveal>
      <Reveal className="mt-16">
        <div className="mb-5 flex items-center justify-between">
          <p className="text-[15px] font-medium">
            {t.live} <span className="text-muted">{t.liveNow}</span>
          </p>
          <Link href="/app" className="inline-flex items-center gap-1 text-[13.5px] font-medium text-accent hover:underline">
            {t.browse} <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <LiveWall />
      </Reveal>
    </Section>
  );
}
