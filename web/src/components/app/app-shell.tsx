'use client';

import {
  Banknote,
  Bell,
  Boxes,
  CalendarCheck,
  CircleQuestionMark,
  Compass,
  Heart,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  MessageCircle,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  TriangleExclamationPoint,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppIcon, Logo } from '@/components/brand';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button, LinkButton } from '@/components/ui/button';
import { Avatar, EmptyState } from '@/components/ui/display';
import { Drawer } from '@/components/ui/overlay';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { maskPhone } from '@/lib/format';
import { useAction, useBadges } from '@/lib/queries';
import type { User } from '@/lib/types';
import { cn } from '@/lib/utils';

type Item = { href: string; label: string; icon: LucideIcon; exact?: boolean; badge?: 'chat' | 'inbox' };

const RENT: Item[] = [
  { href: '/app', label: 'Explore', icon: Compass, exact: true },
  { href: '/app/bookings', label: 'Bookings', icon: CalendarCheck },
  { href: '/app/messages', label: 'Messages', icon: MessageCircle, badge: 'chat' },
  { href: '/app/saved', label: 'Saved', icon: Heart },
  { href: '/app/nearby', label: 'Nearby', icon: MapPinned },
];
const LEND: Item[] = [
  { href: '/app/owner', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/app/owner/listings', label: 'Listings', icon: Store },
  { href: '/app/owner/requests', label: 'Requests', icon: Inbox },
];
const ADMIN: Item[] = [
  { href: '/app/admin', label: 'Console', icon: LayoutDashboard, exact: true },
  { href: '/app/admin/users', label: 'Users', icon: Users },
  { href: '/app/admin/listings', label: 'Listings', icon: Boxes },
  { href: '/app/admin/money', label: 'Money', icon: Banknote },
  { href: '/app/admin/trust', label: 'Trust & safety', icon: ShieldCheck },
  { href: '/app/admin/reviews', label: 'Reviews', icon: Star },
];
const ACCOUNT: Item[] = [
  { href: '/app/inbox', label: 'Inbox', icon: Bell, badge: 'inbox' },
  { href: '/app/payments', label: 'Payments', icon: Wallet },
  { href: '/app/help', label: 'Help', icon: CircleQuestionMark },
  { href: '/app/settings', label: 'Settings', icon: Settings },
];

const PUBLIC_ROUTES = [/^\/app\/?$/, /^\/app\/equipment\//, /^\/app\/u\//];
const SANDBOX = (process.env.NEXT_PUBLIC_SANDBOX ?? 'true') !== 'false';

function isActive(pathname: string, item: Item) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function NavGroup({
  title,
  items,
  badges,
  onNavigate,
}: {
  title?: string;
  items: Item[];
  badges: { chat: number; inbox: number };
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <div className="flex flex-col gap-0.5">
      {title && <p className="mono-label mb-1.5 mt-5 px-3 text-[10px] tracking-[-0.01em]">{title}</p>}
      {items.map((item) => {
        const active = isActive(pathname, item);
        const count = item.badge ? badges[item.badge] : 0;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'group flex h-10 items-center gap-3 rounded-full px-3.5 text-[15px] tracking-[-0.03em] transition-colors',
              active ? 'bg-fg font-bold text-bg' : 'text-fg-2 hover:bg-surface-3/60 hover:text-fg',
            )}
          >
            <Icon className={cn('size-[17px] shrink-0', active ? 'text-accent' : 'text-muted group-hover:text-fg-2')} strokeWidth={1.8} />
            <span className="truncate">{item.label}</span>
            {count > 0 && (
              <span className="ml-auto grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10.5px] font-bold text-white">
                {count > 99 ? '99+' : count}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, signOut, hasRole, setUser } = useAuth();
  const router = useRouter();
  const badges = useBadges();
  const enableOwner = useAction(() => api<User>('/users/me/role', { method: 'PATCH', body: { role: 'OWNER' } }), {
    success: 'Owner tools are on. List your first item!',
    onSuccess: (u) => {
      setUser(u);
      router.push('/app/owner/listings/new');
      onNavigate?.();
    },
  });

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Logo href="/app" size="sm" />
      </div>
      <nav className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4">
        {user ? (
          <>
            <NavGroup items={RENT} badges={badges} onNavigate={onNavigate} />
            {hasRole('OWNER') ? (
              <NavGroup title="Lending" items={LEND} badges={badges} onNavigate={onNavigate} />
            ) : (
              <div className="mt-5 rounded-3xl bg-surface-2 p-4">
                <div className="flex items-center gap-2 text-[13.5px] font-bold">
                  <Sparkles className="size-4 text-accent" /> Earn from your gear
                </div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
                  List chairs, tents or sound and get paid to MoMo.
                </p>
                <Button size="sm" className="mt-3 w-full" loading={enableOwner.isPending} onClick={() => enableOwner.mutate()}>
                  Start lending
                </Button>
              </div>
            )}
            {hasRole('ADMIN') && <NavGroup title="Admin" items={ADMIN} badges={badges} onNavigate={onNavigate} />}
            <NavGroup title="Account" items={ACCOUNT} badges={badges} onNavigate={onNavigate} />
          </>
        ) : (
          <>
            <NavGroup items={[RENT[0]]} badges={badges} onNavigate={onNavigate} />
            <div className="mt-5 rounded-3xl bg-surface-2 p-4">
              <p className="text-[13.5px] font-bold">Book, save and chat</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted">Sign in with your phone number to book equipment.</p>
              <LinkButton href="/sign-in" size="sm" className="mt-3 w-full">
                Sign in
              </LinkButton>
              <LinkButton href="/sign-in?new=1" size="sm" variant="ghost" className="mt-1 w-full">
                Create an account
              </LinkButton>
            </div>
          </>
        )}
      </nav>
      <div className="shrink-0 p-3">
        <ThemeToggle className="mb-3" />
        {user && (
          <div className="flex items-center gap-2.5 rounded-xl p-1.5">
            <Link href="/app/settings" onClick={onNavigate} className="flex min-w-0 flex-1 items-center gap-2.5">
              <Avatar name={user.fullName} src={user.profileImage} size={34} />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[13.5px] font-medium">{user.fullName}</p>
                <p className="truncate text-[11.5px] text-muted">{user.email || maskPhone(user.phone)}</p>
              </div>
            </Link>
            <button
              onClick={async () => {
                await signOut();
                router.replace('/');
              }}
              className="grid size-8 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-3 hover:text-fg"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function FullLoader() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="flex flex-col items-center gap-4">
        <AppIcon className="size-12 animate-pulse" />
        <span className="h-1 w-24 overflow-hidden rounded-full bg-line">
          <span className="skeleton block h-full w-full" />
        </span>
      </div>
    </div>
  );
}

function RoleGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { hasRole, setUser } = useAuth();
  const router = useRouter();
  const enableOwner = useAction(() => api<User>('/users/me/role', { method: 'PATCH', body: { role: 'OWNER' } }), {
    success: 'Owner tools are on.',
    onSuccess: (u) => {
      setUser(u);
      router.refresh();
    },
  });

  if (pathname.startsWith('/app/admin') && !hasRole('ADMIN')) {
    return (
      <EmptyState
        className="mt-10"
        icon={<ShieldCheck className="size-6" />}
        title="Admins only"
        body="This part of RentIt is for the operations team. If you think you should have access, contact support."
        action={<LinkButton href="/app">Back to Explore</LinkButton>}
      />
    );
  }
  if (pathname.startsWith('/app/owner') && !hasRole('OWNER')) {
    return (
      <EmptyState
        className="mt-10"
        icon={<Store className="size-6" />}
        title="Turn on owner tools"
        body="List your equipment, accept requests and track earnings. It’s free; RentIt keeps 10% only when you get paid."
        action={
          <Button loading={enableOwner.isPending} onClick={() => enableOwner.mutate()}>
            Start lending
          </Button>
        }
      />
    );
  }
  return <>{children}</>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { status, user, expired } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const isPublic = PUBLIC_ROUTES.some((r) => r.test(pathname));

  useEffect(() => {
    if (status === 'anonymous' && !isPublic) {
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}${expired ? '&expired=1' : ''}`);
    }
  }, [status, isPublic, pathname, expired, router]);

  useEffect(() => setOpen(false), [pathname]);

  if (status === 'loading' || (status === 'anonymous' && !isPublic)) return <FullLoader />;

  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-3 left-3 z-40 hidden w-[252px] overflow-hidden rounded-4xl bg-surface lg:block">
        <SidebarContent />
      </aside>

      <header className="sticky top-3 z-30 mx-3 mt-3 flex h-14 items-center gap-2 rounded-full border border-line bg-surface/85 px-2.5 backdrop-blur-xl lg:hidden">
        <button
          className="grid size-9 place-items-center rounded-full text-fg-2 hover:bg-surface-3"
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
        >
          <Menu className="size-5" />
        </button>
        <Logo href="/app" size="sm" />
        <div className="ml-auto">
          {user ? (
            <Link href="/app/settings" aria-label="Settings">
              <Avatar name={user.fullName} src={user.profileImage} size={32} />
            </Link>
          ) : (
            <LinkButton href="/sign-in" size="sm">
              Sign in
            </LinkButton>
          )}
        </div>
      </header>
      <Drawer open={open} onClose={() => setOpen(false)}>
        <SidebarContent onNavigate={() => setOpen(false)} />
      </Drawer>

      <main className="lg:pl-[264px]">
        {SANDBOX && (
          <div className="mx-3 mt-3 flex items-center justify-center gap-2 rounded-full bg-fg px-4 py-2.5 text-center text-[12.5px] font-medium text-bg">
            <TriangleExclamationPoint className="size-3.5 shrink-0 text-accent" />
            Sandbox: payments are simulated and no real money moves.
          </div>
        )}
        <div className="mx-auto w-full max-w-[1200px] px-5 py-8 sm:px-8 sm:py-10">
          {user ? <RoleGate>{children}</RoleGate> : children}
        </div>
      </main>
    </div>
  );
}
