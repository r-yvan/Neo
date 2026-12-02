'use client';

import { Heart, MapPin, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { CategoryArt } from '@/components/category-art';
import { Avatar, Rating } from '@/components/ui/display';
import { category } from '@/lib/categories';
import { mediaUrl, rwf } from '@/lib/format';
import type { CategoryCode, Equipment } from '@/lib/types';
import { cn } from '@/lib/utils';

export function EquipmentImage({
  src,
  code,
  className,
  alt = '',
}: {
  src?: string | null;
  code: CategoryCode;
  className?: string;
  alt?: string;
}) {
  const url = mediaUrl(src);
  if (!url) return <CategoryArt code={code} className={className} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} className={cn('object-cover', className)} loading="lazy" />;
}

export function isBoostActive(e: Pick<Equipment, 'isBoosted' | 'boostedUntil'>) {
  return e.isBoosted && (!e.boostedUntil || new Date(e.boostedUntil) > new Date());
}

export function EquipmentCard({
  item,
  saved,
  onToggleSave,
  href,
  footer,
}: {
  item: Equipment;
  saved?: boolean;
  onToggleSave?: () => void;
  href?: string;
  footer?: React.ReactNode;
}) {
  const meta = category(item.category);
  return (
    <div className="group relative">
      <Link href={href ?? `/app/equipment/${item.id}`} className="block rounded-4xl">
        <div className="relative aspect-[4/3] overflow-hidden rounded-4xl bg-surface-3">
          <EquipmentImage
            src={item.images?.[0]}
            code={item.category}
            alt={item.title}
            className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute left-3 top-3 flex gap-1.5">
            {isBoostActive(item) && (
              <span className="inline-flex h-6 items-center gap-1 rounded-full bg-accent px-2 text-[11px] font-medium text-white shadow-sm">
                <Sparkles className="size-3" /> Featured
              </span>
            )}
            {!item.isAvailable && (
              <span className="inline-flex h-6 items-center rounded-full bg-black/70 px-2 text-[11px] font-medium text-white backdrop-blur">
                Paused
              </span>
            )}
          </div>
        </div>
        <div className="mt-3 flex items-start justify-between gap-3 px-0.5">
          <div className="min-w-0">
            <p className="truncate text-[18px] font-bold tracking-[-0.045em] text-fg">{item.title}</p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-[13px] text-muted">
              <MapPin className="size-3 shrink-0" />
              <span className="truncate">{item.location}</span>
            </p>
          </div>
          <Rating value={item.averageRating} count={item.totalReviews} className="shrink-0 pt-0.5" />
        </div>
        <div className="mt-2 flex items-center justify-between px-0.5">
          <p className="text-[14px] text-fg">
            <span className="font-bold">{rwf(item.pricePerDay)}</span>
            <span className="text-muted"> / day</span>
          </p>
          {item.owner ? (
            <span className="flex min-w-0 items-center gap-1.5 text-[12px] text-muted">
              <Avatar name={item.owner.fullName} src={item.owner.profileImage} size={20} tone="soft" />
              <span className="max-w-[110px] truncate">{item.owner.fullName}</span>
            </span>
          ) : (
            <span className="text-[12px] text-muted">{meta.label}</span>
          )}
        </div>
      </Link>
      {footer}
      {onToggleSave && (
        <button
          onClick={onToggleSave}
          aria-label={saved ? 'Remove from saved' : 'Save'}
          aria-pressed={saved}
          className={cn(
            'absolute right-3 top-3 grid size-9 place-items-center rounded-full border backdrop-blur-md transition-all active:scale-90',
            saved
              ? 'border-accent/30 bg-white text-accent shadow-sm dark:bg-black/70'
              : 'border-white/40 bg-white/70 text-fg-2 hover:text-accent dark:border-white/10 dark:bg-black/50',
          )}
        >
          <Heart className={cn('size-4', saved && 'fill-current')} />
        </button>
      )}
    </div>
  );
}

export function EquipmentCardSkeleton() {
  return (
    <div>
      <div className="skeleton aspect-[4/3] rounded-4xl" />
      <div className="skeleton mt-3 h-4 w-3/4 rounded-full" />
      <div className="skeleton mt-2 h-3 w-1/2 rounded-full" />
      <div className="skeleton mt-3 h-3.5 w-1/3 rounded-full" />
    </div>
  );
}
