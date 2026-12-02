'use client';

import { Flag, Mail, MessageCircle, Phone } from 'lucide-react';
import { Badge, Skeleton } from '@/components/ui/display';
import { Card, PageHeader } from '@/components/ui/layout';
import { fmtDate } from '@/lib/format';
import { useApiQuery, useConfig } from '@/lib/queries';
import { REPORT_STATUS } from '@/lib/status';
import type { Paginated, Report } from '@/lib/types';

const TIPS = [
  ['A booking went wrong', 'Open it from Bookings and choose “Report a problem”. The other side can respond, and RentIt decides.'],
  ['I paid but the owner hasn’t replied', 'Message them from the booking. If there’s no answer before pickup, open a dispute.'],
  ['How do withdrawals work?', 'Owners request a withdrawal to MoMo or Airtel Money from Lending → Overview.'],
  ['Can I change my dates?', 'Ask the owner first, then use “Extend rental” on an accepted or ongoing booking.'],
];

export default function HelpPage() {
  const config = useConfig();
  const reports = useApiQuery<Paginated<Report>>(['reports', 'my'], '/reports/my', { limit: 20 });
  const support = config.data?.support;
  const whatsapp = support?.whatsapp?.replace(/\D/g, '');

  return (
    <div>
      <PageHeader title="Help" description="For a specific booking, open it from Bookings and choose “Report a problem”." />
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <Card className="p-6">
          <h2 className="text-[17px] font-bold">Contact support</h2>
          <p className="mt-1 text-[14px] text-muted">We usually reply within a few hours, 7 days a week.</p>
          <div className="mt-5 flex flex-col gap-2">
            {!support ? (
              <Skeleton className="h-36" />
            ) : (
              [
                support.phone && { href: `tel:${support.phone.replace(/\s/g, '')}`, icon: Phone, label: 'Call us', value: support.phone },
                whatsapp && { href: `https://wa.me/${whatsapp}`, icon: MessageCircle, label: 'WhatsApp', value: support.whatsapp },
                support.email && { href: `mailto:${support.email}`, icon: Mail, label: 'Email', value: support.email },
              ]
                .filter(Boolean)
                .map((c) => {
                  const item = c as { href: string; icon: typeof Phone; label: string; value: string };
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      className="flex items-center gap-3 rounded-xl border border-line p-3.5 transition-colors hover:border-line-strong hover:bg-surface-2"
                    >
                      <span className="grid size-9 place-items-center rounded-full bg-accent-soft text-accent">
                        <Icon className="size-4" />
                      </span>
                      <span className="flex-1 text-[14px] font-medium">{item.label}</span>
                      <span className="text-[13px] text-muted">{item.value}</span>
                    </a>
                  );
                })
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-[17px] font-bold">Your reports</h2>
          {reports.isLoading ? (
            <Skeleton className="mt-4 h-24" />
          ) : (reports.data?.data.length ?? 0) === 0 ? (
            <p className="mt-2 text-[14px] text-muted">No reports yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {reports.data!.data.map((r) => (
                <li key={r.id} className="flex items-center gap-3 py-3">
                  <Flag className="size-4 shrink-0 text-muted" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium">{r.reason}</p>
                    <p className="text-[12px] text-muted">
                      {r.targetType.toLowerCase()} · {fmtDate(r.createdAt)}
                    </p>
                  </div>
                  <Badge tone={REPORT_STATUS[r.status].tone}>{REPORT_STATUS[r.status].label}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <h2 className="mb-3 mt-10 text-[17px] font-bold">Quick answers</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {TIPS.map(([q, a]) => (
          <Card key={q} className="p-5">
            <p className="text-[14.5px] font-medium">{q}</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{a}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
