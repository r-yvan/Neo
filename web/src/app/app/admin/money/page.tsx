'use client';

import { ArrowDownLeft, ArrowUpRight, Banknote } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { PagedList, usePaged } from '@/components/app/admin-kit';
import { BookingStatusBadge } from '@/components/app/booking-ui';
import { Badge } from '@/components/ui/display';
import { Card, PageHeader, Segmented } from '@/components/ui/layout';
import { fmtDate, fmtRange, rwf, shortRef } from '@/lib/format';
import { PAYMENT_STATUS, TX_TYPE } from '@/lib/status';
import type { Booking, Transaction } from '@/lib/types';
import { cn } from '@/lib/utils';

function Transactions() {
  const paged = usePaged<Transaction>('transactions', '/admin/transactions');
  return (
    <PagedList paged={paged} empty={{ title: 'No transactions yet', icon: <Banknote className="size-6" /> }}>
      {(items) => (
        <Card className="divide-y divide-line overflow-hidden">
          {items.map((t) => {
            const incoming = t.type === 'COMMISSION' || t.type === 'BOOST';
            return (
              <div key={t.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-full', incoming ? 'bg-success-soft text-success' : 'bg-surface-3 text-fg-2')}>
                  {incoming ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium">
                    {TX_TYPE[t.type]?.label ?? t.type} <span className="font-normal text-muted">· {t.user?.fullName ?? '—'}</span>
                  </p>
                  <p className="truncate text-[12.5px] text-muted">
                    {[t.metadata?.equipmentTitle, t.provider, fmtDate(t.createdAt)].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <p className="text-[14.5px] font-bold">{rwf(t.amount)}</p>
                  <Badge tone={PAYMENT_STATUS[t.status].tone} className="h-5 text-[11px]">
                    {PAYMENT_STATUS[t.status].label}
                  </Badge>
                </div>
              </div>
            );
          })}
        </Card>
      )}
    </PagedList>
  );
}

function Bookings() {
  const paged = usePaged<Booking>('bookings', '/admin/bookings');
  return (
    <PagedList paged={paged} empty={{ title: 'No bookings yet' }}>
      {(items) => (
        <Card className="divide-y divide-line overflow-hidden">
          {items.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center gap-4 px-4 py-3 sm:px-5">
              <div className="min-w-[220px] flex-1">
                <p className="text-[14px] font-medium">
                  <Link href={`/app/equipment/${b.equipmentId}`} className="hover:underline">
                    {b.equipment?.title ?? 'Equipment'}
                  </Link>
                  <span className="ml-2 text-[11px] text-faint">{shortRef(b.id)}</span>
                </p>
                <p className="text-[12.5px] text-muted">
                  {b.renter?.fullName ?? '—'} → {b.owner?.fullName ?? '—'} · {fmtRange(b.startDate, b.endDate)}
                </p>
              </div>
              <Badge tone={PAYMENT_STATUS[b.paymentStatus].tone}>{PAYMENT_STATUS[b.paymentStatus].label}</Badge>
              <BookingStatusBadge status={b.status} />
              <p className="w-28 text-right text-[14.5px] font-bold">{rwf(b.totalPrice)}</p>
            </div>
          ))}
        </Card>
      )}
    </PagedList>
  );
}

function MoneyInner() {
  const params = useSearchParams();
  const [tab, setTab] = useState<'transactions' | 'bookings'>(params.get('tab') === 'bookings' ? 'bookings' : 'transactions');
  return (
    <div>
      <PageHeader
        title="Money"
        description="Every transaction and booking on the marketplace."
        actions={
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: 'transactions', label: 'Transactions' },
              { value: 'bookings', label: 'Bookings' },
            ]}
          />
        }
      />
      {tab === 'transactions' ? <Transactions /> : <Bookings />}
    </div>
  );
}

export default function AdminMoney() {
  return (
    <Suspense>
      <MoneyInner />
    </Suspense>
  );
}
