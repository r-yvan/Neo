'use client';

import { ArrowLeft, ArrowRight, Check, KeyRound, Lock, Package, Smartphone, Store, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AuthIllustration, type AuthScene } from '@/components/auth/auth-illustration';
import { Logo } from '@/components/brand';
import { LanguageToggle } from '@/components/language-toggle';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { Field, Input, OtpInput } from '@/components/ui/form';
import { ApiError, api, authApi, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatPhoneTyping, maskPhone, normalizePhone } from '@/lib/format';
import { useCopy } from '@/lib/i18n';
import type { AuthSession, User } from '@/lib/types';
import { cn, sleep } from '@/lib/utils';

type Step = 'phone' | 'password' | 'code' | 'reset' | 'profile';
type Intent = 'rent' | 'owner' | 'both';

const STEP_INDEX: Record<Step, number> = { phone: 1, password: 1, code: 2, reset: 2, profile: 3 };
const RESEND_SECONDS = 30;

function safeNext(next: string | null) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : null;
}

function SignInFlow() {
  const t = useCopy().auth;
  const router = useRouter();
  const params = useSearchParams();
  const { status, signIn, expired } = useAuth();

  const isNew = params.get('new') === '1';
  const next = safeNext(params.get('next'));
  const [intent, setIntent] = useState<Intent>(params.get('intent') === 'owner' ? 'owner' : 'rent');

  const [step, setStep] = useState<Step>('phone');
  const [phoneInput, setPhoneInput] = useState(() => {
    const p = params.get('phone');
    return p ? formatPhoneTyping(p.replace(/^250/, '0')) : '';
  });
  const [phone, setPhone] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(
    params.get('expired') === '1' || expired ? t.errors.ended : null,
  );
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  const destination = next ?? (intent !== 'rent' ? '/app/owner' : '/app');

  useEffect(() => {
    if (status === 'authenticated' && !loading && !verified) router.replace(destination);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [resendIn]);

  const go = (s: Step) => {
    setError(null);
    setStep(s);
  };

  const finish = async (session: AuthSession, makeOwner = false) => {
    setVerified(true);
    signIn(session);
    if (makeOwner && !session.user.roles.includes('OWNER')) {
      try {
        await api<User>('/users/me/role', { method: 'PATCH', body: { role: 'OWNER' } });
      } catch {
        /* owner tools can be switched on later from Settings */
      }
    }
    await sleep(650);
    toast.success(t.welcome(session.user.fullName?.split(' ')[0] ?? ''));
    router.replace(destination);
  };

  const sendCode = async (target: string, nextStep: Step) => {
    const res = await authApi.sendOtp(target);
    setDevOtp(res.devOtp ?? null);
    setResendIn(RESEND_SECONDS);
    setCode('');
    go(nextStep);
  };

  const submitPhone = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const normalized = normalizePhone(phoneInput);
    if (!normalized) return setError(t.errors.badPhone);
    setPhone(normalized);
    setLoading(true);
    setError(null);
    try {
      await sendCode(normalized, 'code');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const submitCode = async (value = code) => {
    if (!phone || value.length !== 6 || loading) return;
    setLoading(true);
    setError(null);
    try {
      const session = await authApi.loginWithOtp(phone, value);
      await finish(session, intent !== 'rent');
    } catch (err) {
      setLoading(false);
      if (err instanceof ApiError && err.status === 401 && /invalid credentials/i.test(err.message)) {
        go('profile'); // no account yet for this number: the same code creates one
        return;
      }
      setError(
        err instanceof ApiError && err.status === 401 ? t.errors.badCode : errorMessage(err),
      );
      setCode('');
    }
  };

  const submitProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return go('phone');
    if (fullName.trim().length < 2) return setError(t.errors.name);
    setLoading(true);
    setError(null);
    try {
      const registered = await authApi.register({
        phone,
        fullName: fullName.trim(),
        ...(email.trim() ? { email: email.trim() } : {}),
      });
      let session: AuthSession = registered;
      try {
        // The API signs refresh tokens without a unique id, so two sessions
        // issued in the same second collide (500). Let the clock tick first.
        await sleep(1100);
        session = await authApi.verifyOtp(phone, code);
      } catch {
        toast.message(t.confirmLater);
      }
      await finish(session, intent !== 'rent');
    } catch (err) {
      setLoading(false);
      if (err instanceof ApiError && err.status === 409 && /phone/i.test(err.message)) {
        setError(t.errors.blocked);
      } else setError(errorMessage(err));
    }
  };

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizePhone(phoneInput);
    if (!normalized) return setError(t.errors.badPhone);
    if (!password) return setError(t.errors.noPassword);
    setPhone(normalized);
    setLoading(true);
    setError(null);
    try {
      const session = await authApi.loginWithPassword(normalized, password);
      await finish(session, intent !== 'rent');
    } catch (err) {
      setLoading(false);
      if (err instanceof ApiError && err.status === 401) setError(t.errors.wrong);
      else setError(errorMessage(err));
    }
  };

  const startReset = async () => {
    const normalized = normalizePhone(phoneInput);
    if (!normalized) return setError(t.errors.phoneFirst);
    setPhone(normalized);
    setLoading(true);
    try {
      await sendCode(normalized, 'reset');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return go('phone');
    if (code.length !== 6) return setError(t.errors.needCode);
    if (newPassword.length < 6) return setError(t.errors.shortPassword);
    setLoading(true);
    setError(null);
    try {
      await authApi.resetPassword(phone, code, newPassword);
      const session = await authApi.loginWithPassword(phone, newPassword);
      toast.success(t.passwordUpdated);
      await finish(session);
    } catch (err) {
      setLoading(false);
      setError(errorMessage(err, t.errors.resetFailed));
    }
  };

  const resend = async () => {
    if (!phone || resendIn > 0) return;
    try {
      await sendCode(phone, step);
      toast.success(t.codeSent);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const scene: AuthScene = step === 'phone' ? 'send' : step === 'password' ? 'password' : step === 'profile' ? 'profile' : 'code';
  const caption = useMemo(() => {
    switch (step) {
      case 'code':
      case 'reset':
        return t.captions.code;
      case 'profile':
        return t.captions.profile;
      case 'password':
        return t.captions.password;
      default:
        return t.captions.phone;
    }
  }, [step, t]);

  const back = () => {
    if (step === 'phone') router.push('/');
    else if (step === 'profile' || step === 'code') go('phone');
    else if (step === 'reset') go('password');
    else go('phone');
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* form side */}
      <div className="flex min-h-dvh flex-col px-6 py-5 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-12">
          <button onClick={back} className="mb-6 inline-flex w-fit items-center gap-1.5 text-[14px] text-fg-2 hover:text-fg">
            <ArrowLeft className="size-4" /> {t.back}
          </button>

          <div className="flex gap-1.5" aria-hidden>
            {[1, 2, 3].map((i) => (
              <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-line">
                <motion.span
                  className="block h-full rounded-full bg-accent"
                  initial={false}
                  animate={{ width: STEP_INDEX[step] >= i ? '100%' : '0%' }}
                  transition={{ duration: 0.45 }}
                />
              </span>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-muted">{t.step(STEP_INDEX[step])}</p>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
            >
              {step === 'phone' && (
                <form onSubmit={submitPhone} noValidate>
                  <h1 className="mt-5 text-[40px] font-light leading-[0.9] tracking-[-0.07em]">
                    {isNew ? t.create : t.signInOrCreate}
                  </h1>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-muted">
                    {t.phoneIntro}
                  </p>
                  <Field label={t.phone} htmlFor="phone" error={error} className="mt-8">
                    <Input
                      id="phone"
                      autoFocus
                      inputMode="tel"
                      autoComplete="tel-national"
                      placeholder="078 123 4567"
                      value={phoneInput}
                      invalid={Boolean(error)}
                      onChange={(e) => {
                        setPhoneInput(formatPhoneTyping(e.target.value));
                        setError(null);
                      }}
                      leading={
                        <span className="flex items-center gap-1.5 text-[14px] text-muted">
                          <Smartphone className="size-4" /> +250
                        </span>
                      }
                      inputClassName="pl-[88px]"
                    />
                  </Field>
                  <Button type="submit" size="lg" className="mt-5 w-full" loading={loading}>
                    {t.continue} <ArrowRight className="size-4" />
                  </Button>
                  <p className="mt-5 text-center text-[13px] text-muted">
                    {isNew ? t.already : t.newHere}
                  </p>
                  <button
                    type="button"
                    onClick={() => go('password')}
                    className="mx-auto mt-2 flex items-center gap-1.5 text-[13px] font-medium text-fg-2 hover:text-accent"
                  >
                    <KeyRound className="size-3.5" /> {t.usePassword}
                  </button>
                </form>
              )}

              {step === 'password' && (
                <form onSubmit={submitPassword} noValidate>
                  <h1 className="mt-5 text-[40px] font-light leading-[0.9] tracking-[-0.07em]">{t.passwordTitle}</h1>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{t.passwordIntro}</p>
                  <div className="mt-8 flex flex-col gap-4">
                    <Field label={t.phone} htmlFor="phone-pw">
                      <Input
                        id="phone-pw"
                        inputMode="tel"
                        autoComplete="tel-national"
                        placeholder="078 123 4567"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(formatPhoneTyping(e.target.value))}
                        leading={<span className="text-[14px] text-muted">+250</span>}
                        inputClassName="pl-16"
                      />
                    </Field>
                    <Field label={t.password} htmlFor="password" error={error}>
                      <Input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        invalid={Boolean(error)}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError(null);
                        }}
                        leading={<Lock className="size-4" />}
                      />
                    </Field>
                  </div>
                  <Button type="submit" size="lg" className="mt-5 w-full" loading={loading}>
                    {t.signIn} <ArrowRight className="size-4" />
                  </Button>
                  <div className="mt-5 flex items-center justify-between text-[13px]">
                    <button type="button" onClick={startReset} className="font-medium text-fg-2 hover:text-accent">
                      {t.forgot}
                    </button>
                    <button type="button" onClick={() => go('phone')} className="font-medium text-fg-2 hover:text-accent">
                      {t.textCode}
                    </button>
                  </div>
                </form>
              )}

              {(step === 'code' || step === 'reset') && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (step === 'code') void submitCode();
                    else void submitReset(e);
                  }}
                  noValidate
                >
                  <h1 className="mt-5 text-[40px] font-light leading-[0.9] tracking-[-0.07em]">
                    {step === 'code' ? t.checkPhone : t.resetTitle}
                  </h1>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-muted">
                    {t.sentTo} <span className="font-medium text-fg">{maskPhone(phone)}</span>.
                  </p>
                  <div className="mt-8">
                    <OtpInput
                      value={code}
                      onChange={(v) => {
                        setCode(v);
                        setError(null);
                      }}
                      onComplete={(v) => step === 'code' && submitCode(v)}
                      disabled={loading && step === 'code'}
                      invalid={Boolean(error)}
                      autoFocus
                    />
                  </div>
                  {step === 'reset' && (
                    <Field label={t.newPassword} htmlFor="new-password" className="mt-5" hint={t.newPasswordHint}>
                      <Input
                        id="new-password"
                        type="password"
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        leading={<Lock className="size-4" />}
                      />
                    </Field>
                  )}
                  <div className="mt-4 flex min-h-6 items-center justify-between gap-3 text-[13px]">
                    {loading && step === 'code' ? (
                      <span className="inline-flex items-center gap-2 text-muted">
                        {verified ? (
                          <>
                            <Check className="size-4 text-success" /> {t.verified}
                          </>
                        ) : (
                          <>
                            <span className="size-3.5 animate-spin rounded-full border-2 border-line-strong border-t-accent" /> {t.checking}
                          </>
                        )}
                      </span>
                    ) : error ? (
                      <span className="text-danger">{error}</span>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={resend}
                      disabled={resendIn > 0}
                      className="shrink-0 rounded-full border border-line px-3 py-1.5 text-[11px] text-muted transition-colors enabled:hover:text-fg"
                    >
                      {resendIn > 0 ? t.newCodeIn(resendIn) : t.sendNew}
                    </button>
                  </div>
                  {devOtp && (
                    <button
                      type="button"
                      onClick={() => {
                        setCode(devOtp);
                        if (step === 'code') void submitCode(devOtp);
                      }}
                      className="mt-5 flex w-full items-center justify-between rounded-xl border border-dashed border-line-strong px-4 py-3 text-left text-[12.5px] text-muted hover:border-accent"
                    >
                      <span>
                        {t.devCode} <span className="font-medium text-fg">{devOtp}</span>
                      </span>
                      <span className="font-medium text-accent">{t.useIt}</span>
                    </button>
                  )}
                  {step === 'reset' && (
                    <Button type="submit" size="lg" className="mt-6 w-full" loading={loading}>
                      {t.saveSignIn}
                    </Button>
                  )}
                </form>
              )}

              {step === 'profile' && (
                <form onSubmit={submitProfile} noValidate>
                  <h1 className="mt-5 text-[40px] font-light leading-[0.9] tracking-[-0.07em]">{t.almost}</h1>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-muted">
                    {t.profileIntro}
                  </p>
                  <div className="mt-8 flex flex-col gap-4">
                    <Field label={t.fullName} htmlFor="name">
                      <Input
                        id="name"
                        autoFocus
                        autoComplete="name"
                        placeholder="Aline Mukamana"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </Field>
                    <Field label={t.email} optional htmlFor="email" hint={t.emailHint}>
                      <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </Field>
                    <div>
                      <p className="text-[13px] font-medium">{t.howUse}</p>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: 'rent', label: t.intents[0], icon: Package },
                            { id: 'owner', label: t.intents[1], icon: Store },
                            { id: 'both', label: t.intents[2], icon: Users },
                          ] as const
                        ).map(({ id, label, icon: Icon }) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setIntent(id)}
                            className={cn(
                              'flex flex-col items-center gap-2 rounded-xl border px-2 py-3.5 text-[13px] font-medium transition-colors',
                              intent === id ? 'border-accent bg-accent-soft text-accent' : 'border-line bg-surface text-fg-2 hover:border-line-strong',
                            )}
                          >
                            <Icon className="size-5" /> {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  {error && <p className="mt-4 text-[13px] text-danger">{error}</p>}
                  <Button type="submit" size="lg" className="mt-6 w-full" loading={loading}>
                    {t.createBtn} <ArrowRight className="size-4" />
                  </Button>
                </form>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="flex items-center gap-1.5 text-[12px] text-faint">
          <Lock className="size-3" /> {t.legal}
        </p>
      </div>

      {/* illustration side */}
      <div className="hidden p-3 lg:block">
        <div className="flip relative flex h-full flex-col items-center justify-center overflow-hidden rounded-4xl">
          <div className="animate-glow absolute inset-x-0 -top-1/3 h-full bg-[radial-gradient(closest-side,var(--glow),transparent)]" />
          <div className="relative flex w-full flex-col items-center px-10">
            <AuthIllustration scene={scene} filled={code.length} verified={verified} />
            <p className="mt-8 max-w-[340px] text-center text-[14.5px] leading-relaxed text-muted">{caption}</p>
          </div>
          <Link href="/" className="absolute bottom-6 text-[11px] text-faint hover:text-fg">
            RentIt
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInFlow />
    </Suspense>
  );
}
