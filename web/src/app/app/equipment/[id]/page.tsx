'use client';

import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  Package,
  Pencil,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Calendar, type Range } from '@/components/app/calendar';
import { EquipmentImage, isBoostActive } from '@/components/app/equipment-card';
import { Button, LinkButton } from '@/components/ui/button';
import { Avatar, Badge, EmptyState, ErrorState, Rating, Skeleton, Stars } from '@/components/ui/display';
import { Field, Select, Stepper, Textarea } from '@/components/ui/form';
import { Card, KeyValue } from '@/components/ui/layout';
import { Modal } from '@/components/ui/overlay';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { category } from '@/lib/categories';
import { fmtDate, fmtWeekday, num, parseDay, pluralize, rentalDays, rwf, toISODate } from '@/lib/format';
import { useAction, useApiQuery, useFavorites } from '@/lib/queries';
import type { Booking, Equipment, Paginated, Review } from '@/lib/types';
import { cn } from '@/lib/utils';

const REPORT_REASONS = ['Misleading photos or description', 'Suspected scam', 'Prohibited item', 'Wrong price or location', 'Something else'];

export default function EquipmentPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const favorites = useFavorites();
  const [activeImage, setActiveImage] = useState(0);
  const [range, setRange] = useState<Range>({ start: null, end: null });
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');

  const eq = useApiQuery<Equipment>(['equipment', id], `/equipment/${id}`);
  const reviews = useApiQuery<Paginated<Review>>(['reviews', 'equipment', id], `/reviews/equipment/${id}`, { limit: 20 });

  const blocked = useMemo(
    () => new Set((eq.data?.availability ?? []).filter((d) => !d.isAvailable).map((d) => toISODate(parseDay(d.date)))),
    [eq.data],
  );

  const book = useAction(
    () =>
      api<Booking>('/bookings', {
        body: {
          equipmentId: id,
          startDate: toISODate(range.start!),
          endDate: toISODate(range.end ?? range.start!),
          quantity: qty,
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        },
      }),
    {
      success: 'Request sent. We’ll let you know when the owner replies.',
      invalidate: [['bookings']],
      onSuccess: (b) => router.push(`/app/bookings/${b.id}`),
    },
  );

  const report = useAction(
    () => api('/reports', { body: { targetType: 'EQUIPMENT', targetId: id, reason, ...(details.trim() ? { details: details.trim() } : {}) } }),
    {
      success: 'Thanks. Our team will review this listing.',
      onSuccess: () => {
        setReportOpen(false);
        setDetails('');
      },
    },
  );

  if (eq.isLoading) {
    return (
      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <Skeleton className="aspect-[16/10] rounded-3xl" />
          <Skeleton className="mt-6 h-8 w-2/3" />
          <Skeleton className="mt-3 h-4 w-1/3" />
        </div>
        <Skeleton className="h-[520px] rounded-3xl" />
      </div>
    );
  }
  if (eq.isError || !eq.data) {
    return eq.error && /not found/i.test(errorMessage(eq.error)) ? (
      <EmptyState
        icon={<Package className="size-6" />}
        title="This listing isn’t available"
        body="It may have been removed or paused by the owner."
        action={<LinkButton href="/app">Back to Explore</LinkButton>}
      />
    ) : (
      <ErrorState message={errorMessage(eq.error)} onRetry={() => eq.refetch()} />
    );
  }

  const item = eq.data;
  const meta = category(item.category);
  const Icon = meta.icon;
  const images = item.images ?? [];
  const isOwn = user?.id === item.ownerId;
  const days = range.start ? rentalDays(range.start, range.end ?? range.start) : 0;
  const unit = num(item.pricePerDay);
  const deposit = num(item.depositAmount);
  const subtotal = unit * qty * days;
  const saved = favorites.ids.has(item.id);

  const requireAuth = (fn: () => void) => () => {
    if (!user) router.push(`/sign-in?next=${encodeURIComponent(pathname)}`);
    else fn();
  };

  return (
    <div>
      <button onClick={() => router.back()} className="mb-6 inline-flex items-center gap-1.5 text-[14px] text-fg-2 hover:text-fg">
        <ArrowLeft className="size-4" /> Back
      </button>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          {/* gallery */}
          <div className="relative overflow-hidden rounded-3xl border border-line">
            <EquipmentImage src={images[activeImage]} code={item.category} alt={item.title} className="aspect-[16/10] w-full" />
            <div className="absolute left-4 top-4 flex gap-2">
              {isBoostActive(item) && <Badge tone="accent" className="bg-accent text-white">Featured</Badge>}
              {!item.isAvailable && <Badge className="bg-black/70 text-white">Paused by owner</Badge>}
            </div>
            {!isOwn && (
              <button
                onClick={requireAuth(() => favorites.toggle(item.id))}
                className={cn(
                  'absolute right-4 top-4 grid size-11 place-items-center rounded-full border backdrop-blur-md transition active:scale-90',
                  saved ? 'border-accent/30 bg-white text-accent dark:bg-black/70' : 'border-white/40 bg-white/70 text-fg-2 dark:border-white/10 dark:bg-black/50',
                )}
                aria-label={saved ? 'Remove from saved' : 'Save'}
              >
                <Heart className={cn('size-5', saved && 'fill-current')} />
              </button>
            )}
          </div>
          {images.length > 1 && (
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
              {images.map((src, i) => (
                <button
                  key={src}
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    'size-20 shrink-0 overflow-hidden rounded-xl border-2 transition',
                    i === activeImage ? 'border-accent' : 'border-transparent opacity-70 hover:opacity-100',
                  )}
                >
                  <EquipmentImage src={src} code={item.category} className="size-full" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-2">
            <Badge>
              <Icon className="size-3.5" /> {meta.plural}
            </Badge>
            {item.totalReviews > 0 && (
              <Badge tone="neutral">
                <Star className="size-3 fill-star text-star" /> {item.averageRating.toFixed(1)} · {pluralize(item.totalReviews, 'review')}
              </Badge>
            )}
          </div>
          <h1 className="mt-3 text-[25px] font-light leading-tight tracking-[-0.07em] sm:text-[30px]">{item.title}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-[15px] text-muted">
            <MapPin className="size-4" /> {item.location}
          </p>

          {/* owner */}
          {item.owner && (
            <Card className="mt-7 flex flex-wrap items-center gap-4 p-4 sm:p-5">
              <Avatar name={item.owner.fullName} src={item.owner.profileImage} size={48} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-[15.5px] font-bold">
                  {item.owner.fullName}
                  <BadgeCheck className="size-4 text-success" />
                </p>
                <Rating value={item.owner.averageRating ?? 0} count={item.owner.totalReviews ?? 0} />
              </div>
              <div className="flex gap-2">
                <LinkButton href={`/app/u/${item.owner.id}`} variant="secondary" size="sm">
                  Profile
                </LinkButton>
                {!isOwn && (
                  <Button size="sm" variant="secondary" onClick={requireAuth(() => router.push(`/app/messages?with=${item.ownerId}`))}>
                    <MessageCircle className="size-3.5" /> Message
                  </Button>
                )}
              </div>
            </Card>
          )}

          <section className="mt-9">
            <h2 className="text-[18px] font-bold tracking-tight">About this listing</h2>
            <p className="mt-3 whitespace-pre-line text-[15.5px] leading-relaxed text-fg-2">
              {item.description || 'The owner hasn’t added a description yet. Send them a message to ask about sizes, condition or setup.'}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['Available', pluralize(item.quantity, 'unit')],
                ['Price', `${rwf(unit)} / day`],
                ['Deposit', deposit > 0 ? rwf(deposit) : 'None'],
                ['Listed', item.createdAt ? fmtDate(item.createdAt) : '—'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-line bg-surface p-3.5">
                  <p className="text-[12px] text-muted">{k}</p>
                  <p className="mt-1 text-[14.5px] font-bold">{v}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold tracking-tight">Reviews</h2>
              {item.totalReviews > 0 && <Stars value={item.averageRating} />}
            </div>
            {reviews.isLoading ? (
              <Skeleton className="mt-4 h-24" />
            ) : (reviews.data?.data.length ?? 0) === 0 ? (
              <p className="mt-3 rounded-2xl border border-dashed border-line-strong p-5 text-[14px] text-muted">
                No reviews yet. Renters can review after a completed booking.
              </p>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {reviews.data!.data.map((r) => (
                  <li key={r.id} className="rounded-2xl border border-line bg-surface p-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={r.fromUser?.fullName} src={r.fromUser?.profileImage} size={34} tone="soft" />
                      <div className="flex-1">
                        <p className="text-[14px] font-medium">{r.fromUser?.fullName ?? 'Renter'}</p>
                        <p className="text-[12px] text-muted">{fmtDate(r.createdAt)}</p>
                      </div>
                      <Stars value={r.rating} size={13} />
                    </div>
                    {r.comment && <p className="mt-3 text-[14.5px] leading-relaxed text-fg-2">{r.comment}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {!isOwn && (
            <button
              onClick={requireAuth(() => setReportOpen(true))}
              className="mt-8 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-danger"
            >
              <Flag className="size-3.5" /> Report this listing
            </button>
          )}
        </div>

        {/* booking card */}
        <aside className="lg:sticky lg:top-8">
          <Card className="p-5 sm:p-6">
            <div className="flex items-baseline justify-between">
              <p className="text-[24px] font-light tracking-[-0.07em]">
                {rwf(unit)} <span className="text-[14px] font-normal text-muted">/ day</span>
              </p>
              {deposit > 0 && <span className="text-[12.5px] text-muted">+ {rwf(deposit)} deposit</span>}
            </div>

            {isOwn ? (
              <div className="mt-5 rounded-2xl bg-surface-2 p-4 text-[14px] text-muted">
                This is your listing. Manage photos, price and blocked dates from your listings.
                <LinkButton href={`/app/owner/listings/${item.id}`} className="mt-4 w-full" variant="secondary">
                  <Pencil className="size-4" /> Manage listing
                </LinkButton>
              </div>
            ) : (
              <>
                <div className="mt-5 rounded-2xl border border-line p-3">
                  <Calendar mode="range" value={range} onChange={setRange} blocked={blocked} />
                </div>
                <p className="mt-3 flex items-center gap-2 text-[13px] text-muted">
                  <CalendarDays className="size-4" />
                  {range.start ? (
                    <span className="text-fg">
                      {fmtWeekday(range.start)}
                      {range.end && ` → ${fmtWeekday(range.end)}`} · {pluralize(days, 'day')}
                    </span>
                  ) : (
                    'Pick your dates. Tap the same day twice for a one-day rental.'
                  )}
                </p>

                <div className="mt-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[13px] font-medium">Quantity</p>
                    <p className="text-[12px] text-muted">{pluralize(item.quantity, 'unit')} available</p>
                  </div>
                  <Stepper value={qty} onChange={setQty} min={1} max={Math.max(1, item.quantity)} />
                </div>

                <Field label="Note for the owner" optional className="mt-5">
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Venue, setup needs, pickup time…"
                    className="min-h-20"
                    maxLength={2000}
                  />
                </Field>

                {days > 0 && (
                  <div className="mt-5 divide-y divide-line border-t border-line">
                    <KeyValue label={`${rwf(unit)} × ${qty} × ${pluralize(days, 'day')}`} value={rwf(subtotal)} />
                    {deposit > 0 && <KeyValue label="Refundable deposit" value={rwf(deposit)} />}
                    <KeyValue label="Total" value={rwf(subtotal + deposit)} strong />
                  </div>
                )}

                <Button
                  size="lg"
                  className="mt-5 w-full"
                  disabled={!item.isAvailable || (Boolean(user) && !range.start)}
                  loading={book.isPending}
                  onClick={requireAuth(() => book.mutate())}
                >
                  {!item.isAvailable ? 'Currently paused' : user ? 'Request booking' : 'Sign in to book'}
                </Button>
                <p className="mt-3 flex items-start gap-2 text-[12.5px] text-muted">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
                  You won’t pay anything until the owner accepts. Then pay with MoMo or Airtel Money.
                </p>
              </>
            )}
          </Card>
        </aside>
      </div>

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        icon={<Flag className="size-5" />}
        title="Report this listing"
        description="Reports are confidential. The owner won’t see who sent it."
        footer={
          <>
            <Button variant="secondary" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={report.isPending} onClick={() => report.mutate()}>
              Send report
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="What’s wrong?">
            <Select value={reason} onChange={(e) => setReason(e.target.value)}>
              {REPORT_REASONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </Select>
          </Field>
          <Field label="Details" optional>
            <Textarea value={details} onChange={(e) => setDetails(e.target.value)} maxLength={2000} placeholder="Anything that helps us review it" />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
