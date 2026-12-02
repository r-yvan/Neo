'use client';

import { BadgeCheck, CalendarDays, MessageCircle, Store } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { EquipmentCard, EquipmentCardSkeleton } from '@/components/app/equipment-card';
import { Button } from '@/components/ui/button';
import { Avatar, Badge, EmptyState, ErrorState, Skeleton, Stars } from '@/components/ui/display';
import { Card } from '@/components/ui/layout';
import { errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { fmtDate, pluralize } from '@/lib/format';
import { useApiQuery, useFavorites } from '@/lib/queries';
import type { Equipment, Paginated, PublicProfile, Review } from '@/lib/types';

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const favorites = useFavorites();
  const profile = useApiQuery<PublicProfile>(['user', id], `/users/${id}`);
  const listings = useApiQuery<Paginated<Equipment>>(['user', id, 'equipment'], `/users/${id}/equipment`, { limit: 24 });
  const reviews = useApiQuery<Paginated<Review>>(['reviews', 'user', id], `/reviews/user/${id}`, { limit: 20 });

  if (profile.isLoading) return <Skeleton className="h-48 rounded-3xl" />;
  if (profile.isError || !profile.data) return <ErrorState message={errorMessage(profile.error)} onRetry={() => profile.refetch()} />;

  const p = profile.data;
  const isMe = user?.id === p.id;
  const items = listings.data?.data ?? [];

  return (
    <div>
      <Card className="relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)] opacity-40 blur-2xl" />
        <div className="relative flex flex-wrap items-center gap-5">
          <Avatar name={p.fullName} src={p.profileImage} size={76} />
          <div className="min-w-0 flex-1">
            <h1 className="flex items-center gap-2 text-[24px] font-light tracking-[-0.07em]">
              {p.fullName} <BadgeCheck className="size-6 text-success" />
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[13.5px] text-muted">
              {p.roles.includes('OWNER') && (
                <Badge tone="accent">
                  <Store className="size-3.5" /> Owner
                </Badge>
              )}
              {p.totalReviews > 0 ? (
                <span className="inline-flex items-center gap-1.5">
                  <Stars value={p.averageRating} size={13} /> {p.averageRating.toFixed(1)} · {pluralize(p.totalReviews, 'review')}
                </span>
              ) : (
                <span>No reviews yet</span>
              )}
              {p.createdAt && (
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-3.5" /> Joined {fmtDate(p.createdAt)}
                </span>
              )}
            </div>
          </div>
          {!isMe && (
            <Button onClick={() => (user ? router.push(`/app/messages?with=${p.id}`) : router.push(`/sign-in?next=/app/u/${p.id}`))}>
              <MessageCircle className="size-4" /> Message
            </Button>
          )}
        </div>
      </Card>

      <section className="mt-10">
        <h2 className="mb-4 text-[18px] font-bold tracking-tight">
          Listings <span className="font-normal text-muted">{listings.data?.meta.total ?? ''}</span>
        </h2>
        {listings.isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <EquipmentCardSkeleton key={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState icon={<Store className="size-6" />} title="No active listings" body={isMe ? 'Your live listings will show here.' : 'Check back soon.'} />
        ) : (
          <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <EquipmentCard
                key={item.id}
                item={{ ...item, owner: undefined }}
                saved={favorites.ids.has(item.id)}
                onToggleSave={user && !isMe ? () => favorites.toggle(item.id) : undefined}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-[18px] font-bold tracking-tight">Reviews</h2>
        {(reviews.data?.data.length ?? 0) === 0 ? (
          <p className="rounded-2xl border border-dashed border-line-strong p-5 text-[14px] text-muted">No reviews yet.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {reviews.data!.data.map((r) => (
              <Card key={r.id} className="p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={r.fromUser?.fullName} src={r.fromUser?.profileImage} size={32} tone="soft" />
                  <div className="flex-1">
                    <p className="text-[14px] font-medium">{r.fromUser?.fullName}</p>
                    <p className="text-[12px] text-muted">
                      {r.equipment?.title ? `${r.equipment.title} · ` : ''}
                      {fmtDate(r.createdAt)}
                    </p>
                  </div>
                  <Stars value={r.rating} size={12} />
                </div>
                {r.comment && <p className="mt-3 text-[14px] leading-relaxed text-fg-2">{r.comment}</p>}
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
