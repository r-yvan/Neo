'use client';

import { keepPreviousData } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/display';
import { errorMessage } from '@/lib/api';
import { useApiQuery } from '@/lib/queries';
import type { Paginated } from '@/lib/types';

export function usePaged<T>(key: string, path: string, opts: { search?: string; limit?: number } = {}) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [opts.search]);
  const query = useApiQuery<Paginated<T>>(['admin', key, page, opts.search ?? ''], path, {
    page,
    limit: opts.limit ?? 15,
    search: opts.search || undefined,
  }, { placeholderData: keepPreviousData });
  return { query, page, setPage };
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const [text, setText] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => onChange(text.trim()), 300);
    return () => clearTimeout(id);
  }, [text, onChange]);
  return (
    <div className="relative w-full sm:w-72">
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-full border border-line bg-surface pl-9 pr-3 text-[14px] outline-none focus:border-accent focus:shadow-[0_0_0_4px_var(--accent-soft)]"
      />
    </div>
  );
}

export function PagedList<T>({
  paged,
  empty,
  children,
}: {
  paged: ReturnType<typeof usePaged<T>>;
  empty: { title: string; body?: string; icon?: React.ReactNode };
  children: (items: T[]) => React.ReactNode;
}) {
  const { query, page, setPage } = paged;
  if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />;
  if (query.isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-16 rounded-2xl" />
        ))}
      </div>
    );
  }
  const items = query.data?.data ?? [];
  const meta = query.data?.meta;
  if (items.length === 0) return <EmptyState icon={empty.icon} title={empty.title} body={empty.body} />;
  return (
    <div>
      <div className={query.isFetching ? 'opacity-70 transition-opacity' : 'transition-opacity'}>{children(items)}</div>
      {meta && meta.totalPages > 1 && (
        <div className="mt-5 flex items-center justify-between text-[13px] text-muted">
          <span>
            Page {meta.page} of {meta.totalPages} · {meta.total} total
          </span>
          <div className="flex gap-1">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="grid size-9 place-items-center rounded-full border border-line bg-surface disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              disabled={page >= meta.totalPages}
              onClick={() => setPage(page + 1)}
              className="grid size-9 place-items-center rounded-full border border-line bg-surface disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
