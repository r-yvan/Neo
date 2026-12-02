'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { CalendarCheck, Check, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, Badge, EmptyState, ErrorState, Skeleton } from '@/components/ui/display';
import { Segmented } from '@/components/ui/layout';
import { api, errorMessage } from '@/lib/api';
import { fmtDate, fmtRange, fmtTime, pluralize, rentalDays, rwf, shortRef } from '@/lib/format';
import { BOOKING_STATUS, PAYMENT_STATUS } from '@/lib/status';
import type { Booking, BookingStatus, Paginated, TimelineEntry } from '@/lib/types';
import { cn } from '@/lib/utils';
import { EquipmentImage } from './equipment-card';

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const meta = BOOKING_STATUS[status];
  return (
    <Badge tone={meta.tone} dot pulse={status === 'ONGOING'}>
      {meta.label}
    </Badge>
  );
}

export function BookingRow({ booking, as }: { booking: Booking; as: 'renter' | 'owner' }) {
  const other = as === 'renter' ? booking.owner : booking.renter;
  const days = rentalDays(booking.startDate, booking.endDate);
  const showPay = booking.status === 'ACCEPTED' && booking.paymentStatus !== 'PAID' && as === 'renter';
  return (
    <Link
      href={`/app/bookings/${booking.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-3 pr-4 shadow-card transition-[border-color,transform] hover:-translate-y-px hover:border-line-strong"
    >
      <EquipmentImage
        src={booking.equipment?.images?.[0]}
        code={booking.equipment?.category ?? 'OTHER'}
        className="size-16 shrink-0 rounded-xl"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-bold tracking-tight">{booking.equipment?.title ?? 'Equipment'}</p>
        <p className="mt-0.5 truncate text-[12.5px] text-muted">
          {fmtRange(booking.startDate, booking.endDate)} · {pluralize(days, 'day')} · ×{booking.quantity}
        </p>
        <p className="mt-1 flex items-center gap-1.5 truncate text-[12px] text-muted">
          <Avatar name={other?.fullName} src={other?.profileImage} size={16} tone="soft" />
          {as === 'renter' ? 'from' : 'for'} {other?.fullName ?? '—'}
          <span className="text-[10.5px] text-faint">· {shortRef(booking.id)}</span>
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <p className="text-[15px] font-bold">{rwf(booking.totalPrice)}</p>
        {showPay ? <Badge tone="accent">Pay now</Badge> : <BookingStatusBadge status={booking.status} />}
      </div>
      <ChevronRight className="size-4 shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

const FILTERS: Array<{ value: BookingStatus | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'ONGOING', label: 'In progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REJECTED', label: 'Declined' },
  { value: 'DISPUTED', label: 'Disputed' },
];

export function BookingList({ as }: { as: 'renter' | 'owner' }) {
  const [status, setStatus] = useState<BookingStatus | 'ALL'>('ALL');
  const query = useInfiniteQuery({
    queryKey: ['bookings', as, status],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      api<Paginated<Booking>>(`/bookings/${as}`, {
        query: { page: pageParam, limit: 15, status: status === 'ALL' ? undefined : status },
        signal,
      }),
    getNextPageParam: (last) => (last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined),
  });
  const items = query.data?.pages.flatMap((p) => p.data) ?? [];

  return (
    <div>
      <Segmented value={status} onChange={setStatus} options={FILTERS} size="sm" className="mb-6" />
      {query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : query.isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-[90px] rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck className="size-6" />}
          title={status === 'ALL' ? (as === 'renter' ? 'No bookings yet' : 'No requests yet') : 'Nothing here'}
          body={
            status === 'ALL'
              ? as === 'renter'
                ? 'When you request equipment, it shows up here with every status change.'
                : 'Requests for your listings land here. Accept them fast to rank higher.'
              : 'No bookings with this status.'
          }
          action={
            status === 'ALL' && as === 'renter' ? (
              <Link href="/app">
                <Button>Explore equipment</Button>
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((b) => (
            <BookingRow key={b.id} booking={b} as={as} />
          ))}
          {query.hasNextPage && (
            <Button variant="secondary" className="mx-auto mt-4" loading={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>
              Show more
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

const TIMELINE_LABEL: Record<BookingStatus, string> = {
  PENDING: 'Request sent',
  ACCEPTED: 'Accepted by the owner',
  REJECTED: 'Declined by the owner',
  CANCELLED: 'Cancelled',
  ONGOING: 'Handed over',
  COMPLETED: 'Returned and completed',
  DISPUTED: 'Dispute opened',
};

export function Timeline({ entries, booking }: { entries: TimelineEntry[]; booking: Booking }) {
  const sorted = [...entries].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const steps: Array<{ key: string; title: string; sub: string; done: boolean; tone?: 'danger' }> = sorted.map((e) => ({
    key: e.id,
    title: TIMELINE_LABEL[e.status],
    sub: `${fmtDate(e.createdAt)} · ${fmtTime(e.createdAt)}${e.actor ? ` · ${e.actor.fullName}` : ''}`,
    done: true,
    tone: e.status === 'REJECTED' || e.status === 'CANCELLED' || e.status === 'DISPUTED' ? 'danger' : undefined,
  }));
  if (booking.paymentStatus === 'PAID' && !sorted.some((e) => e.status === 'ONGOING' || e.status === 'COMPLETED')) {
    steps.push({ key: 'paid', title: 'Paid with mobile money', sub: PAYMENT_STATUS.PAID.label, done: true });
  }
  const upcoming: Record<string, string[]> = {
    PENDING: ['Owner accepts', 'Payment', 'Handover', 'Return'],
    ACCEPTED: booking.paymentStatus === 'PAID' ? ['Handover', 'Return'] : ['Payment', 'Handover', 'Return'],
    ONGOING: ['Return'],
  };
  for (const label of upcoming[booking.status] ?? []) steps.push({ key: label, title: label, sub: 'Up next', done: false });

  return (
    <ol className="relative flex flex-col gap-5">
      <span className="absolute bottom-3 left-[11px] top-3 w-px bg-line" aria-hidden />
      {steps.map((s) => (
        <li key={s.key} className="relative flex items-start gap-3.5">
          <span
            className={cn(
              'relative z-10 grid size-[23px] shrink-0 place-items-center rounded-full border',
              s.done
                ? s.tone === 'danger'
                  ? 'border-danger bg-danger text-white'
                  : 'border-accent bg-accent text-white'
                : 'border-line-strong bg-surface',
            )}
          >
            {s.done && <Check className="size-3" strokeWidth={3} />}
          </span>
          <div>
            <p className={cn('text-[14px] font-medium', !s.done && 'text-muted')}>{s.title}</p>
            <p className="text-[12px] text-faint">{s.sub}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
