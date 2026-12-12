'use client';

import { money } from './chrome';
import Link from 'next/link';

export type ShopCourse = {
  id: number;
  title: string;
  thumbnail: string | null;
  prices: { prices: { currency: string; amount: number; regularAmount: number; earlyBird: boolean }[]; defaultCurrency: string | null };
  creator: { displayName: string; slug: string; avatarUrl: string | null };
};

export function CourseTile({ c, href }: { c: ShopCourse | (Omit<ShopCourse, 'creator'> & { creator?: ShopCourse['creator'] }); href: (p: string) => string }) {
  const p = c.prices.prices.find(x => x.currency === c.prices.defaultCurrency) ?? c.prices.prices[0];
  return (
    <Link href={href(`/course/${c.id}`)} className="group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-[#E3E8E0] transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="aspect-[16/10] bg-[#E9EEE4]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {c.thumbnail && <img src={c.thumbnail} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="line-clamp-2 font-semibold">{c.title}</p>
        {c.creator && <p className="text-sm text-[#5E6B63]">by {c.creator.displayName}</p>}
        {p && (
          <p className="mt-auto flex items-baseline gap-2 pt-2">
            <span className="text-lg font-bold">{money(p.amount, p.currency)}</span>
            {p.earlyBird && <span className="text-sm text-[#8A938D] line-through">{money(p.regularAmount, p.currency)}</span>}
          </p>
        )}
      </div>
    </Link>
  );
}

