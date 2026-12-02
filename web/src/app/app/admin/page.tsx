'use client';

import { Banknote, Boxes, CalendarCheck, Flag, Scale, Star, TrendingUp, Users } from 'lucide-react';
import Link from 'next/link';
import { StatTile } from '@/components/app/charts';
import { CountUp } from '@/components/motion';
import { Badge, Skeleton } from '@/components/ui/display';
import { Card, PageHeader } from '@/components/ui/layout';
import { category } from '@/lib/categories';
import { rwf } from '@/lib/format';
import { useApiQuery } from '@/lib/queries';
import type { AdminAnalytics, AdminStats } from '@/lib/types';

export default function AdminOverview() {
  const stats = useApiQuery<AdminStats>(['admin', 'dashboard'], '/admin/dashboard', undefined, { refetchInterval: 60_000 });
  const analytics = useApiQuery<AdminAnalytics>(['admin', 'analytics'], '/admin/analytics');
  const s = stats.data;
  const a = analytics.data;
  const v = (n?: number, money = false) =>
    n === undefined ? <Skeleton className="h-7 w-20" /> : <CountUp value={n} format={(x) => (money ? rwf(x) : Math.round(x).toLocaleString('en-US'))} />;

  const attention = [
    { label: 'Open reports', value: s?.openReports ?? 0, href: '/app/admin/trust', icon: Flag },
    { label: 'Open disputes', value: s?.openDisputes ?? 0, href: '/app/admin/trust?tab=disputes', icon: Scale },
    { label: 'Pending bookings', value: s?.pendingBookings ?? 0, href: '/app/admin/money?tab=bookings', icon: CalendarCheck },
  ];

  return (
    <div>
      <PageHeader eyebrow="Admin" title="RentIt console" description="The marketplace at a glance: growth, money and anything that needs a decision." />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Commission earned" icon={<Banknote className="size-4" />} value={v(s?.totalRevenue, true)} hint="All time, paid rentals" />
        <StatTile label="Members" icon={<Users className="size-4" />} value={v(s?.totalUsers)} hint={a ? `+${a.newUsers} in the last 30 days` : ' '} href="/app/admin/users" />
        <StatTile label="Listings" icon={<Boxes className="size-4" />} value={v(s?.totalEquipment)} hint="Across all owners" href="/app/admin/listings" />
        <StatTile
          label="Bookings"
          icon={<CalendarCheck className="size-4" />}
          value={v(s?.totalBookings)}
          hint={s ? `${s.completedBookings} completed` : ' '}
          href="/app/admin/money?tab=bookings"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Card className="p-5 sm:p-6">
          <h2 className="text-[15px] font-bold">Needs attention</h2>
          <ul className="mt-3 divide-y divide-line">
            {attention.map(({ label, value, href, icon: Icon }) => (
              <li key={label}>
                <Link href={href} className="flex items-center gap-3 py-3.5 hover:opacity-80">
                  <span className="grid size-9 place-items-center rounded-full bg-surface-3 text-fg-2">
                    <Icon className="size-4" />
                  </span>
                  <span className="flex-1 text-[14px] font-medium">{label}</span>
                  {value > 0 ? <Badge tone="danger">{value}</Badge> : <Badge tone="success">Clear</Badge>}
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[15px] font-bold">
              <TrendingUp className="size-4 text-accent" /> Last 30 days
            </h2>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              ['New members', a ? a.newUsers.toLocaleString('en-US') : '–'],
              ['New bookings', a ? a.newBookings.toLocaleString('en-US') : '–'],
              ['Commission', a ? rwf(a.revenueLastMonth, { compact: true }) : '–'],
            ].map(([k, val]) => (
              <div key={k} className="rounded-xl bg-surface-2 p-3.5">
                <p className="text-[12px] text-muted">{k}</p>
                <p className="mt-1 text-[18px] font-light tracking-[-0.07em]">{val}</p>
              </div>
            ))}
          </div>
          <h3 className="mt-6 text-[13px] font-medium text-muted">Most reviewed listings</h3>
          {!a ? (
            <Skeleton className="mt-3 h-32" />
          ) : a.topEquipment.length === 0 ? (
            <p className="mt-2 text-[13.5px] text-muted">No listings yet.</p>
          ) : (
            <ol className="mt-2 divide-y divide-line">
              {a.topEquipment.slice(0, 6).map((e, i) => {
                const Icon = category(e.category).icon;
                return (
                  <li key={e.id} className="flex items-center gap-3 py-2.5">
                    <span className="w-4 text-[12px] text-faint">{i + 1}</span>
                    <Icon className="size-4 text-muted" />
                    <Link href={`/app/equipment/${e.id}`} className="min-w-0 flex-1 truncate text-[14px] hover:underline">
                      {e.title}
                    </Link>
                    <span className="inline-flex items-center gap-1 text-[12.5px] text-muted">
                      <Star className="size-3 fill-star text-star" /> {e.averageRating.toFixed(1)} ({e.totalReviews})
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}
