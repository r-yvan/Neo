'use client';

import { Star, Trash } from 'lucide-react';
import { useState } from 'react';
import { PagedList, usePaged } from '@/components/app/admin-kit';
import { Button } from '@/components/ui/button';
import { Avatar, Stars } from '@/components/ui/display';
import { Card, PageHeader } from '@/components/ui/layout';
import { ConfirmModal } from '@/components/ui/overlay';
import { api } from '@/lib/api';
import { fmtDate } from '@/lib/format';
import { useAction } from '@/lib/queries';
import type { Review } from '@/lib/types';

export default function AdminReviews() {
  const paged = usePaged<Review>('reviews', '/admin/reviews');
  const [target, setTarget] = useState<Review | null>(null);
  const remove = useAction(() => api(`/admin/reviews/${target!.id}`, { method: 'DELETE' }), {
    success: 'Review removed',
    invalidate: [['admin', 'reviews']],
    onSuccess: () => setTarget(null),
  });

  return (
    <div>
      <PageHeader title="Reviews" description="Remove reviews that are abusive, fake or off-topic." />
      <PagedList paged={paged} empty={{ title: 'No reviews yet', icon: <Star className="size-6" /> }}>
        {(items) => (
          <div className="grid gap-3 md:grid-cols-2">
            {items.map((r) => (
              <Card key={r.id} className="flex flex-col p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={r.fromUser?.fullName} size={32} tone="soft" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium">
                      {r.fromUser?.fullName ?? 'Member'} <span className="font-normal text-muted">→ {r.toUser?.fullName ?? 'owner'}</span>
                    </p>
                    <p className="truncate text-[12px] text-muted">
                      {r.equipment?.title ? `${r.equipment.title} · ` : ''}
                      {fmtDate(r.createdAt)}
                    </p>
                  </div>
                  <Stars value={r.rating} size={12} />
                </div>
                <p className="mt-3 flex-1 text-[14px] leading-relaxed text-fg-2">{r.comment || <span className="text-faint">No comment</span>}</p>
                <Button variant="ghost" size="sm" className="mt-3 self-end text-danger" onClick={() => setTarget(r)}>
                  <Trash className="size-3.5" /> Remove
                </Button>
              </Card>
            ))}
          </div>
        )}
      </PagedList>
      <ConfirmModal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        onConfirm={() => remove.mutate()}
        title="Remove this review?"
        description="The owner’s rating is recalculated without it."
        confirmLabel="Remove review"
        tone="danger"
        loading={remove.isPending}
      />
    </div>
  );
}
