'use client';

import {
  ArrowLeft,
  ArrowUp,
  Bell,
  Camera,
  Car,
  CalendarCheck,
  Check,
  Compass,
  Heart,
  Laptop,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Shirt,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { ItemTile } from '@/components/item-art';
import { useCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------- the device */

/** A phone drawn at a fixed 300 × 636 so its screen never reflows; scale it from outside. */
export function PhoneFrame({
  children,
  className,
  scheme = 'dark',
}: {
  children: React.ReactNode;
  className?: string;
  scheme?: 'dark' | 'light';
}) {
  return (
    <div
      className={cn(
        'relative h-[636px] w-[300px] shrink-0 rounded-[56px] bg-gradient-to-br from-[#4a4a4a] via-[#1a1a1a] to-[#3a3a3a] p-[2.5px] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.75)]',
        className,
      )}
    >
      <span className="absolute -left-[2.5px] top-[126px] h-7 w-[3px] rounded-full bg-[#333]" />
      <span className="absolute -left-[2.5px] top-[176px] h-12 w-[3px] rounded-full bg-[#333]" />
      <span className="absolute -left-[2.5px] top-[234px] h-12 w-[3px] rounded-full bg-[#333]" />
      <span className="absolute -right-[2.5px] top-[190px] h-16 w-[3px] rounded-full bg-[#333]" />
      <div className="size-full rounded-[53.5px] bg-black p-[8px]">
        <div className={cn('relative size-full overflow-hidden rounded-[45px] text-left', scheme === 'dark' ? 'ui-dark' : 'ui-light')}>
          <div className="absolute inset-x-0 top-0 z-30 flex h-11 items-center justify-between px-7 pt-1 text-[12.5px] font-bold">
            <span>9:41</span>
            <span className="flex items-center gap-1" aria-hidden>
              <span className="flex items-end gap-[2px]">
                {[4, 6, 8, 10].map((h) => (
                  <span key={h} className="w-[2.5px] rounded-full bg-fg" style={{ height: h }} />
                ))}
              </span>
              <span className="ml-0.5 flex h-[11px] w-[21px] items-center rounded-[4px] border border-fg/50 p-[1.5px]">
                <span className="h-full w-3/4 rounded-[2px] bg-fg" />
              </span>
            </span>
          </div>
          <span className="absolute left-1/2 top-[10px] z-40 h-[25px] w-[88px] -translate-x-1/2 rounded-full bg-black" />
          {children}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- screens */

const STEP_TIMES = ['16:02', '16:40', '16:41', '08:00'];
const CAT_ICONS = [Camera, Car, Laptop, Shirt];

/** Explore, as it looks in the mobile app. */
export function ExploreScreen() {
  const t = useCopy().app;
  return (
    <div className="absolute inset-0 bg-bg">
      <div className="pointer-events-none absolute -right-24 -top-28 size-[320px] rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)]" />
      <div className="relative flex h-full flex-col px-4 pt-[54px]">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] text-muted">{t.greeting}</p>
            <p className="mt-1 text-[23px] font-light leading-[0.92] tracking-[-0.07em]">
              <span className="text-muted">{t.head1}</span>
              <br />
              {t.head2}
            </p>
          </div>
          <span className="relative grid size-9 place-items-center rounded-full bg-surface-2">
            <Bell className="size-4" />
            <span className="absolute right-2 top-2 size-2 rounded-full bg-accent" />
          </span>
        </div>

        <div className="mt-4 flex h-11 items-center gap-2 rounded-full bg-surface-2 pl-4 pr-1.5">
          <Search className="size-4 text-muted" />
          <span className="text-[12.5px] text-faint">{t.search}</span>
          <span className="ml-auto grid size-8 place-items-center rounded-full bg-fg text-bg">
            <SlidersHorizontal className="size-3.5" />
          </span>
        </div>

        <div className="mt-3.5 flex gap-1.5 overflow-hidden">
          {CAT_ICONS.map((Icon, i) => (
            <span
              key={i}
              className={cn(
                'inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[11.5px] font-medium',
                i === 0 ? 'bg-accent text-white' : 'bg-surface-2 text-fg-2',
              )}
            >
              <Icon className="size-3.5" /> {t.cats[i]}
            </span>
          ))}
        </div>

        <div className="relative mt-3.5 h-[236px] shrink-0 overflow-hidden rounded-[28px]">
          <ItemTile kind="camera" className="size-full pb-9" art="size-[54%]" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[10.5px] font-medium text-white backdrop-blur">
            {t.item}
          </span>
          <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white text-accent">
            <Heart className="size-4 fill-current" />
          </span>
          <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between text-white">
            <div>
              <p className="text-[19px] font-bold leading-none tracking-[-0.055em]">RWF 15,000</p>
              <p className="mt-1.5 flex items-center gap-1 text-[10.5px] text-white/75">
                <MapPin className="size-3" /> {t.itemMeta}
              </p>
            </div>
            <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-black">{t.book}</span>
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          {(['car', 'dress'] as const).map((f) => (
            <div key={f} className="h-[130px] overflow-hidden rounded-[24px]">
              <ItemTile kind={f} className="size-full pb-5" art="size-[58%]" />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute inset-x-4 bottom-4 flex h-[58px] items-center justify-between rounded-full border border-white/10 bg-black/60 px-2 backdrop-blur-xl">
        {[Compass, CalendarCheck, MessageCircle, Heart, User].map((Icon, i) => (
          <span key={i} className={cn('grid size-[42px] place-items-center rounded-full', i === 0 ? 'bg-accent text-white' : 'text-white/60')}>
            <Icon className="size-[18px]" />
          </span>
        ))}
      </div>
    </div>
  );
}

/** A confirmed booking with its live timeline. */
export function BookingScreen() {
  const t = useCopy().app;
  return (
    <div className="absolute inset-0 flex flex-col bg-bg px-4 pt-[54px]">
      <div className="flex items-center justify-between">
        <span className="grid size-9 place-items-center rounded-full bg-surface">
          <ArrowLeft className="size-4" />
        </span>
        <span className="text-[12.5px] font-bold">{t.yourRental}</span>
        <span className="grid size-9 place-items-center rounded-full bg-surface">
          <Phone className="size-4" />
        </span>
      </div>
      <div className="mt-4 h-[150px] overflow-hidden rounded-[28px]">
        <ItemTile kind="camera" className="size-full" art="size-[66%]" />
      </div>
      <p className="mt-4 text-[24px] font-light leading-[0.9] tracking-[-0.07em]">
        {t.ready1}
        <br />
        {t.ready2}
      </p>
      <div className="mt-4 rounded-[26px] bg-surface p-4">
        {t.steps.map((label, i) => (
          <div key={label} className="flex items-center gap-3 py-[7px]">
            <span className={cn('grid size-6 place-items-center rounded-full', i < 3 ? 'bg-fg text-bg' : 'bg-accent text-white')}>
              <Check className="size-3" strokeWidth={3} />
            </span>
            <span className="text-[12.5px] font-medium">{label}</span>
            <span className="ml-auto text-[10.5px] text-faint">{STEP_TIMES[i]}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-end justify-between rounded-[26px] bg-fg p-4 text-bg">
        <div>
          <p className="text-[10.5px] opacity-60">{t.paid}</p>
          <p className="mt-1 text-[22px] font-light leading-none tracking-[-0.07em]">RWF 30,000</p>
        </div>
        <span className="grid size-9 place-items-center rounded-full bg-accent text-white">
          <Check className="size-4" strokeWidth={3} />
        </span>
      </div>
    </div>
  );
}

/** A chat with the owner, as it looks in the mobile app. */
export function ChatScreen() {
  const t = useCopy().app;
  return (
    <div className="absolute inset-0 flex flex-col bg-bg px-4 pt-[54px]">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-full bg-surface-2">
          <ArrowLeft className="size-4" />
        </span>
        <span className="grid size-9 place-items-center rounded-full bg-fg text-[11px] font-bold text-bg">KI</span>
        <div className="leading-tight">
          <p className="text-[13px] font-bold">Kevin I.</p>
          <p className="text-[10.5px] text-muted">{t.role}</p>
        </div>
        <span className="ml-auto grid size-9 place-items-center rounded-full bg-surface-2">
          <Phone className="size-4" />
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3 rounded-[24px] bg-surface-2 p-2.5">
        <ItemTile kind="camera" className="size-14 rounded-[18px]" />
        <div>
          <p className="text-[13px] font-bold">{t.item}</p>
          <p className="mt-0.5 text-[11px] text-muted">{t.dates}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2 text-[12.5px] leading-snug">
        {t.chat.map((text, i) => (
          <p
            key={text}
            className={cn(
              'max-w-[80%] rounded-[20px] px-3.5 py-2.5',
              i % 2 === 0 ? 'ml-auto rounded-br-lg bg-accent text-white' : 'rounded-bl-lg bg-surface-2 text-fg',
            )}
          >
            {text}
          </p>
        ))}
        <ItemTile kind="camera" className="h-[104px] w-[80%] rounded-[20px] rounded-bl-lg" />
      </div>

      <div className="absolute inset-x-4 bottom-4 flex h-[52px] items-center rounded-full bg-surface-2 pl-5 pr-1.5 text-[12.5px] text-faint">
        {t.write}
        <span className="ml-auto grid size-10 place-items-center rounded-full bg-accent text-white">
          <ArrowUp className="size-4" />
        </span>
      </div>
    </div>
  );
}
