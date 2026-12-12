'use client';

import { https } from '@/lib/https';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { parseAsString, useQueryState } from 'nuqs';
import { ProductCard, type StoreItem } from './shared';

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'best', label: 'Best selling' },
  { value: 'price_low', label: 'Price: low to high' },
  { value: 'price_high', label: 'Price: high to low' },
];

/** Every product in the store, with a type filter and sorting kept in the address bar. */
export function StoreGrid() {
  const [type, setType] = useQueryState('type', parseAsString.withDefault(''));
  const [sort, setSort] = useQueryState('sort', parseAsString.withDefault('newest'));
  const [refTag] = useQueryState('ref');
  const q = useQuery({
    queryKey: ['store', 'products', type, sort],
    queryFn: () => https.get('/store/products', { params: { type: type || undefined, sort } }).then(r => r.data.data as { items: StoreItem[]; types: { value: string; label: string }[] }),
    placeholderData: prev => prev,
  });
  const types = q.data?.types ?? [];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          {[{ value: '', label: 'All' }, ...types].map(t => (
            <button
              key={t.value || 'all'}
              onClick={() => void setType(t.value || null)}
              aria-pressed={type === t.value}
              className={cn(
                'cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition',
                type === t.value ? 'bg-[#00230F] text-[#D0EA50]' : 'bg-white text-[#00230F] ring-1 ring-[#00230F]/12 hover:ring-[#00230F]/30',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-[#5E6B63]">
          Sort
          <select
            value={sort}
            onChange={e => void setSort(e.target.value === 'newest' ? null : e.target.value)}
            className="cursor-pointer rounded-full bg-white px-4 py-2 font-semibold text-[#00230F] ring-1 ring-[#00230F]/12 outline-none"
          >
            {SORTS.map(s => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {q.isPending ? (
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-[#E9EFDC]" />
          ))}
        </div>
      ) : q.isError ? (
        <p className="text-[#B42318]">Could not load the store. Please refresh.</p>
      ) : !q.data.items.length ? (
        <p className="rounded-2xl bg-white p-10 text-center text-[#5E6B63] ring-1 ring-[#00230F]/8">Nothing here yet. New products are on the way.</p>
      ) : (
        <div className={cn('grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4', q.isFetching && 'opacity-70')}>
          {q.data.items.map(item => (
            <ProductCard key={item.key} item={item} refTag={refTag} />
          ))}
        </div>
      )}
    </div>
  );
}
