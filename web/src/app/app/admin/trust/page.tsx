'use client';

import { Flag, Scale } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { PagedList, usePaged } from '@/components/app/admin-kit';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/display';
import { Field, Textarea } from '@/components/ui/form';
import { Card, PageHeader, Segmented } from '@/components/ui/layout';
import { Modal } from '@/components/ui/overlay';
import { api } from '@/lib/api';
import { fmtDate } from '@/lib/format';
import { useAction } from '@/lib/queries';
import { DISPUTE_STATUS, REPORT_STATUS } from '@/lib/status';
import type { Dispute, DisputeStatus, Report, ReportStatus } from '@/lib/types';

function Reports() {
  const paged = usePaged<Report>('reports', '/admin/reports');
  const [target, setTarget] = useState<{ report: Report; status: ReportStatus } | null>(null);
  const [note, setNote] = useState('');
  const resolve = useAction(
    () => api(`/admin/reports/${target!.report.id}`, { method: 'PATCH', body: { status: target!.status, ...(note.trim() ? { note: note.trim() } : {}) } }),
    {
      success: (_r) => (target?.status === 'RESOLVED' ? 'Report resolved' : 'Report dismissed'),
      invalidate: [['admin', 'reports'], ['admin', 'dashboard']],
      onSuccess: () => {
        setTarget(null);
        setNote('');
      },
    },
  );

  return (
    <>
      <PagedList paged={paged} empty={{ title: 'No reports', body: 'Nothing has been flagged. Quiet is good.', icon: <Flag className="size-6" /> }}>
        {(items) => (
          <div className="flex flex-col gap-3">
            {items.map((r) => (
              <Card key={r.id} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{r.targetType.toLowerCase()}</Badge>
                      <Badge tone={REPORT_STATUS[r.status].tone}>{REPORT_STATUS[r.status].label}</Badge>
                      <span className="text-[12px] text-faint">
                        {fmtDate(r.createdAt)} · by {r.reporter?.fullName ?? 'a member'}
                      </span>
                    </div>
                    <p className="mt-2 text-[15px] font-medium">{r.reason}</p>
                    {r.details && <p className="mt-1 text-[13.5px] leading-relaxed text-muted">{r.details}</p>}
                    <p className="mt-1 text-[11px] text-faint">target {r.targetId}</p>
                  </div>
                  {r.status === 'OPEN' && (
                    <div className="flex gap-1.5">
                      <Button size="sm" onClick={() => setTarget({ report: r, status: 'RESOLVED' })}>
                        Resolve
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => setTarget({ report: r, status: 'DISMISSED' })}>
                        Dismiss
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </PagedList>
      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={target?.status === 'RESOLVED' ? 'Resolve report' : 'Dismiss report'}
        description={target?.report.reason}
        footer={
          <Button loading={resolve.isPending} onClick={() => resolve.mutate()}>
            {target?.status === 'RESOLVED' ? 'Mark resolved' : 'Dismiss'}
          </Button>
        }
      >
        <Field label="Internal note" optional>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="What was done" maxLength={2000} />
        </Field>
      </Modal>
    </>
  );
}

function Disputes() {
  const paged = usePaged<Dispute>('disputes', '/admin/disputes');
  const [target, setTarget] = useState<Dispute | null>(null);
  const [status, setStatus] = useState<DisputeStatus>('RESOLVED');
  const [resolution, setResolution] = useState('');
  const decide = useAction(() => api(`/admin/disputes/${target!.id}`, { method: 'PATCH', body: { status, resolution: resolution.trim() } }), {
    success: 'Decision recorded. Both sides are notified.',
    invalidate: [['admin', 'disputes'], ['admin', 'dashboard']],
    onSuccess: () => {
      setTarget(null);
      setResolution('');
    },
  });

  return (
    <>
      <PagedList paged={paged} empty={{ title: 'No disputes', body: 'Every booking is going smoothly.', icon: <Scale className="size-6" /> }}>
        {(items) => (
          <div className="flex flex-col gap-3">
            {items.map((d) => (
              <Card key={d.id} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={DISPUTE_STATUS[d.status].tone}>{DISPUTE_STATUS[d.status].label}</Badge>
                      <span className="text-[12px] text-faint">
                        {d.booking?.equipment?.title ?? 'Booking'} · {d.booking?.renter?.fullName ?? '—'} ↔ {d.booking?.owner?.fullName ?? '—'} · {fmtDate(d.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2 text-[13px] text-muted">Opened by {d.openedBy?.fullName ?? 'a party'}</p>
                    <p className="mt-0.5 text-[15px]">{d.reason}</p>
                    {d.response && (
                      <p className="mt-2 rounded-xl bg-surface-2 p-3 text-[13.5px] text-fg-2">
                        <span className="font-medium">Response: </span>
                        {d.response}
                      </p>
                    )}
                    {d.resolution && (
                      <p className="mt-2 rounded-xl bg-success-soft p-3 text-[13.5px] text-fg-2">
                        <span className="font-medium text-success">Decision: </span>
                        {d.resolution}
                      </p>
                    )}
                  </div>
                  {(d.status === 'OPEN' || d.status === 'IN_REVIEW') && (
                    <Button size="sm" onClick={() => setTarget(d)}>
                      Decide
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </PagedList>
      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        icon={<Scale className="size-5" />}
        title="Record a decision"
        description="Both parties see this decision on the booking."
        footer={
          <Button disabled={resolution.trim().length < 5} loading={decide.isPending} onClick={() => decide.mutate()}>
            Save decision
          </Button>
        }
      >
        <Segmented
          value={status}
          onChange={setStatus}
          options={[
            { value: 'RESOLVED', label: 'Resolved' },
            { value: 'CLOSED', label: 'Closed' },
          ]}
          size="sm"
        />
        <Field label="Decision" className="mt-4">
          <Textarea value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder="e.g. Deposit refunded in full to the renter." maxLength={2000} />
        </Field>
      </Modal>
    </>
  );
}

function TrustInner() {
  const params = useSearchParams();
  const [tab, setTab] = useState<'reports' | 'disputes'>(params.get('tab') === 'disputes' ? 'disputes' : 'reports');
  return (
    <div>
      <PageHeader
        title="Trust & safety"
        description="Reports from members and disputes on bookings."
        actions={
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: 'reports', label: 'Reports' },
              { value: 'disputes', label: 'Disputes' },
            ]}
          />
        }
      />
      {tab === 'reports' ? <Reports /> : <Disputes />}
    </div>
  );
}

export default function AdminTrust() {
  return (
    <Suspense>
      <TrustInner />
    </Suspense>
  );
}
