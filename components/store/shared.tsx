'use client';

import { cn } from '@/lib/utils';
import Link from 'next/link';

export type StorePrice = {
  currency: 'NGN' | 'USD';
  amount: number;
  regularAmount: number;
  onSale: boolean;
  saleEndsAt: string | null;
  /** Bundles only: what everything inside costs separately, and the difference. */
  worth?: number;
  saving?: number;
};

export type StoreItem = {
  key: string;
  kind: 'DOWNLOAD' | 'BUNDLE' | 'COURSE';
  type: string;
  typeLabel: string;
  slug: string | null;
  courseId: number | null;
  title: string;
  summary: string;
  coverUrl: string | null;
  instructor: { id: number; name: string; photoUrl: string | null } | null;
  prices: StorePrice[];
  defaultCurrency: 'NGN' | 'USD' | null;
  createdAt: string;
};

export const money = (amount: number, currency: string) => `${currency === 'NGN' ? '₦' : '$'}${amount.toLocaleString('en', { maximumFractionDigits: 2 })}`;

export const endDate = (iso: string) => new Date(iso).toLocaleDateString('en', { day: 'numeric', month: 'long' });

/** Where a store item lives, keeping the ?ref= tag so the sale is credited to the right place. */
export function itemHref(item: Pick<StoreItem, 'kind' | 'slug' | 'courseId'>, ref?: string | null) {
  const base = item.kind === 'COURSE' ? `/student/courses/${item.courseId}` : `/store/${item.slug}`;
  return ref ? `${base}?ref=${encodeURIComponent(ref)}` : base;
}

export function PriceTag({ price, size = 'md', dark }: { price: StorePrice; size?: 'sm' | 'md' | 'lg'; dark?: boolean }) {
  return (
    <span className="flex flex-wrap items-baseline gap-x-2">
      <span className={cn('font-bold', dark ? 'text-white' : 'text-[#00230F]', size === 'lg' ? 'text-3xl' : size === 'md' ? 'text-lg' : 'text-[15px]')}>{money(price.amount, price.currency)}</span>
      {price.onSale && <s className={cn(size === 'lg' ? 'text-base' : 'text-sm', dark ? 'text-white/50' : 'text-[#8A938D]')}>{money(price.regularAmount, price.currency)}</s>}
    </span>
  );
}

export function ProductCard({ item, refTag }: { item: StoreItem; refTag?: string | null }) {
  const price = item.prices.find(p => p.currency === item.defaultCurrency) ?? item.prices[0];
  return (
    <Link href={itemHref(item, refTag)} className="group flex flex-col gap-3">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#E9EFDC]">
        {item.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.coverUrl} alt="" className="size-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="flex size-full items-end bg-[#00230F] p-5">
            <span className="text-xl leading-tight font-bold text-[#D0EA50]">{item.title}</span>
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#00230F]">{item.typeLabel}</span>
        {price?.onSale && <span className="absolute top-3 right-3 rounded-full bg-[#D0EA50] px-2.5 py-1 text-[11px] font-bold text-[#00230F]">Sale</span>}
      </div>
      <div className="flex flex-col gap-1">
        <p className="leading-snug font-semibold text-[#00230F] group-hover:underline">{item.title}</p>
        {item.instructor && <p className="text-[13px] text-[#5E6B63]">by {item.instructor.name}</p>}
        {price && <PriceTag price={price} size="sm" />}
      </div>
    </Link>
  );
}
