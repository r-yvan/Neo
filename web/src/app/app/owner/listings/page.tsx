'use client';

import { Pencil, Plus, Store } from 'lucide-react';
import { EquipmentCard, EquipmentCardSkeleton, isBoostActive } from '@/components/app/equipment-card';
import { LinkButton } from '@/components/ui/button';
import { Badge, EmptyState, ErrorState } from '@/components/ui/display';
import { PageHeader } from '@/components/ui/layout';
import { errorMessage } from '@/lib/api';
import { fmtDate } from '@/lib/format';
import { useApiQuery } from '@/lib/queries';
import type { Equipment, Paginated } from '@/lib/types';

export default function ListingsPage() {
  const query = useApiQuery<Paginated<Equipment>>(['equipment', 'my'], '/equipment/my', { limit: 60 });
  const items = query.data?.data ?? [];

  return (
    <div>
      <PageHeader
        eyebrow="Lending"
        title="Listings"
        description="Everything you rent out. Keep photos and blocked dates fresh to get booked more."
        actions={
          <LinkButton href="/app/owner/listings/new">
            <Plus className="size-4" /> New listing
          </LinkButton>
        }
      />
      {query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : query.isLoading ? (
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <EquipmentCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Store className="size-6" />}
          title="List your first item"
          body="Chairs, a tent, a speaker: whatever sits idle between events. It takes about two minutes."
          action={
            <LinkButton href="/app/owner/listings/new">
              <Plus className="size-4" /> New listing
            </LinkButton>
          }
        />
      ) : (
        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <EquipmentCard
              key={item.id}
              item={{ ...item, owner: undefined }}
              href={`/app/owner/listings/${item.id}`}
              footer={
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {!item.isApproved ? (
                      <Badge tone="warning">In review</Badge>
                    ) : item.isAvailable ? (
                      <Badge tone="success" dot>
                        Live
                      </Badge>
                    ) : (
                      <Badge>Paused</Badge>
                    )}
                    {isBoostActive(item) && item.boostedUntil && <Badge tone="accent">Featured to {fmtDate(item.boostedUntil)}</Badge>}
                  </div>
                  <LinkButton href={`/app/owner/listings/${item.id}`} size="sm" variant="ghost">
                    <Pencil className="size-3.5" /> Manage
                  </LinkButton>
                </div>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
