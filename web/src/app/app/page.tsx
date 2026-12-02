'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { EquipmentCard, EquipmentCardSkeleton } from '@/components/app/equipment-card';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState } from '@/components/ui/display';
import { Input, Select } from '@/components/ui/form';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { CATEGORIES } from '@/lib/categories';
import { firstName, toISODate } from '@/lib/format';
import { useApiQuery, useFavorites, useLocations } from '@/lib/queries';
import type { CategoryCode, Equipment, Paginated } from '@/lib/types';
import { cn } from '@/lib/utils';

const PAGE = 12;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function ExploreInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { user } = useAuth();
  const favorites = useFavorites();
  const locations = useLocations();

  const [q, setQ] = useState(params.get('q') ?? '');
  const [debounced, setDebounced] = useState(q);
  const [cat, setCat] = useState<CategoryCode | ''>((params.get('category') as CategoryCode) ?? '');
  const [minPrice, setMinPrice] = useState(params.get('min') ?? '');
  const [maxPrice, setMaxPrice] = useState(params.get('max') ?? '');
  const [location, setLocation] = useState(params.get('location') ?? '');
  const [date, setDate] = useState(params.get('date') ?? '');
  const [showFilters, setShowFilters] = useState(Boolean(minPrice || maxPrice || location || date));

  useEffect(() => {
    const id = setTimeout(() => setDebounced(q.trim()), 300);
    return () => clearTimeout(id);
  }, [q]);

  const filters = useMemo(
    () => ({
      search: debounced || undefined,
      category: cat || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      location: location || undefined,
      date: date || undefined,
    }),
    [debounced, cat, minPrice, maxPrice, location, date],
  );
  const filtering = Object.values(filters).some(Boolean);
  const activeFilterCount = [minPrice, maxPrice, location, date].filter(Boolean).length;

  useEffect(() => {
    const sp = new URLSearchParams();
    if (filters.search) sp.set('q', filters.search);
    if (filters.category) sp.set('category', filters.category);
    if (filters.minPrice) sp.set('min', String(filters.minPrice));
    if (filters.maxPrice) sp.set('max', String(filters.maxPrice));
    if (filters.location) sp.set('location', filters.location);
    if (filters.date) sp.set('date', filters.date);
    const qs = sp.toString();
    router.replace(qs ? `/app?${qs}` : '/app', { scroll: false });
  }, [filters, router]);

  const popular = useApiQuery<Paginated<Equipment>>(['equipment', 'popular'], filtering ? null : '/equipment/popular', {
    limit: 8,
  });

  const list = useInfiniteQuery({
    queryKey: ['equipment', 'list', filters],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      api<Paginated<Equipment>>('/equipment', { query: { ...filters, page: pageParam, limit: PAGE }, signal }),
    getNextPageParam: (last) => (last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined),
  });
  const items = list.data?.pages.flatMap((p) => p.data) ?? [];
  const total = list.data?.pages[0]?.meta.total ?? 0;

  const clearAll = () => {
    setQ('');
    setCat('');
    setMinPrice('');
    setMaxPrice('');
    setLocation('');
    setDate('');
  };

  return (
    <div>
      <p className="text-[14px] text-muted">{user ? `${greeting()}, ${firstName(user.fullName)}` : 'Welcome to RentIt'}</p>
      <h1 className="mt-1 text-[37px] leading-[0.9] font-light tracking-[-0.07em] sm:text-[54px]">What are you planning?</h1>

      <div className="mt-6 flex gap-2">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search tents, chairs, PA systems…"
          leading={<Search className="size-4" />}
          trailing={
            q ? (
              <button onClick={() => setQ('')} className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-3" aria-label="Clear search">
                <X className="size-4" />
              </button>
            ) : null
          }
          className="flex-1"
          inputClassName="h-14 rounded-full"
          aria-label="Search equipment"
        />
        <Button
          variant="secondary"
          className="relative h-14 px-5"
          onClick={() => setShowFilters((s) => !s)}
          aria-expanded={showFilters}
        >
          <SlidersHorizontal className="size-4" />
          <span className="hidden sm:inline">Filters</span>
          {activeFilterCount > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-accent text-[11px] font-bold text-white">{activeFilterCount}</span>
          )}
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="flex flex-col gap-1.5 text-[12.5px] font-medium">
                Min price / day
                <Input inputMode="numeric" placeholder="RWF 0" value={minPrice} onChange={(e) => setMinPrice(e.target.value.replace(/\D/g, ''))} inputClassName="h-11" />
              </label>
              <label className="flex flex-col gap-1.5 text-[12.5px] font-medium">
                Max price / day
                <Input inputMode="numeric" placeholder="Any" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value.replace(/\D/g, ''))} inputClassName="h-11" />
              </label>
              <label className="flex flex-col gap-1.5 text-[12.5px] font-medium">
                District
                <Select value={location} onChange={(e) => setLocation(e.target.value)} className="[&_select]:h-11">
                  <option value="">Anywhere in Rwanda</option>
                  {(locations.data ?? []).map((p) => (
                    <optgroup key={p.province} label={p.province}>
                      {p.districts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </Select>
              </label>
              <label className="flex flex-col gap-1.5 text-[12.5px] font-medium">
                Available on
                <Input type="date" min={toISODate(new Date())} value={date} onChange={(e) => setDate(e.target.value)} inputClassName="h-11" />
              </label>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        <button
          onClick={() => setCat('')}
          className={cn(
            'inline-flex h-9 shrink-0 items-center rounded-full border px-3.5 text-[13.5px] font-medium transition-colors',
            !cat ? 'border-fg bg-fg text-bg' : 'border-line bg-surface text-fg-2 hover:border-line-strong',
          )}
        >
          All
        </button>
        {CATEGORIES.map((c) => {
          const Icon = c.icon;
          const active = cat === c.code;
          return (
            <button
              key={c.code}
              onClick={() => setCat(active ? '' : c.code)}
              className={cn(
                'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors',
                active ? 'border-accent bg-accent text-white' : 'border-line bg-surface text-fg-2 hover:border-line-strong',
              )}
            >
              <Icon className="size-3.5" /> {c.label}
            </button>
          );
        })}
      </div>

      {!filtering && (popular.data?.data.length ?? 0) > 0 && (
        <section className="mt-10">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="size-4 text-accent" />
            <h2 className="text-[24px] font-light leading-none tracking-[-0.07em]">Popular right now</h2>
          </div>
          <div className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-5 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:scroll-px-8 sm:px-8">
            {popular.data!.data.map((item) => (
              <div key={item.id} className="w-[260px] shrink-0 snap-start">
                <EquipmentCard item={item} saved={favorites.ids.has(item.id)} onToggleSave={user ? () => favorites.toggle(item.id) : undefined} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-[24px] font-light leading-none tracking-[-0.07em]">
            {filtering ? 'Results' : 'All equipment'}
            {list.isSuccess && <span className="ml-2 text-[14px] font-normal text-muted">{total}</span>}
          </h2>
          {filtering && (
            <button onClick={clearAll} className="text-[13px] font-medium text-accent hover:underline">
              Clear filters
            </button>
          )}
        </div>

        {list.isError ? (
          <ErrorState message={errorMessage(list.error)} onRetry={() => list.refetch()} />
        ) : list.isLoading ? (
          <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <EquipmentCardSkeleton key={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Search className="size-6" />}
            title="Nothing matches yet"
            body="Try a broader search, another district or a different date. New listings land every week."
            action={filtering ? <Button variant="secondary" onClick={clearAll}>Clear filters</Button> : undefined}
          />
        ) : (
          <>
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(i % PAGE, 8) * 0.04 }}
                >
                  <EquipmentCard item={item} saved={favorites.ids.has(item.id)} onToggleSave={user ? () => favorites.toggle(item.id) : undefined} />
                </motion.div>
              ))}
            </div>
            {list.hasNextPage && (
              <div className="mt-10 flex justify-center">
                <Button variant="secondary" loading={list.isFetchingNextPage} onClick={() => list.fetchNextPage()}>
                  Show more
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense>
      <ExploreInner />
    </Suspense>
  );
}
