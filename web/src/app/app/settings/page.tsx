'use client';

import { useQueryClient } from '@tanstack/react-query';
import { BadgeCheck, Camera, IdCard, KeyRound, LogOut, Pencil, Store, Trash } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { Avatar, Badge, Spinner } from '@/components/ui/display';
import { Field, Input, Switch } from '@/components/ui/form';
import { Card, PageHeader } from '@/components/ui/layout';
import { Modal } from '@/components/ui/overlay';
import { api, errorMessage, uploadImage } from '@/lib/api';
import { useAuth, useMe } from '@/lib/auth';
import { displayPhone, fmtDate } from '@/lib/format';
import { useAction, useApiQuery } from '@/lib/queries';
import type { NotificationSettings, User } from '@/lib/types';

function Row({ label, value, children }: { label: string; value?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-4 px-5 py-3 text-[14px]">
      <span className="text-muted">{label}</span>
      <span className="flex min-w-0 items-center gap-2 text-right font-medium">{value ?? children}</span>
    </div>
  );
}

export default function SettingsPage() {
  const me = useMe();
  const { setUser, signOut, hasRole } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const file = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [fullName, setFullName] = useState(me.fullName);
  const [email, setEmail] = useState(me.email ?? '');
  const [nid, setNid] = useState('');
  const [pwOpen, setPwOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');

  const settings = useApiQuery<NotificationSettings>(['notification-settings'], '/notifications/settings');

  const saveProfile = useAction(
    () => api<User>('/users/me', { method: 'PATCH', body: { fullName: fullName.trim(), ...(email.trim() ? { email: email.trim() } : {}) } }),
    { success: 'Profile updated', onSuccess: (u) => (setUser({ ...me, ...u }), setEditOpen(false)) },
  );
  const submitNid = useAction(() => api<User>('/users/me/verify-national-id', { body: { nationalId: nid.replace(/\s/g, '') } }), {
    success: 'National ID submitted for review',
    onSuccess: (u) => setUser({ ...me, ...u }),
  });
  const changePw = useAction(() => api('/users/me/change-password', { body: { currentPassword: currentPw, newPassword: newPw } }), {
    success: 'Password changed. Other sessions were signed out.',
    onSuccess: () => {
      setPwOpen(false);
      setCurrentPw('');
      setNewPw('');
    },
  });
  const updateSetting = useAction(
    (patch: Partial<NotificationSettings>) => api<NotificationSettings>('/notifications/settings', { method: 'PATCH', body: patch }),
    { onSuccess: (s) => qc.setQueryData(['notification-settings'], s) },
  );
  const enableOwner = useAction(() => api<User>('/users/me/role', { method: 'PATCH', body: { role: 'OWNER' } }), {
    success: 'Owner tools are on',
    onSuccess: (u) => setUser({ ...me, ...u }),
  });
  const removeAvatar = useAction(() => api<User>('/users/me/avatar', { method: 'DELETE' }), {
    success: 'Photo removed',
    onSuccess: () => setUser({ ...me, profileImage: null }),
  });

  const onAvatar = async (f?: File) => {
    if (!f) return;
    setUploading(true);
    try {
      const up = await uploadImage(f);
      const u = await api<User>('/users/me/avatar', { body: { url: up.url } });
      setUser({ ...me, ...u, profileImage: u.profileImage ?? up.url });
      toast.success('Photo updated');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const s = settings.data;

  return (
    <div className="max-w-[720px]">
      <PageHeader title="Settings" description="Your profile, verification and preferences." />

      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-5">
          <div className="relative">
            <Avatar name={me.fullName} src={me.profileImage} size={72} />
            <button
              onClick={() => file.current?.click()}
              className="absolute -bottom-1 -right-1 grid size-8 place-items-center rounded-full border-2 border-surface bg-fg text-bg shadow"
              aria-label="Change photo"
            >
              {uploading ? <Spinner className="size-3.5 text-bg" /> : <Camera className="size-3.5" />}
            </button>
            <input ref={file} type="file" accept="image/*" hidden onChange={(e) => onAvatar(e.target.files?.[0])} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[18px] font-light tracking-[-0.07em]">{me.fullName}</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {me.isVerified && (
                <Badge tone="success">
                  <BadgeCheck className="size-3.5" /> Phone verified
                </Badge>
              )}
              {me.roles.map((r) => (
                <Badge key={r}>{r === 'RENTER' ? 'Renter' : r === 'OWNER' ? 'Owner' : 'Admin'}</Badge>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            {me.profileImage && (
              <Button variant="ghost" size="sm" onClick={() => removeAvatar.mutate()} loading={removeAvatar.isPending}>
                <Trash className="size-3.5" />
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="size-3.5" /> Edit
            </Button>
          </div>
        </div>
      </Card>

      <Card className="mt-4 divide-y divide-line">
        <Row label="Name" value={me.fullName} />
        <Row label="Phone" value={displayPhone(me.phone)} />
        <Row label="Email" value={me.email || <span className="text-faint">Not added</span>} />
        <Row label="Member since" value={me.createdAt ? fmtDate(me.createdAt) : '—'} />
      </Card>

      <h2 className="mb-3 mt-9 text-[15px] font-bold">Verification</h2>
      <Card className="p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
            <IdCard className="size-5" />
          </span>
          <div className="flex-1">
            <p className="text-[14.5px] font-medium">National ID</p>
            <p className="text-[13px] text-muted">
              {me.nationalId ? 'Submitted. Owners and hosts trust verified profiles more.' : 'Add your ID to get the verified badge and list equipment.'}
            </p>
            {me.nationalId ? (
              <Badge tone="success" className="mt-3">
                ID ending {me.nationalId.slice(-4)}
              </Badge>
            ) : (
              <div className="mt-3 flex gap-2">
                <Input value={nid} onChange={(e) => setNid(e.target.value.replace(/[^\d ]/g, ''))} placeholder="1 1990 8 0012345 0 12" inputMode="numeric" className="flex-1" inputClassName="h-11" />
                <Button className="h-11" disabled={nid.replace(/\s/g, '').length < 16} loading={submitNid.isPending} onClick={() => submitNid.mutate()}>
                  Submit
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>

      <h2 className="mb-3 mt-9 text-[15px] font-bold">Preferences</h2>
      <Card className="divide-y divide-line">
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="text-[14.5px] font-medium">Appearance</p>
            <p className="text-[13px] text-muted">Follows your system unless you choose.</p>
          </div>
          <ThemeToggle />
        </div>
        {(
          [
            ['bookingAlerts', 'Booking updates', 'Requests, acceptances and handovers'],
            ['paymentAlerts', 'Payments', 'Receipts, payouts and withdrawals'],
            ['chatAlerts', 'Messages', 'New messages from owners and hosts'],
            ['marketingAlerts', 'News and offers', 'Occasional tips and featured gear'],
          ] as const
        ).map(([key, label, hint]) => (
          <div key={key} className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="text-[14.5px] font-medium">{label}</p>
              <p className="text-[13px] text-muted">{hint}</p>
            </div>
            <Switch
              label={label}
              checked={Boolean(s?.[key])}
              disabled={!s || updateSetting.isPending}
              onChange={(v) => updateSetting.mutate({ [key]: v })}
            />
          </div>
        ))}
      </Card>

      <h2 className="mb-3 mt-9 text-[15px] font-bold">Account</h2>
      <Card className="divide-y divide-line">
        {!hasRole('OWNER') && (
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3">
              <Store className="size-4 text-muted" />
              <div>
                <p className="text-[14.5px] font-medium">Owner tools</p>
                <p className="text-[13px] text-muted">List equipment, accept requests and get paid.</p>
              </div>
            </div>
            <Button size="sm" loading={enableOwner.isPending} onClick={() => enableOwner.mutate()}>
              Turn on
            </Button>
          </div>
        )}
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <KeyRound className="size-4 text-muted" />
            <div>
              <p className="text-[14.5px] font-medium">Password</p>
              <p className="text-[13px] text-muted">Optional. Codes by SMS always work.</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setPwOpen(true)}>
            Change
          </Button>
        </div>
      </Card>

      <Button
        variant="outline-danger"
        className="mt-8"
        onClick={async () => {
          await signOut();
          router.replace('/');
        }}
      >
        <LogOut className="size-4" /> Sign out
      </Button>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit profile"
        footer={
          <Button loading={saveProfile.isPending} disabled={fullName.trim().length < 2} onClick={() => saveProfile.mutate()}>
            Save changes
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="Full name">
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </Field>
          <Field label="Email" optional>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </Field>
        </div>
      </Modal>

      <Modal
        open={pwOpen}
        onClose={() => setPwOpen(false)}
        icon={<KeyRound className="size-5" />}
        title="Change password"
        description="No password yet? Use “Forgot password” on the sign-in screen to create one with an SMS code."
        footer={
          <Button loading={changePw.isPending} disabled={!currentPw || newPw.length < 6} onClick={() => changePw.mutate()}>
            Update password
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="Current password">
            <Input type="password" autoComplete="current-password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} />
          </Field>
          <Field label="New password" hint="At least 6 characters.">
            <Input type="password" autoComplete="new-password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
