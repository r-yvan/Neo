'use client';

import { Boxes, Check, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { PagedList, SearchBox, usePaged } from '@/components/app/admin-kit';
import { EquipmentImage } from '@/components/app/equipment-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/display';
import { Card, PageHeader } from '@/components/ui/layout';
import { api } from '@/lib/api';
import { category } from '@/lib/categories';
import { displayPhone, fmtDate, rwf } from '@/lib/format';
import { useAction } from '@/lib/queries';
import type { Equipment } from '@/lib/types';

export default function AdminListings() {
  const [search, setSearch] = useState('');
  const paged = usePaged<Equipment>('equipment', '/admin/equipment', { search });
  const act = useAction(({ id, action }: { id: string; action: 'approve' | 'reject' }) => api(`/admin/equipment/${id}/${action}`, { method: 'PATCH' }), {
    success: (_r, v) => (v.action === 'approve' ? 'Listing approved' : 'Listing hidden'),
    invalidate: [['admin', 'equipment'], ['equipment']],
  });

  return (
    <div>
      <PageHeader title="Listings" description="Approve new listings or hide ones that break the rules." actions={<SearchBox value={search} onChange={setSearch} placeholder="Search listings" />} />
      <PagedList paged={paged} empty={{ title: 'No listings found', icon: <Boxes className="size-6" /> }}>
        {(items) => (
          <Card className="divide-y divide-line overflow-hidden">
            {items.map((e) => (
              <div key={e.id} className="flex flex-wrap items-center gap-4 px-4 py-3.5 sm:px-5">
                <EquipmentImage src={e.images?.[0]} code={e.category} className="size-14 shrink-0 rounded-xl" />
                <div className="min-w-[200px] flex-1">
                  <Link href={`/app/equipment/${e.id}`} className="text-[14.5px] font-medium hover:underline">
                    {e.title}
                  </Link>
                  <p className="text-[12.5px] text-muted">
                    {category(e.category).label} · {rwf(e.pricePerDay)}/day · {e.location}
                  </p>
                  <p className="text-[12px] text-faint">
                    {e.owner?.fullName}
                    {e.owner?.phone ? ` · ${displayPhone(e.owner.phone)}` : ''} · {e.createdAt ? fmtDate(e.createdAt) : ''}
                  </p>
                </div>
                {e.isApproved ? <Badge tone="success">Approved</Badge> : <Badge tone="warning">Hidden</Badge>}
                <div className="flex gap-1.5">
                  {e.isApproved ? (
                    <Button size="sm" variant="outline-danger" onClick={() => act.mutate({ id: e.id, action: 'reject' })}>
                      <X className="size-3.5" /> Hide
                    </Button>
                  ) : (
                    <Button size="sm" onClick={() => act.mutate({ id: e.id, action: 'approve' })}>
                      <Check className="size-3.5" /> Approve
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </Card>
        )}
      </PagedList>
    </div>
  );
}
