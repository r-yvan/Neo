'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
  type UseQueryOptions,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, errorMessage, type RequestOptions } from './api';
import { useAuth } from './auth';
import type { Favorite, Paginated, PlatformConfig, RwandaLocation } from './types';

type Query = RequestOptions['query'];

/** GET helper: `path === null` disables the query. */
export function useApiQuery<T>(
  key: QueryKey,
  path: string | null,
  query?: Query,
  options?: Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'>,
) {
  return useQuery<T>({
    queryKey: key,
    queryFn: ({ signal }) => api<T>(path as string, { query, signal }),
    ...options,
    enabled: path !== null && (options?.enabled ?? true),
  });
}

/** Mutation helper with toasts and cache invalidation. */
export function useAction<TVars = void, TRes = unknown>(
  fn: (vars: TVars) => Promise<TRes>,
  opts: {
    success?: string | ((res: TRes, vars: TVars) => string | null);
    invalidate?: QueryKey[];
    onSuccess?: (res: TRes, vars: TVars) => void;
    silentError?: boolean;
  } = {},
) {
  const qc = useQueryClient();
  return useMutation<TRes, Error, TVars>({
    mutationFn: fn,
    onSuccess: (res, vars) => {
      opts.invalidate?.forEach((key) => qc.invalidateQueries({ queryKey: key }));
      const msg = typeof opts.success === 'function' ? opts.success(res, vars) : opts.success;
      if (msg) toast.success(msg);
      opts.onSuccess?.(res, vars);
    },
    onError: (err) => {
      if (!opts.silentError) toast.error(errorMessage(err));
    },
  });
}

/* ------------------------------------------------------------ reference */

export function useConfig() {
  return useApiQuery<PlatformConfig>(['system', 'config'], '/system/config', undefined, { staleTime: 3_600_000 });
}

export function useLocations() {
  return useApiQuery<RwandaLocation[]>(['system', 'locations'], '/system/locations', undefined, { staleTime: 3_600_000 });
}

/* ------------------------------------------------------------ favourites */

export function useFavorites() {
  const { status } = useAuth();
  const qc = useQueryClient();
  const query = useApiQuery<Paginated<Favorite>>(['favorites'], status === 'authenticated' ? '/favorites' : null, {
    limit: 100,
  });
  const ids = new Set((query.data?.data ?? []).map((f) => f.equipment?.id).filter(Boolean) as string[]);

  const toggle = useMutation({
    mutationFn: async ({ id, saved }: { id: string; saved: boolean }) =>
      api(`/favorites/${id}`, { method: saved ? 'DELETE' : 'POST' }),
    onMutate: async ({ id, saved }) => {
      await qc.cancelQueries({ queryKey: ['favorites'] });
      const prev = qc.getQueryData<Paginated<Favorite>>(['favorites']);
      if (prev) {
        qc.setQueryData<Paginated<Favorite>>(['favorites'], {
          ...prev,
          data: saved
            ? prev.data.filter((f) => f.equipment?.id !== id)
            : [...prev.data, { id: `tmp-${id}`, createdAt: new Date().toISOString(), equipment: { id } as Favorite['equipment'] }],
        });
      }
      return { prev };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(['favorites'], ctx.prev);
      toast.error(errorMessage(err));
    },
    onSuccess: (_res, { saved }) => toast.success(saved ? 'Removed from saved' : 'Saved for later'),
    onSettled: () => qc.invalidateQueries({ queryKey: ['favorites'] }),
  });

  return { ids, query, toggle: (id: string) => toggle.mutate({ id, saved: ids.has(id) }) };
}

/* ---------------------------------------------------------------- badges */

export function useBadges() {
  const { status } = useAuth();
  const on = status === 'authenticated';
  const chat = useApiQuery<{ count: number }>(['badge', 'chat'], on ? '/chat/unread-count' : null, undefined, {
    refetchInterval: 20_000,
  });
  const inbox = useApiQuery<Paginated<unknown>>(['badge', 'inbox'], on ? '/notifications/unread' : null, { limit: 1 }, {
    refetchInterval: 30_000,
  });
  return { chat: chat.data?.count ?? 0, inbox: inbox.data?.meta.total ?? 0 };
}
