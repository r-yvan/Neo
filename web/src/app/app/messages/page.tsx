'use client';

import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, MessageCircle, Search, Send } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Avatar, EmptyState, Skeleton, Spinner } from '@/components/ui/display';
import { api, errorMessage } from '@/lib/api';
import { useMe } from '@/lib/auth';
import { fmtTime, sameDay, timeAgo } from '@/lib/format';
import { useApiQuery } from '@/lib/queries';
import type { Conversation, Message, Paginated, PublicProfile } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

function dayLabel(d: Date) {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (sameDay(d, today)) return 'Today';
  if (sameDay(d, yesterday)) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
}

function Thread({ userId, onBack }: { userId: string; onBack: () => void }) {
  const me = useMe();
  const qc = useQueryClient();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const profile = useApiQuery<PublicProfile>(['user', userId], `/users/${userId}`);
  const thread = useApiQuery<Paginated<Message>>(['messages', userId], `/chat/conversations/${userId}`, { limit: 60 }, {
    refetchInterval: 5000,
  });
  const messages = useMemo(() => [...(thread.data?.data ?? [])].reverse(), [thread.data]);
  const unread = messages.some((m) => m.senderId === userId && !m.isRead);

  useEffect(() => {
    if (!unread) return;
    void api(`/chat/conversations/${userId}/read`, { method: 'PATCH' })
      .then(() => {
        qc.invalidateQueries({ queryKey: ['conversations'] });
        qc.invalidateQueries({ queryKey: ['badge', 'chat'] });
      })
      .catch(() => {});
  }, [unread, userId, qc]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  const send = async () => {
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      await api('/chat/send', { body: { receiverId: userId, content } });
      setText('');
      await qc.invalidateQueries({ queryKey: ['messages', userId] });
      qc.invalidateQueries({ queryKey: ['conversations'] });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const name = profile.data?.fullName ?? 'Conversation';

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-4">
        <button onClick={onBack} className="grid size-8 place-items-center rounded-full hover:bg-surface-3 md:hidden" aria-label="Back to conversations">
          <ArrowLeft className="size-4" />
        </button>
        <Avatar name={name} src={profile.data?.profileImage} size={36} />
        <div className="min-w-0 flex-1">
          <Link href={`/app/u/${userId}`} className="block truncate text-[15px] font-bold hover:underline">
            {name}
          </Link>
          <p className="text-[12px] text-muted">{profile.data?.roles.includes('OWNER') ? 'Equipment owner' : 'RentIt member'}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5">
        {thread.isLoading ? (
          <div className="grid h-full place-items-center">
            <Spinner />
          </div>
        ) : messages.length === 0 ? (
          <div className="grid h-full place-items-center text-center">
            <div>
              <p className="text-[15px] font-bold">Say hello to {name.split(' ')[0]}</p>
              <p className="mt-1 text-[13.5px] text-muted">Ask about sizes, setup or pickup times.</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {messages.map((m, i) => {
              const mine = m.senderId === me.id;
              const date = new Date(m.createdAt);
              const prev = messages[i - 1];
              const newDay = !prev || !sameDay(new Date(prev.createdAt), date);
              return (
                <div key={m.id}>
                  {newDay && (
                    <p className="my-4 text-center text-[10.5px] tracking-[-0.01em] text-faint">{dayLabel(date)}</p>
                  )}
                  <div className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
                    <div
                      className={cn(
                        'max-w-[78%] rounded-2xl px-3.5 py-2 text-[14.5px] leading-relaxed',
                        mine ? 'rounded-br-md bg-accent text-white' : 'rounded-bl-md bg-surface-3 text-fg',
                      )}
                    >
                      <p className="whitespace-pre-wrap break-words">{m.content}</p>
                      <p className={cn('mt-0.5 text-right text-[10.5px]', mine ? 'text-white/70' : 'text-faint')}>
                        {fmtTime(m.createdAt)}
                        {mine && (m.isRead ? ' · Read' : '')}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <form
        className="flex shrink-0 items-end gap-2 border-t border-line p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
          rows={1}
          placeholder="Write a message…"
          className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[14.5px] outline-none focus:border-accent focus:shadow-[0_0_0_4px_var(--accent-soft)]"
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-white transition hover:bg-accent-strong disabled:opacity-40"
          aria-label="Send"
        >
          {sending ? <Spinner className="size-4 text-white" /> : <Send className="size-4" />}
        </button>
      </form>
    </div>
  );
}

function MessagesInner() {
  const router = useRouter();
  const params = useSearchParams();
  const active = params.get('with');
  const me = useMe();
  const [filter, setFilter] = useState('');
  const conversations = useApiQuery<Conversation[]>(['conversations'], '/chat/conversations', undefined, { refetchInterval: 10_000 });
  const list = (conversations.data ?? []).filter((c) => c.user.fullName.toLowerCase().includes(filter.toLowerCase()));

  const open = (id: string | null) => router.replace(id ? `/app/messages?with=${id}` : '/app/messages', { scroll: false });

  return (
    <div>
      <h1 className="mb-6 text-[24px] font-light tracking-[-0.07em] sm:text-[27px]">Messages</h1>
      <div className="grid h-[calc(100dvh-220px)] min-h-[480px] overflow-hidden rounded-3xl border border-line bg-surface shadow-card md:grid-cols-[300px_1fr]">
        <div className={cn('flex min-h-0 flex-col border-line md:border-r', active && 'max-md:hidden')}>
          <div className="border-b border-line p-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search people"
                className="h-10 w-full rounded-full bg-surface-3 pl-9 pr-3 text-[14px] outline-none placeholder:text-faint"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {conversations.isLoading ? (
              Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="mb-2 h-16 rounded-xl" />)
            ) : list.length === 0 ? (
              <p className="p-6 text-center text-[13.5px] text-muted">
                {filter ? 'No one by that name.' : 'No conversations yet. Message an owner from any listing.'}
              </p>
            ) : (
              list.map((c) => (
                <button
                  key={c.user.id}
                  onClick={() => open(c.user.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors',
                    active === c.user.id ? 'bg-surface-3' : 'hover:bg-surface-2',
                  )}
                >
                  <Avatar name={c.user.fullName} src={c.user.profileImage} size={42} tone="soft" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-[14px] font-medium">{c.user.fullName}</p>
                      <span className="shrink-0 text-[11px] text-faint">{timeAgo(c.lastMessage.createdAt)}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2">
                      <p className={cn('flex-1 truncate text-[13px]', c.unreadCount ? 'font-medium text-fg' : 'text-muted')}>
                        {c.lastMessage.senderId === me.id && 'You: '}
                        {c.lastMessage.content}
                      </p>
                      {c.unreadCount > 0 && (
                        <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10.5px] font-bold text-white">
                          {c.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
        <div className={cn('min-h-0', !active && 'max-md:hidden')}>
          {active ? (
            <Thread key={active} userId={active} onBack={() => open(null)} />
          ) : (
            <div className="grid h-full place-items-center p-8">
              <EmptyState
                className="border-0 bg-transparent"
                icon={<MessageCircle className="size-6" />}
                title="Pick a conversation"
                body="Chat with owners and renters about sizes, setup and pickup. Messages refresh on their own."
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense>
      <MessagesInner />
    </Suspense>
  );
}
