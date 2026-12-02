'use client';

import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, authApi, tokenStore } from './api';
import type { AuthSession, Role, User } from './types';

type Status = 'loading' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  status: Status;
  user: User | null;
  /** True when the session ended on its own (refresh failed), not via sign-out. */
  expired: boolean;
  signIn: (session: AuthSession) => void;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
  setUser: (user: User) => void;
  hasRole: (role: Role) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUserState] = useState<User | null>(null);
  const [expired, setExpired] = useState(false);
  const signingOut = useRef(false);

  const refreshUser = useCallback(async () => {
    if (!tokenStore.get()) {
      setUserState(null);
      setStatus('anonymous');
      return null;
    }
    try {
      const me = await api<User>('/users/me');
      setUserState(me);
      setStatus('authenticated');
      return me;
    } catch {
      if (!tokenStore.get()) {
        setUserState(null);
        setStatus('anonymous');
      }
      return null;
    }
  }, []);

  useEffect(() => {
    void refreshUser();
    return tokenStore.subscribe((tokens) => {
      if (!tokens) {
        if (!signingOut.current) setExpired(true);
        setUserState(null);
        setStatus('anonymous');
        queryClient.clear();
      }
    });
  }, [refreshUser, queryClient]);

  const signIn = useCallback((session: AuthSession) => {
    tokenStore.set({ accessToken: session.accessToken, refreshToken: session.refreshToken });
    setUserState(session.user);
    setExpired(false);
    setStatus('authenticated');
  }, []);

  const signOut = useCallback(async () => {
    signingOut.current = true;
    const tokens = tokenStore.get();
    if (tokens?.refreshToken) {
      try {
        await authApi.logout(tokens.refreshToken);
      } catch {
        /* the refresh token is cleared locally either way */
      }
    }
    tokenStore.set(null);
    setExpired(false);
    signingOut.current = false;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      expired,
      signIn,
      signOut,
      refreshUser,
      setUser: setUserState,
      hasRole: (role: Role) => Boolean(user?.roles.includes(role)),
    }),
    [status, user, expired, signIn, signOut, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

/** The signed-in user. Only call below the portal's auth gate. */
export function useMe(): User {
  const { user } = useAuth();
  if (!user) throw new Error('useMe called without a session');
  return user;
}
