'use client';

import { ArrowDownToLine, CalendarClock, Plus, Store, Wallet } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { BookingRow } from '@/components/app/booking-ui';
import { ColumnChart, StatTile, type Bar } from '@/components/app/charts';
import { CountUp } from '@/components/motion';
import { Button, LinkButton } from '@/components/ui/button';
import { Badge, Skeleton } from '@/components/ui/display';
import { Field, Input } from '@/components/ui/form';
import { Card, PageHeader } from '@/components/ui/layout';
import { Modal } from '@/components/ui/overlay';
import { api } from '@/lib/api';
import { useMe } from '@/lib/auth';
import { displayPhone, firstName, fmtDate, normalizePhone, num, rwf, formatPhoneTyping } from '@/lib/format';
import { useAction, useApiQuery } from '@/lib/queries';
import { WITHDRAWAL_STATUS } from '@/lib/status';
import type { Booking, EarningsBreakdown, Equipment, Paginated, Provider, Withdrawal } from '@/lib/types';
import { cn } from '@/lib/utils';

function lastMonths(n: number, byMonth: Record<string, number>): Bar[] {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return {
      key,
      label: d.toLocaleDateString('en-GB', { month: 'short' }),
      full: d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
      value: byMonth[key] ?? 0,
    };
  });
}

export default function OwnerDashboard() {
  const me = useMe();
  const earnings = useApiQuery<{ totalEarnings: number }>(['earnings'], '/payments/earnings');
  const breakdown = useApiQuery<EarningsBreakdown>(['earnings', 'breakdown'], '/payments/earnings/breakdown');
  const pending = useApiQuery<Paginated<Booking>>(['bookings', 'owner', 'PENDING', 'dash'], '/bookings/owner', { status: 'PENDING', limit: 3 });
  const active = useApiQuery<Paginated<Booking>>(['bookings', 'owner', 'ONGOING', 'dash'], '/bookings/owner', { status: 'ONGOING', limit: 1 });
  const listings = useApiQuery<Paginated<Equipment>>(['equipment', 'my', 'count'], '/equipment/my', { limit: 1 });
  const withdrawals = useApiQuery<Paginated<Withdrawal>>(['withdrawals'], '/payments/withdrawals', { limit: 5 });

  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [phone, setPhone] = useState(formatPhoneTyping(displayPhone(me.phone).replace(/\s/g, '')));
  const [provider, setProvider] = useState<Provider>('MOMO');

  const bars = useMemo(() => lastMonths(6, breakdown.data?.byMonth ?? {}), [breakdown.data]);
  const thisMonth = bars[bars.length - 1]?.value ?? 0;
  const total = earnings.data?.totalEarnings ?? 0;
  const withdrawn = (withdrawals.data?.data ?? []).filter((w) => w.status !== 'REJECTED').reduce((s, w) => s + num(w.amount), 0);

  const withdraw = useAction(
    () => api<Withdrawal>('/payments/withdraw', { body: { amount: Number(amount), phone: normalizePhone(phone), provider } }),
    {
      success: 'Withdrawal requested. It usually lands within a day.',
      invalidate: [['withdrawals'], ['earnings']],
      onSuccess: () => {
        setOpen(false);
        setAmount('');
      },
    },
  );

  return (
    <div>
      <PageHeader
        eyebrow="Lending"
        title={`Your rental business, ${firstName(me.fullName)}`}
        description="Requests, earnings and payouts at a glance."
        actions={
          <>
            <Button variant="secondary" onClick={() => setOpen(true)}>
              <ArrowDownToLine className="size-4" /> Withdraw
            </Button>
            <LinkButton href="/app/owner/listings/new">
              <Plus className="size-4" /> New listing
            </LinkButton>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Total earned"
          icon={<Wallet className="size-4" />}
          value={earnings.isLoading ? <Skeleton className="h-7 w-28" /> : <CountUp value={total} format={(n) => rwf(n)} />}
          hint="After RentIt’s 10% commission"
        />
        <StatTile label="This month" value={rwf(thisMonth)} hint={bars[bars.length - 1]?.full} />
        <StatTile
          label="Waiting for you"
          icon={<CalendarClock className="size-4" />}
          value={pending.data?.meta.total ?? '–'}
          hint={pending.data?.meta.total ? 'Reply to keep your ranking' : 'No pending requests'}
          href="/app/owner/requests"
        />
        <StatTile
          label="Live listings"
          icon={<Store className="size-4" />}
          value={listings.data?.meta.total ?? '–'}
          hint={`${active.data?.meta.total ?? 0} out on rental now`}
          href="/app/owner/listings"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <ColumnChart
          title="Earnings by month"
          subtitle="Payouts credited in the last six months"
          data={bars}
          empty="Your first payout will show up here."
        />

        <Card className="flex flex-col p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold">Withdrawals</h3>
            <span className="text-[12.5px] text-muted">{rwf(withdrawn)} requested</span>
          </div>
          {withdrawals.isLoading ? (
            <Skeleton className="mt-4 h-28" />
          ) : (withdrawals.data?.data.length ?? 0) === 0 ? (
            <div className="flex flex-1 flex-col items-start justify-center gap-3 py-6">
              <p className="text-[13.5px] text-muted">Move your earnings to MoMo or Airtel Money whenever you like.</p>
              <Button size="sm" variant="soft" onClick={() => setOpen(true)}>
                Request a withdrawal
              </Button>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {withdrawals.data!.data.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-[14px] font-medium">{rwf(w.amount)}</p>
                    <p className="text-[12px] text-muted">
                      {w.provider === 'AIRTEL' ? 'Airtel Money' : 'MTN MoMo'} · {displayPhone(w.phone)} · {fmtDate(w.createdAt)}
                    </p>
                  </div>
                  <Badge tone={WITHDRAWAL_STATUS[w.status].tone}>{WITHDRAWAL_STATUS[w.status].label}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[18px] font-bold tracking-tight">Needs your reply</h2>
          <Link href="/app/owner/requests" className="text-[13px] font-medium text-accent hover:underline">
            All requests
          </Link>
        </div>
        {pending.isLoading ? (
          <Skeleton className="h-[90px] rounded-2xl" />
        ) : (pending.data?.data.length ?? 0) === 0 ? (
          <p className="rounded-2xl border border-dashed border-line-strong p-5 text-[14px] text-muted">
            You’re all caught up. New requests appear here the moment they come in.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {pending.data!.data.map((b) => (
              <BookingRow key={b.id} booking={b} as="owner" />
            ))}
          </div>
        )}
      </section>

      {(breakdown.data?.payouts.length ?? 0) > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-[18px] font-bold tracking-tight">Recent payouts</h2>
          <Card className="divide-y divide-line">
            {breakdown.data!.payouts.slice(0, 6).map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium">{p.booking?.equipment?.title ?? 'Rental payout'}</p>
                  <p className="text-[12px] text-muted">{fmtDate(p.createdAt)}</p>
                </div>
                <p className="text-[14.5px] font-bold text-success">+ {rwf(p.amount)}</p>
              </div>
            ))}
          </Card>
        </section>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        icon={<ArrowDownToLine className="size-5" />}
        title="Withdraw earnings"
        description={`Total earned so far: ${rwf(total)}.`}
        footer={
          <Button
            loading={withdraw.isPending}
            disabled={!Number(amount) || !normalizePhone(phone)}
            onClick={() => withdraw.mutate()}
          >
            Request {amount ? rwf(Number(amount)) : 'withdrawal'}
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="Amount (RWF)">
            <Input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} placeholder="50000" />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['MOMO', 'MTN MoMo'],
                ['AIRTEL', 'Airtel Money'],
              ] as const
            ).map(([id, name]) => (
              <button
                key={id}
                onClick={() => setProvider(id)}
                className={cn(
                  'rounded-xl border p-3 text-[14px] font-medium transition-colors',
                  provider === id ? 'border-accent bg-accent-soft text-accent' : 'border-line hover:border-line-strong',
                )}
              >
                {name}
              </button>
            ))}
          </div>
          <Field label="Send to">
            <Input inputMode="tel" value={phone} onChange={(e) => setPhone(formatPhoneTyping(e.target.value))} placeholder="078 123 4567" />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
