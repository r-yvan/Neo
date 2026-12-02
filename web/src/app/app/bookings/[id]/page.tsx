'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  CalendarPlus,
  CircleCheck,
  Flag,
  Handshake,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  Smartphone,
  Star,
  Undo2,
  Wallet,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { BookingStatusBadge, Timeline } from '@/components/app/booking-ui';
import { Calendar, type Range } from '@/components/app/calendar';
import { EquipmentImage } from '@/components/app/equipment-card';
import { Button, LinkButton } from '@/components/ui/button';
import { Avatar, Badge, EmptyState, ErrorState, Skeleton } from '@/components/ui/display';
import { Field, Textarea } from '@/components/ui/form';
import { Card, KeyValue } from '@/components/ui/layout';
import { ConfirmModal, Modal } from '@/components/ui/overlay';
import { api, errorMessage } from '@/lib/api';
import { useMe } from '@/lib/auth';
import {
  addDays,
  displayPhone,
  fmtCalendarDate,
  fmtDate,
  fmtRange,
  num,
  parseDay,
  pluralize,
  rentalDays,
  rwf,
  shortRef,
  toISODate,
} from '@/lib/format';
import { useAction, useApiQuery } from '@/lib/queries';
import { BOOKING_STATUS, DISPUTE_STATUS, PAYMENT_STATUS } from '@/lib/status';
import type { Booking, Dispute, Paginated, PaymentIntent, Provider, Review, TimelineEntry } from '@/lib/types';
import { cn, sleep } from '@/lib/utils';

type Transition = 'accept' | 'reject' | 'cancel' | 'start' | 'complete';

const TRANSITION_COPY: Record<Transition, { title: string; body: string; cta: string; done: string; danger?: boolean }> = {
  accept: { title: 'Accept this request?', body: 'The dates get locked for the renter, who can then pay.', cta: 'Accept request', done: 'Request accepted' },
  reject: { title: 'Decline this request?', body: 'The renter is notified straight away.', cta: 'Decline', done: 'Request declined', danger: true },
  cancel: { title: 'Cancel this booking?', body: 'The other side is notified. This can’t be undone.', cta: 'Cancel booking', done: 'Booking cancelled', danger: true },
  start: { title: 'Hand over the equipment?', body: 'Confirm the renter has picked it up. The rental starts now.', cta: 'Confirm handover', done: 'Rental started' },
  complete: { title: 'Mark as returned?', body: 'Confirm everything came back. The booking will be completed.', cta: 'Mark as returned', done: 'Booking completed' },
};

/* -------------------------------------------------------------- payment */

function PayModal({ booking, open, onClose }: { booking: Booking; open: boolean; onClose: () => void }) {
  const me = useMe();
  const qc = useQueryClient();
  const local = displayPhone(me.phone);
  const [provider, setProvider] = useState<Provider>(/^07[23]/.test(local) ? 'AIRTEL' : 'MOMO');
  const [stage, setStage] = useState<'choose' | 'approve' | 'done'>('choose');
  const [intent, setIntent] = useState<PaymentIntent | null>(null);
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setStage('choose');
    setIntent(null);
    setBusy(false);
  };

  const start = async () => {
    setBusy(true);
    try {
      const res = await api<PaymentIntent>('/payments/initiate', { body: { bookingId: booking.id, provider } });
      setIntent(res);
      setStage('approve');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const approve = async () => {
    if (!intent) return;
    setBusy(true);
    try {
      await sleep(900);
      await api('/payments/confirm', { body: { paymentRef: intent.paymentRef } });
      setStage('done');
      qc.invalidateQueries({ queryKey: ['booking', booking.id] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    onClose();
    setTimeout(reset, 300);
  };

  return (
    <Modal open={open} onClose={close} dismissible={!busy}>
      <AnimatePresence mode="wait">
        {stage === 'choose' && (
          <motion.div key="choose" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
            <div className="mb-4 grid size-10 place-items-center rounded-full bg-accent-soft text-accent">
              <Wallet className="size-5" />
            </div>
            <h2 className="text-[19px] font-bold tracking-tight">Pay {rwf(booking.totalPrice)}</h2>
            <p className="mt-1 text-[14px] text-muted">
              For {booking.equipment?.title} · {fmtRange(booking.startDate, booking.endDate)}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'MOMO', name: 'MTN MoMo', dot: 'bg-[#ffcc00]' },
                  { id: 'AIRTEL', name: 'Airtel Money', dot: 'bg-[#e40000]' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  onClick={() => setProvider(p.id)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-xl border p-3.5 text-left text-[14px] font-medium transition-colors',
                    provider === p.id ? 'border-accent bg-accent-soft' : 'border-line hover:border-line-strong',
                  )}
                >
                  <span className={cn('size-3 rounded-full', p.dot)} /> {p.name}
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-surface-2 px-3.5 py-3 text-[13.5px] text-fg-2">
              <Smartphone className="size-4 text-muted" /> Prompt goes to <span className="font-medium text-fg">{local}</span>
            </div>
            <Button size="lg" className="mt-5 w-full" loading={busy} onClick={start}>
              Pay {rwf(booking.totalPrice)}
            </Button>
          </motion.div>
        )}
        {stage === 'approve' && (
          <motion.div key="approve" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="text-center">
            <div className="relative mx-auto grid size-20 place-items-center">
              <span className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-accent" />
              <span className="grid size-16 place-items-center rounded-2xl border border-line bg-surface shadow-card">
                <Smartphone className="size-7 text-accent" />
              </span>
            </div>
            <h2 className="mt-5 text-[19px] font-bold tracking-tight">Approve on your phone</h2>
            <p className="mx-auto mt-1.5 max-w-xs text-[14px] text-muted">
              Enter your {provider === 'MOMO' ? 'MoMo' : 'Airtel Money'} PIN on {local} to pay {rwf(intent?.amount ?? booking.totalPrice)}.
            </p>
            <p className="mt-4 text-[11px] text-faint">Ref {intent?.paymentRef.slice(0, 18)}…</p>
            <Button size="lg" className="mt-6 w-full" loading={busy} onClick={approve}>
              Simulate approval
            </Button>
            <p className="mt-2 text-[12px] text-faint">Sandbox: no prompt is sent and no money moves.</p>
          </motion.div>
        )}
        {stage === 'done' && (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15 }}
              className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft text-success"
            >
              <CircleCheck className="size-8" />
            </motion.div>
            <h2 className="mt-5 text-[19px] font-bold tracking-tight">Payment received</h2>
            <p className="mx-auto mt-1.5 max-w-xs text-[14px] text-muted">
              {booking.owner?.fullName ?? 'The owner'} has been notified. Pick up on {fmtCalendarDate(booking.startDate)}.
            </p>
            <Button size="lg" className="mt-6 w-full" onClick={close}>
              Done
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}

/* -------------------------------------------------------------- dispute */

function DisputeCard({ booking, isOpener }: { booking: Booking; isOpener: boolean }) {
  const disputeId = booking.dispute!.id;
  const dispute = useApiQuery<Dispute>(['dispute', disputeId], `/disputes/${disputeId}`);
  const [response, setResponse] = useState('');
  const respond = useAction(() => api(`/disputes/${disputeId}/respond`, { method: 'PATCH', body: { response } }), {
    success: 'Response sent to RentIt',
    invalidate: [['dispute', disputeId]],
  });
  const d = dispute.data;
  const meta = DISPUTE_STATUS[d?.status ?? booking.dispute!.status];

  return (
    <Card className="border-danger/25 p-5">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-[15px] font-bold">
          <Scale className="size-4 text-danger" /> Dispute
        </p>
        <Badge tone={meta.tone}>{meta.label}</Badge>
      </div>
      {!d ? (
        <Skeleton className="mt-4 h-16" />
      ) : (
        <div className="mt-4 flex flex-col gap-4 text-[14px]">
          <div>
            <p className="text-[12px] text-muted">
              Opened by {d.openedBy?.fullName ?? 'a party'} · {fmtDate(d.createdAt)}
            </p>
            <p className="mt-1 text-fg-2">{d.reason}</p>
          </div>
          {d.response && (
            <div className="rounded-xl bg-surface-2 p-3">
              <p className="text-[12px] text-muted">Response</p>
              <p className="mt-1 text-fg-2">{d.response}</p>
            </div>
          )}
          {d.resolution && (
            <div className="rounded-xl border border-success/25 bg-success-soft p-3">
              <p className="text-[12px] font-medium text-success">RentIt’s decision</p>
              <p className="mt-1 text-fg-2">{d.resolution}</p>
            </div>
          )}
          {!isOpener && d.status === 'OPEN' && !d.response && (
            <div>
              <Textarea value={response} onChange={(e) => setResponse(e.target.value)} placeholder="Share your side of what happened" maxLength={2000} />
              <Button className="mt-2" size="sm" disabled={!response.trim()} loading={respond.isPending} onClick={() => respond.mutate()}>
                Send response
              </Button>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

/* ----------------------------------------------------------------- page */

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const me = useMe();
  const booking = useApiQuery<Booking>(['booking', id], `/bookings/${id}`);
  const timeline = useApiQuery<TimelineEntry[]>(['booking', id, 'timeline'], `/bookings/${id}/timeline`);
  const myReviews = useApiQuery<Paginated<Review>>(['reviews', 'my'], '/reviews/my', { limit: 100 });

  const [confirm, setConfirm] = useState<Transition | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [extendOpen, setExtendOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reason, setReason] = useState('');
  const [newEnd, setNewEnd] = useState<Range>({ start: null, end: null });

  const invalidate = [['booking', id], ['bookings'], ['badge']];
  const transition = useAction((t: Transition) => api<Booking>(`/bookings/${id}/${t}`, { method: 'PATCH' }), {
    success: (_r, t) => TRANSITION_COPY[t].done,
    invalidate,
    onSuccess: () => setConfirm(null),
  });
  const review = useAction(
    () => api('/reviews', { body: { bookingId: id, rating, ...(comment.trim() ? { comment: comment.trim() } : {}) } }),
    { success: 'Thanks for the review!', invalidate: [['reviews'], ...invalidate], onSuccess: () => setReviewOpen(false) },
  );
  const dispute = useAction(() => api('/disputes', { body: { bookingId: id, reason: reason.trim() } }), {
    success: 'Dispute opened. RentIt will review both sides.',
    invalidate,
    onSuccess: () => setDisputeOpen(false),
  });
  const extend = useAction(() => api(`/bookings/${id}/extend`, { body: { newEndDate: toISODate(newEnd.start!) } }), {
    success: 'Booking extended',
    invalidate,
    onSuccess: () => setExtendOpen(false),
  });

  if (booking.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24 rounded-3xl" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-96 rounded-3xl" />
          <Skeleton className="h-72 rounded-3xl" />
        </div>
      </div>
    );
  }
  if (booking.isError || !booking.data) {
    return /not found|access/i.test(errorMessage(booking.error)) ? (
      <EmptyState title="Booking not found" body="It may belong to another account." action={<LinkButton href="/app/bookings">Your bookings</LinkButton>} />
    ) : (
      <ErrorState message={errorMessage(booking.error)} onRetry={() => booking.refetch()} />
    );
  }

  const b = booking.data;
  const asOwner = b.ownerId === me.id;
  const other = asOwner ? b.renter : b.owner;
  const days = rentalDays(b.startDate, b.endDate);
  const paid = b.paymentStatus === 'PAID';
  const reviewed = (myReviews.data?.data ?? []).some((r) => r.bookingId === b.id);
  const total = num(b.totalPrice);
  const commission = num(b.commissionAmount);
  const deposit = num(b.depositAmount);
  const canDispute = !b.dispute && ['PENDING', 'ACCEPTED', 'ONGOING', 'COMPLETED'].includes(b.status);
  const statusMeta = BOOKING_STATUS[b.status];

  let headline = statusMeta.hint;
  if (b.status === 'PENDING') headline = asOwner ? `${b.renter?.fullName ?? 'A renter'} wants to book this. Reply soon.` : `Waiting for ${b.owner?.fullName ?? 'the owner'} to reply.`;
  if (b.status === 'ACCEPTED') headline = paid ? (asOwner ? 'Paid. Hand over the equipment on pickup day.' : `Paid. Pick up on ${fmtCalendarDate(b.startDate)}.`) : asOwner ? `Accepted. Waiting for ${b.renter?.fullName ?? 'the renter'} to pay.` : 'Accepted! Pay to confirm your booking.';

  const actions: React.ReactNode[] = [];
  if (b.status === 'PENDING' && asOwner) {
    actions.push(
      <Button key="accept" size="lg" className="flex-1" onClick={() => setConfirm('accept')}>
        Accept
      </Button>,
      <Button key="reject" size="lg" variant="secondary" className="flex-1" onClick={() => setConfirm('reject')}>
        Decline
      </Button>,
    );
  }
  if (b.status === 'ACCEPTED' && !asOwner && !paid) {
    actions.push(
      <Button key="pay" size="lg" className="flex-1" onClick={() => setPayOpen(true)}>
        <Wallet className="size-4" /> Pay {rwf(total)}
      </Button>,
    );
  }
  if (b.status === 'ACCEPTED' && asOwner && paid) {
    actions.push(
      <Button key="start" size="lg" className="flex-1" onClick={() => setConfirm('start')}>
        <Handshake className="size-4" /> Confirm handover
      </Button>,
    );
  }
  if (b.status === 'ONGOING') {
    actions.push(
      <Button key="complete" size="lg" className="flex-1" onClick={() => setConfirm('complete')}>
        <Undo2 className="size-4" /> Mark as returned
      </Button>,
    );
  }
  if (b.status === 'COMPLETED' && !asOwner && !reviewed) {
    actions.push(
      <Button key="review" size="lg" className="flex-1" onClick={() => setReviewOpen(true)}>
        <Star className="size-4" /> Leave a review
      </Button>,
    );
  }

  return (
    <div>
      <Link href={asOwner ? '/app/owner/requests' : '/app/bookings'} className="mb-6 inline-flex items-center gap-1.5 text-[14px] text-fg-2 hover:text-fg">
        <ArrowLeft className="size-4" /> {asOwner ? 'Requests' : 'Bookings'}
      </Link>

      <div className="flex flex-wrap items-center gap-4">
        <EquipmentImage src={b.equipment?.images?.[0]} code={b.equipment?.category ?? 'OTHER'} className="size-16 rounded-2xl border border-line" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-faint">{shortRef(b.id)}</p>
          <h1 className="truncate text-[24px] font-light tracking-[-0.07em]">{b.equipment?.title}</h1>
        </div>
        <BookingStatusBadge status={b.status} />
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card className="overflow-hidden">
            <div className="p-5 sm:p-6">
              <p className="text-[18px] font-bold tracking-tight">{headline}</p>
              {actions.length > 0 && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
            </div>
            <div className="border-t border-line bg-surface-2/60 p-5 sm:p-6">
              <p className="mono-label mb-4 tracking-[-0.01em]">Live status</p>
              {timeline.isLoading ? <Skeleton className="h-32" /> : <Timeline entries={timeline.data ?? []} booking={b} />}
            </div>
          </Card>

          {b.dispute && <DisputeCard booking={b} isOpener={b.dispute.openedById === me.id} />}

          <Card className="p-5 sm:p-6">
            <h2 className="text-[16px] font-bold">Details</h2>
            <div className="mt-2 divide-y divide-line">
              <KeyValue label="Dates" value={`${fmtRange(b.startDate, b.endDate)} · ${pluralize(days, 'day')}`} />
              <KeyValue label="Quantity" value={pluralize(b.quantity, 'unit')} />
              <KeyValue
                label="Pickup"
                value={
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5 text-muted" /> {b.equipment?.location}
                  </span>
                }
              />
              <KeyValue label="Requested" value={fmtDate(b.createdAt)} />
            </div>
            {b.notes && (
              <div className="mt-4 rounded-xl bg-surface-2 p-3.5">
                <p className="text-[12px] text-muted">Note from the renter</p>
                <p className="mt-1 whitespace-pre-line text-[14px] text-fg-2">{b.notes}</p>
              </div>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-6 lg:sticky lg:top-8">
          {other && (
            <Card className="p-5">
              <p className="mono-label tracking-[-0.01em]">{asOwner ? 'Renter' : 'Owner'}</p>
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={other.fullName} src={other.profileImage} size={44} />
                <div className="min-w-0 flex-1">
                  <Link href={`/app/u/${other.id}`} className="block truncate text-[15px] font-bold hover:underline">
                    {other.fullName}
                  </Link>
                  {other.phone && <p className="text-[12.5px] text-muted">{displayPhone(other.phone)}</p>}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <LinkButton href={`/app/messages?with=${other.id}`} variant="secondary" size="sm">
                  <MessageCircle className="size-3.5" /> Message
                </LinkButton>
                {other.phone && (
                  <a href={`tel:+${other.phone}`} className="inline-flex h-8 items-center justify-center gap-2 rounded-lg border border-line bg-surface text-[13px] font-medium hover:bg-surface-2">
                    <Phone className="size-3.5" /> Call
                  </a>
                )}
              </div>
            </Card>
          )}

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold">Payment</h2>
              <Badge tone={PAYMENT_STATUS[b.paymentStatus].tone}>{PAYMENT_STATUS[b.paymentStatus].label}</Badge>
            </div>
            <div className="mt-2 divide-y divide-line">
              <KeyValue label={`${rwf(num(b.equipment?.pricePerDay))} × ${b.quantity} × ${pluralize(days, 'day')}`} value={rwf(total)} />
              {deposit > 0 && <KeyValue label="Refundable deposit" value={rwf(deposit)} />}
              {asOwner ? (
                <>
                  <KeyValue label="RentIt commission" value={`− ${rwf(commission)}`} />
                  <KeyValue label="Your payout" value={rwf(total - commission)} strong />
                </>
              ) : (
                <KeyValue label="Rental total" value={rwf(total)} strong />
              )}
            </div>
          </Card>

          <div className="flex flex-col gap-2">
            {!asOwner && ['ACCEPTED', 'ONGOING'].includes(b.status) && (
              <Button variant="secondary" onClick={() => setExtendOpen(true)}>
                <CalendarPlus className="size-4" /> Extend rental
              </Button>
            )}
            {['PENDING', 'ACCEPTED'].includes(b.status) && (
              <Button variant="outline-danger" onClick={() => setConfirm('cancel')}>
                {b.status === 'PENDING' && !asOwner ? 'Cancel request' : 'Cancel booking'}
              </Button>
            )}
            {canDispute && (
              <button onClick={() => setDisputeOpen(true)} className="mt-1 inline-flex items-center justify-center gap-1.5 text-[13px] text-muted hover:text-danger">
                <Flag className="size-3.5" /> Report a problem
              </button>
            )}
          </div>
        </div>
      </div>

      {confirm && (
        <ConfirmModal
          open
          onClose={() => setConfirm(null)}
          onConfirm={() => transition.mutate(confirm)}
          title={TRANSITION_COPY[confirm].title}
          description={TRANSITION_COPY[confirm].body}
          confirmLabel={TRANSITION_COPY[confirm].cta}
          tone={TRANSITION_COPY[confirm].danger ? 'danger' : 'primary'}
          loading={transition.isPending}
        />
      )}
      <PayModal booking={b} open={payOpen} onClose={() => setPayOpen(false)} />

      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        icon={<Star className="size-5" />}
        title={`How was ${b.equipment?.title ?? 'it'}?`}
        description={`Your review helps other hosts and rewards ${b.owner?.fullName ?? 'the owner'}.`}
        footer={
          <Button loading={review.isPending} onClick={() => review.mutate()}>
            Post review
          </Button>
        }
      >
        <div className="flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setRating(n)} aria-label={`${n} stars`} className="transition-transform active:scale-90">
              <Star className={cn('size-9', n <= rating ? 'fill-star text-star' : 'text-line-strong')} strokeWidth={1.4} />
            </button>
          ))}
        </div>
        <Textarea className="mt-5" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Condition, punctuality, setup…" maxLength={2000} />
      </Modal>

      <Modal
        open={disputeOpen}
        onClose={() => setDisputeOpen(false)}
        icon={<Flag className="size-5" />}
        title="Report a problem"
        description="Describe what went wrong. The other side can respond, then the RentIt team decides."
        footer={
          <Button variant="danger" disabled={reason.trim().length < 10} loading={dispute.isPending} onClick={() => dispute.mutate()}>
            Open dispute
          </Button>
        }
      >
        <Field hint="At least 10 characters.">
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Two of the speakers didn’t work on arrival." maxLength={2000} />
        </Field>
      </Modal>

      <Modal
        open={extendOpen}
        onClose={() => setExtendOpen(false)}
        icon={<CalendarPlus className="size-5" />}
        title="Extend your rental"
        description={`Currently ends ${fmtCalendarDate(b.endDate)}. Pick a new return date.`}
        footer={
          <Button disabled={!newEnd.start} loading={extend.isPending} onClick={() => extend.mutate()}>
            Extend{newEnd.start ? ` to ${fmtCalendarDate(newEnd.start)}` : ''}
          </Button>
        }
      >
        <Calendar mode="range" value={newEnd} onChange={(r) => setNewEnd({ start: r.start, end: null })} minDate={addDays(parseDay(b.endDate), 1)} />
      </Modal>
    </div>
  );
}
