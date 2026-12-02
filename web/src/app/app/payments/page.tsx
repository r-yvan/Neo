'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { ArrowDownLeft, ArrowUpRight, Receipt } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge, EmptyState, ErrorState, Skeleton } from '@/components/ui/display';
import { Card, PageHeader } from '@/components/ui/layout';
import { api, errorMessage } from '@/lib/api';
import { fmtDate, fmtTime, num, rwf } from '@/lib/format';
import { PAYMENT_STATUS, TX_TYPE } from '@/lib/status';
import type { Paginated, Transaction } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function PaymentsPage() {
  const query = useInfiniteQuery({
    queryKey: ['payments', 'history'],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => api<Paginated<Transaction>>('/payments/history', { query: { page: pageParam, limit: 20 }, signal }),
    getNextPageParam: (last) => (last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined),
  });
  const items = query.data?.pages.flatMap((p) => p.data) ?? [];
  const spent = items.filter((t) => t.type === 'RENTAL' && t.status === 'PAID').reduce((s, t) => s + num(t.amount), 0);
  const received = items.filter((t) => TX_TYPE[t.type]?.incoming && t.status === 'PAID').reduce((s, t) => s + num(t.amount), 0);

  return (
    <div>
      <PageHeader title="Payments" description="Every rental, payout, boost and withdrawal, with its status." />
      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Paid for rentals', value: rwf(spent) },
          { label: 'Received', value: rwf(received) },
          { label: 'Transactions', value: String(query.data?.pages[0]?.meta.total ?? 0) },
        ].map((s) => (
          <Card key={s.label} className="p-5">
            <p className="text-[12.5px] text-muted">{s.label}</p>
            <p className="mt-1.5 text-[22px] font-light tracking-[-0.07em]">{s.value}</p>
          </Card>
        ))}
      </div>

      {query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : query.isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-[72px] rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon={<Receipt className="size-6" />} title="No payments yet" body="Payments appear here as soon as you pay for a booking or receive a payout." />
      ) : (
        <Card className="divide-y divide-line overflow-hidden">
          {items.map((t) => {
            const meta = TX_TYPE[t.type];
            const incoming = meta?.incoming;
            const title = t.metadata?.equipmentTitle ?? t.booking?.equipment?.title;
            const row = (
              <div className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:px-5">
                <span className={cn('grid size-10 shrink-0 place-items-center rounded-full', incoming ? 'bg-success-soft text-success' : 'bg-surface-3 text-fg-2')}>
                  {incoming ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-medium">{meta?.label ?? t.type}</p>
                  <p className="truncate text-[12.5px] text-muted">
                    {[title, t.provider, fmtDate(t.createdAt) + ' · ' + fmtTime(t.createdAt)].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <p className={cn('text-[15px] font-bold', incoming && 'text-success')}>
                    {incoming ? '+' : '−'} {rwf(t.amount)}
                  </p>
                  <Badge tone={PAYMENT_STATUS[t.status].tone} className="h-5 text-[11px]">
                    {PAYMENT_STATUS[t.status].label}
                  </Badge>
                </div>
              </div>
            );
            return t.bookingId ? (
              <Link key={t.id} href={`/app/bookings/${t.bookingId}`} className="block">
                {row}
              </Link>
            ) : (
              <div key={t.id}>{row}</div>
            );
          })}
        </Card>
      )}
      {query.hasNextPage && (
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" loading={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>
            Show more
          </Button>
        </div>
      )}
    </div>
  );
}
