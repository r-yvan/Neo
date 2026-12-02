'use client';

import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CalendarCheck, CheckCheck, MessageCircle, Scale, Star, Trash, Wallet, type LucideIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/display';
import { PageHeader } from '@/components/ui/layout';
import { api, errorMessage } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import { useAction } from '@/lib/queries';
import type { AppNotification, NotificationType, Paginated } from '@/lib/types';
import { cn } from '@/lib/utils';

const ICON: Record<NotificationType, LucideIcon> = {
  BOOKING: CalendarCheck,
  PAYMENT: Wallet,
  CHAT: MessageCircle,
  REVIEW: Star,
  SYSTEM: Bell,
  DISPUTE: Scale,
};

export default function InboxPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const query = useInfiniteQuery({
    queryKey: ['notifications'],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => api<Paginated<AppNotification>>('/notifications', { query: { page: pageParam, limit: 20 }, signal }),
    getNextPageParam: (last) => (last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined),
  });
  const items = query.data?.pages.flatMap((p) => p.data) ?? [];
  const unread = items.filter((n) => !n.isRead).length;

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['notifications'] });
    qc.invalidateQueries({ queryKey: ['badge', 'inbox'] });
  };
  const readAll = useAction(() => api('/notifications/read-all', { method: 'PATCH' }), { success: 'All caught up', onSuccess: refresh });
  const remove = useAction((id: string) => api(`/notifications/${id}`, { method: 'DELETE' }), { onSuccess: refresh });

  const openNotification = async (n: AppNotification) => {
    if (!n.isRead) {
      void api(`/notifications/${n.id}/read`, { method: 'PATCH' }).then(refresh).catch(() => {});
    }
    const data = n.data ?? {};
    if (typeof data.bookingId === 'string') router.push(`/app/bookings/${data.bookingId}`);
    else if (n.type === 'CHAT' && typeof data.senderId === 'string') router.push(`/app/messages?with=${data.senderId}`);
  };

  return (
    <div>
      <PageHeader
        title="Inbox"
        description={unread ? `${unread} unread` : 'Booking updates, payments and messages, in one place.'}
        actions={
          unread > 0 ? (
            <Button variant="secondary" size="sm" loading={readAll.isPending} onClick={() => readAll.mutate()}>
              <CheckCheck className="size-4" /> Mark all read
            </Button>
          ) : undefined
        }
      />
      {query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : query.isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-[76px] rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon={<Bell className="size-6" />} title="You’re all caught up" body="We’ll let you know when something needs your attention." />
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((n) => {
            const Icon = ICON[n.type] ?? Bell;
            return (
              <li key={n.id} className="group relative">
                <button
                  onClick={() => openNotification(n)}
                  className={cn(
                    'flex w-full items-start gap-3.5 rounded-2xl border p-4 pr-12 text-left transition-colors',
                    n.isRead ? 'border-line bg-surface hover:bg-surface-2' : 'border-accent/20 bg-accent-softer hover:bg-accent-soft',
                  )}
                >
                  <span className={cn('grid size-9 shrink-0 place-items-center rounded-full', n.isRead ? 'bg-surface-3 text-fg-2' : 'bg-accent text-white')}>
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="flex items-center gap-2 text-[14.5px] font-medium">
                        {!n.isRead && <span className="size-1.5 rounded-full bg-accent" />}
                        {n.title}
                      </p>
                      <span className="shrink-0 text-[11.5px] text-faint">{timeAgo(n.createdAt)}</span>
                    </div>
                    <p className="mt-0.5 text-[13.5px] leading-relaxed text-muted">{n.body}</p>
                  </div>
                </button>
                <button
                  onClick={() => remove.mutate(n.id)}
                  className="absolute right-3 top-3 grid size-8 place-items-center rounded-full text-faint opacity-0 transition hover:bg-surface-3 hover:text-danger group-hover:opacity-100"
                  aria-label="Delete notification"
                >
                  <Trash className="size-3.5" />
                </button>
              </li>
            );
          })}
          {query.hasNextPage && (
            <Button variant="secondary" className="mx-auto mt-4" loading={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>
              Show more
            </Button>
          )}
        </ul>
      )}
    </div>
  );
}
