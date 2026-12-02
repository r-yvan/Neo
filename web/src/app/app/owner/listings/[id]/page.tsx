'use client';

import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CalendarX, Eye, Pause, Play, Rocket, Trash } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Calendar } from '@/components/app/calendar';
import { isBoostActive } from '@/components/app/equipment-card';
import { ListingForm } from '@/components/app/listing-form';
import { Button, LinkButton } from '@/components/ui/button';
import { Badge, EmptyState, Skeleton } from '@/components/ui/display';
import { Card, Segmented } from '@/components/ui/layout';
import { ConfirmModal, Modal } from '@/components/ui/overlay';
import { api } from '@/lib/api';
import { fmtDate, parseDay, toISODate } from '@/lib/format';
import { useAction, useApiQuery, useConfig } from '@/lib/queries';
import type { AvailabilityDay, Equipment, Paginated } from '@/lib/types';
import { cn } from '@/lib/utils';

function AvailabilityEditor({ id }: { id: string }) {
  const qc = useQueryClient();
  const days = useApiQuery<AvailabilityDay[]>(['owner-listing', id, 'availability'], `/equipment/${id}/availability`);
  const saved = useMemo(
    () => new Set((days.data ?? []).filter((d) => !d.isAvailable).map((d) => toISODate(parseDay(d.date)))),
    [days.data],
  );
  const [blocked, setBlocked] = useState<Set<string>>(new Set());
  useEffect(() => setBlocked(new Set(saved)), [saved]);

  const toBlock = [...blocked].filter((d) => !saved.has(d));
  const toOpen = [...saved].filter((d) => !blocked.has(d));
  const dirty = toBlock.length + toOpen.length > 0;

  const save = useAction(
    async () => {
      if (toBlock.length) await api(`/equipment/${id}/availability`, { body: { dates: toBlock, isAvailable: false } });
      if (toOpen.length) await api(`/equipment/${id}/availability`, { body: { dates: toOpen, isAvailable: true } });
    },
    {
      success: 'Availability updated',
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ['owner-listing', id, 'availability'] });
        qc.invalidateQueries({ queryKey: ['equipment', id] });
      },
    },
  );

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[15px] font-bold">
            <CalendarX className="size-4 text-accent" /> Blocked dates
          </h2>
          <p className="mt-0.5 text-[13px] text-muted">Tap the days you can’t rent this out. Renters won’t be able to pick them.</p>
        </div>
        <Button size="sm" disabled={!dirty} loading={save.isPending} onClick={() => save.mutate()}>
          Save dates{dirty ? ` (${toBlock.length + toOpen.length})` : ''}
        </Button>
      </div>
      {days.isLoading ? (
        <Skeleton className="mt-5 h-72" />
      ) : (
        <div className="mt-5">
          <Calendar mode="multi" value={blocked} onChange={setBlocked} months={2} />
        </div>
      )}
    </Card>
  );
}

export default function ManageListingPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const config = useConfig();
  const [tab, setTab] = useState<'details' | 'availability'>('details');
  const [boostOpen, setBoostOpen] = useState(false);
  const [boostDays, setBoostDays] = useState(7);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // The owner's own list includes paused and in-review items the public endpoint hides.
  const mine = useApiQuery<Paginated<Equipment>>(['equipment', 'my'], '/equipment/my', { limit: 60 });
  const item = mine.data?.data.find((e) => e.id === id);

  const invalidate = [['equipment']];
  const toggle = useAction(() => api(`/equipment/${id}`, { method: 'PATCH', body: { isAvailable: !item?.isAvailable } }), {
    success: () => (item?.isAvailable ? 'Listing paused' : 'Listing is live again'),
    invalidate,
  });
  const boost = useAction(() => api(`/equipment/${id}/boost`, { body: { days: boostDays } }), {
    success: 'Featured! Your listing now shows first in Explore.',
    invalidate: [...invalidate, ['payments']],
    onSuccess: () => setBoostOpen(false),
  });
  const cancelBoost = useAction(() => api(`/equipment/${id}/boost`, { method: 'DELETE' }), { success: 'Boost ended', invalidate });
  const remove = useAction(() => api(`/equipment/${id}`, { method: 'DELETE' }), {
    success: 'Listing deleted',
    invalidate,
    onSuccess: () => router.replace('/app/owner/listings'),
  });

  if (mine.isLoading) return <Skeleton className="h-96 rounded-3xl" />;
  if (!item) {
    return <EmptyState title="Listing not found" body="It may have been deleted." action={<LinkButton href="/app/owner/listings">Back to listings</LinkButton>} />;
  }

  const boosted = isBoostActive(item);
  const tiers = config.data?.boostPricingTiers ?? [
    { durationDays: 1, label: '1 day', price: 0 },
    { durationDays: 3, label: '3 days', price: 0 },
    { durationDays: 7, label: '7 days', price: 0 },
  ];

  return (
    <div className="max-w-[860px]">
      <Link href="/app/owner/listings" className="mb-6 inline-flex items-center gap-1.5 text-[14px] text-fg-2 hover:text-fg">
        <ArrowLeft className="size-4" /> Listings
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {!item.isApproved ? (
              <Badge tone="warning">In review</Badge>
            ) : item.isAvailable ? (
              <Badge tone="success" dot>
                Live
              </Badge>
            ) : (
              <Badge>Paused</Badge>
            )}
            {boosted && item.boostedUntil && <Badge tone="accent">Featured until {fmtDate(item.boostedUntil)}</Badge>}
          </div>
          <h1 className="truncate text-[24px] font-light tracking-[-0.07em]">{item.title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {item.isApproved && (
            <LinkButton href={`/app/equipment/${item.id}`} variant="secondary" size="sm">
              <Eye className="size-3.5" /> View
            </LinkButton>
          )}
          <Button variant="secondary" size="sm" loading={toggle.isPending} onClick={() => toggle.mutate()}>
            {item.isAvailable ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
            {item.isAvailable ? 'Pause' : 'Resume'}
          </Button>
          {boosted ? (
            <Button variant="soft" size="sm" loading={cancelBoost.isPending} onClick={() => cancelBoost.mutate()}>
              End boost
            </Button>
          ) : (
            <Button variant="soft" size="sm" onClick={() => setBoostOpen(true)}>
              <Rocket className="size-3.5" /> Boost
            </Button>
          )}
          <Button variant="ghost" size="icon-sm" onClick={() => setDeleteOpen(true)} aria-label="Delete listing">
            <Trash className="size-4 text-danger" />
          </Button>
        </div>
      </div>

      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'details', label: 'Details' },
          { value: 'availability', label: 'Availability' },
        ]}
        className="mb-5"
      />

      <div className={cn(tab !== 'details' && 'hidden')}>
        <ListingForm key={item.id} initial={item} />
      </div>
      {tab === 'availability' && <AvailabilityEditor id={item.id} />}

      <Modal
        open={boostOpen}
        onClose={() => setBoostOpen(false)}
        icon={<Rocket className="size-5" />}
        title="Feature this listing"
        description="Featured listings show first in Explore with a badge. The boost fee appears in your Payments."
        footer={
          <Button loading={boost.isPending} onClick={() => boost.mutate()}>
            Boost for {boostDays} {boostDays === 1 ? 'day' : 'days'}
          </Button>
        }
      >
        <div className="grid grid-cols-3 gap-2">
          {tiers.map((t) => (
            <button
              key={t.durationDays}
              onClick={() => setBoostDays(t.durationDays)}
              className={cn(
                'rounded-xl border p-3.5 text-center transition-colors',
                boostDays === t.durationDays ? 'border-accent bg-accent-soft' : 'border-line hover:border-line-strong',
              )}
            >
              <p className="text-[18px] font-light tracking-[-0.07em]">{t.durationDays}</p>
              <p className="text-[12px] text-muted">{t.durationDays === 1 ? 'day' : 'days'}</p>
            </button>
          ))}
        </div>
      </Modal>

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => remove.mutate()}
        title="Delete this listing?"
        description="It disappears from Explore straight away. Existing bookings stay in your history."
        confirmLabel="Delete listing"
        tone="danger"
        loading={remove.isPending}
      />
    </div>
  );
}
