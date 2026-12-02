'use client';

import { BadgeCheck, Ban, Undo2, Users } from 'lucide-react';
import { useState } from 'react';
import { PagedList, SearchBox, usePaged } from '@/components/app/admin-kit';
import { Button } from '@/components/ui/button';
import { Avatar, Badge } from '@/components/ui/display';
import { Card, PageHeader } from '@/components/ui/layout';
import { ConfirmModal } from '@/components/ui/overlay';
import { api } from '@/lib/api';
import { displayPhone, fmtDate } from '@/lib/format';
import { useAction } from '@/lib/queries';
import type { User } from '@/lib/types';

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const paged = usePaged<User>('users', '/admin/users', { search });
  const [banTarget, setBanTarget] = useState<User | null>(null);
  const act = useAction(({ id, action }: { id: string; action: 'verify' | 'ban' | 'unban' }) => api(`/admin/users/${id}/${action}`, { method: 'PATCH' }), {
    success: (_r, v) => (v.action === 'verify' ? 'User verified' : v.action === 'ban' ? 'User banned' : 'User restored'),
    invalidate: [['admin', 'users'], ['admin', 'dashboard']],
    onSuccess: () => setBanTarget(null),
  });

  return (
    <div>
      <PageHeader title="Users" description="Verify members, and ban or restore accounts." actions={<SearchBox value={search} onChange={setSearch} placeholder="Name, phone or email" />} />
      <PagedList paged={paged} empty={{ title: 'No users found', icon: <Users className="size-6" /> }}>
        {(users) => (
          <Card className="divide-y divide-line overflow-hidden">
            {users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center gap-4 px-4 py-3.5 sm:px-5">
                <Avatar name={u.fullName} src={u.profileImage} size={38} tone="soft" />
                <div className="min-w-[180px] flex-1">
                  <p className="flex items-center gap-1.5 text-[14.5px] font-medium">
                    {u.fullName} {u.isVerified && <BadgeCheck className="size-4 text-success" />}
                  </p>
                  <p className="text-[12.5px] text-muted">
                    {displayPhone(u.phone)}
                    {u.email ? ` · ${u.email}` : ''} · joined {u.createdAt ? fmtDate(u.createdAt) : '—'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {u.roles.map((r) => (
                    <Badge key={r} tone={r === 'ADMIN' ? 'accent' : 'neutral'}>
                      {r.charAt(0) + r.slice(1).toLowerCase()}
                    </Badge>
                  ))}
                  {u.isBanned && <Badge tone="danger">Banned</Badge>}
                </div>
                <div className="flex gap-1.5">
                  {!u.isVerified && (
                    <Button size="sm" variant="secondary" onClick={() => act.mutate({ id: u.id, action: 'verify' })}>
                      <BadgeCheck className="size-3.5" /> Verify
                    </Button>
                  )}
                  {u.isBanned ? (
                    <Button size="sm" variant="secondary" onClick={() => act.mutate({ id: u.id, action: 'unban' })}>
                      <Undo2 className="size-3.5" /> Restore
                    </Button>
                  ) : (
                    !u.roles.includes('ADMIN') && (
                      <Button size="sm" variant="outline-danger" onClick={() => setBanTarget(u)}>
                        <Ban className="size-3.5" /> Ban
                      </Button>
                    )
                  )}
                </div>
              </div>
            ))}
          </Card>
        )}
      </PagedList>
      <ConfirmModal
        open={Boolean(banTarget)}
        onClose={() => setBanTarget(null)}
        onConfirm={() => banTarget && act.mutate({ id: banTarget.id, action: 'ban' })}
        title={`Ban ${banTarget?.fullName ?? 'this user'}?`}
        description="They’ll be signed out and hidden from the marketplace until restored."
        confirmLabel="Ban user"
        tone="danger"
        loading={act.isPending}
      />
    </div>
  );
}
