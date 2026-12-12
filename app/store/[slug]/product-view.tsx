'use client';

import { StoreCheckout } from '@/components/store/buy';
import { endDate, money, PriceTag, type StorePrice } from '@/components/store/shared';
import { Button } from '@/components/ui/button';
import { https } from '@/lib/https';
import { useGetToken } from '@/lib/queries/hooks';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { Check, Download, FileText } from 'lucide-react';
import Link from 'next/link';
import { useQueryState } from 'nuqs';
import { useState } from 'react';

type Product = {
  id: number;
  slug: string;
  kind: 'DOWNLOAD' | 'BUNDLE';
  type: string;
  typeLabel: string;
  title: string;
  summary: string;
  description: string;
  coverUrl: string | null;
  instructor: { id: number; name: string; photoUrl: string | null } | null;
  prices: StorePrice[];
  defaultCurrency: 'NGN' | 'USD' | null;
  files: { name: string; size: number }[];
  contents: { kind: 'PRODUCT' | 'COURSE'; id: number; slug: string | null; title: string; typeLabel: string; coverUrl: string | null; files: number }[];
  downloadLimit: number;
  owned: boolean;
};

const size = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);

export default function ProductView({ slug }: { slug: string }) {
  const { data: token } = useGetToken();
  const signedIn = Boolean(token?.data.token);
  const [refTag] = useQueryState('ref');
  const [buy, setBuy] = useQueryState('buy');
  const q = useQuery({
    queryKey: ['store', 'product', slug, signedIn],
    queryFn: () => https.get(`/store/products/${encodeURIComponent(slug)}`).then(r => r.data.data as Product),
    retry: (n, e) => (e as { response?: { status?: number } })?.response?.status !== 404 && n < 2,
  });
  const [currency, setCurrency] = useState<'NGN' | 'USD' | null>(null);
  const [open, setOpen] = useState(false);

  if (q.isPending) {
    return (
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-2">
        <div className="aspect-[4/5] animate-pulse rounded-3xl bg-[#E9EFDC]" />
        <div className="flex flex-col gap-4">
          <div className="h-10 w-3/4 animate-pulse rounded bg-[#E9EFDC]" />
          <div className="h-6 w-1/2 animate-pulse rounded bg-[#E9EFDC]" />
        </div>
      </div>
    );
  }
  if (q.isError) {
    return (
      <div className="custom-font mx-auto flex max-w-xl flex-col items-center gap-4 px-5 py-24 text-center text-[#00230F]">
        <h1 className="text-2xl font-bold">We couldn&apos;t find that product</h1>
        <p className="text-[#5E6B63]">It may have been renamed or taken down.</p>
        <Button asChild>
          <Link href="/store">Go to the store</Link>
        </Button>
      </div>
    );
  }

  const p = q.data;
  const price = p.prices.find(x => x.currency === (currency ?? p.defaultCurrency)) ?? p.prices[0];
  const bundle = p.kind === 'BUNDLE';
  // ?buy=1 opens checkout straight away (unless they already own it); closing it clears the flag.
  const checkoutOpen = open || Boolean(buy && !p.owned && price);
  const setCheckoutOpen = (v: boolean) => {
    setOpen(v);
    if (!v && buy) void setBuy(null);
  };

  return (
    <div className="custom-font bg-[#F6F7F3] text-[#00230F]">
      <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
        <Link href={refTag ? `/store?ref=${encodeURIComponent(refTag)}` : '/store'} className="text-sm text-[#5E6B63] hover:text-[#00230F]">
          ← Store
        </Link>
      </div>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-6 pb-20 sm:px-8 md:grid-cols-[1fr_1fr] md:gap-14">
        <div className="md:sticky md:top-24 md:self-start">
          <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-[#E9EFDC]">
            {p.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.coverUrl} alt={p.title} className="size-full object-cover" />
            ) : (
              <div className="flex size-full items-end bg-[#00230F] p-8">
                <span className="text-3xl leading-tight font-bold text-[#D0EA50]">{p.title}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <span className="w-fit rounded-full bg-[#E9EFDC] px-3 py-1 text-xs font-semibold">{p.typeLabel}</span>
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">{p.title}</h1>
            {p.summary && <p className="text-lg text-[#3A3A3A]">{p.summary}</p>}
            {p.instructor && (
              <p className="flex items-center gap-2 text-sm text-[#5E6B63]">
                {p.instructor.photoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.instructor.photoUrl} alt="" className="size-7 rounded-full object-cover" />
                )}
                by <b className="text-[#00230F]">{p.instructor.name}</b>
              </p>
            )}
          </div>

          {/* Price and buy */}
          <div className="flex flex-col gap-4 rounded-2xl bg-white p-6 ring-1 ring-[#00230F]/8">
            {p.owned ? (
              <>
                <p className="flex items-center gap-2 font-semibold text-[#305B43]">
                  <Check className="size-5" /> You own this
                </p>
                <Button asChild className="w-full sm:w-max">
                  <Link href="/student/downloads">Open My downloads</Link>
                </Button>
              </>
            ) : !price ? (
              <p className="text-[#5E6B63]">Not available to buy right now.</p>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <PriceTag price={price} size="lg" />
                    {price.onSale && (
                      <p className="text-sm font-semibold text-[#305B43]">
                        Save {money(price.regularAmount - price.amount, price.currency)}
                        {price.saleEndsAt ? ` · sale ends ${endDate(price.saleEndsAt)}` : ''}
                      </p>
                    )}
                    {bundle && price.worth && price.saving ? (
                      <p className="text-sm text-[#5E6B63]">
                        Worth {money(price.worth, price.currency)} bought separately · <b className="text-[#305B43]">you save {money(price.saving, price.currency)}</b>
                      </p>
                    ) : null}
                  </div>
                  {p.prices.length > 1 && (
                    <div className="flex rounded-full border border-[#C9D9A0] p-0.5 text-xs font-semibold">
                      {p.prices.map(x => (
                        <button
                          key={x.currency}
                          onClick={() => setCurrency(x.currency)}
                          className={cn('cursor-pointer rounded-full px-3 py-1.5', x.currency === price.currency ? 'bg-[#00230F] text-[#D0EA50]' : 'text-[#305B43]')}
                        >
                          {x.currency === 'NGN' ? '₦ Naira' : '$ USD'}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <Button className="w-full" size="lg" onClick={() => setOpen(true)}>
                  Buy now · {money(price.amount, price.currency)}
                </Button>
                <ul className="flex flex-col gap-1 text-sm text-[#3A3A3A]">
                  <li className="flex items-center gap-2">
                    <Download className="size-4 text-[#305B43]" /> {bundle ? 'Everything unlocks as soon as you pay' : 'Download straight after you pay'}
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-4 text-[#305B43]" /> Sent to your email and kept in My downloads
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-4 text-[#305B43]" /> {price.currency === 'NGN' ? 'Pay by card or bank transfer' : 'Pay by card'}
                  </li>
                </ul>
              </>
            )}
          </div>

          {/* What's inside */}
          {bundle ? (
            <div className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">What&apos;s in the bundle</h2>
              <ul className="flex flex-col gap-2">
                {p.contents.map(it => (
                  <li key={`${it.kind}${it.id}`}>
                    <Link
                      href={it.kind === 'COURSE' ? `/student/courses/${it.id}` : `/store/${it.slug}`}
                      className="flex items-center gap-4 rounded-2xl bg-white p-3 ring-1 ring-[#00230F]/8 transition hover:ring-[#00230F]/25"
                    >
                      <span className="size-14 shrink-0 overflow-hidden rounded-xl bg-[#E9EFDC]">
                        {it.coverUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={it.coverUrl} alt="" className="size-full object-cover" />
                        )}
                      </span>
                      <span className="flex-1">
                        <span className="block font-semibold">{it.title}</span>
                        <span className="text-[13px] text-[#5E6B63]">
                          {it.typeLabel}
                          {it.kind === 'PRODUCT' && it.files ? ` · ${it.files} ${it.files === 1 ? 'file' : 'files'}` : ''}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : p.files.length ? (
            <div className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">What you get</h2>
              <ul className="flex flex-col divide-y divide-[#00230F]/8 rounded-2xl bg-white px-4 ring-1 ring-[#00230F]/8">
                {p.files.map(f => (
                  <li key={f.name} className="flex items-center gap-3 py-3 text-sm">
                    <FileText className="size-4 shrink-0 text-[#305B43]" />
                    <span className="flex-1 font-medium break-all">{f.name}</span>
                    <span className="text-[#5E6B63]">{size(f.size)}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#5E6B63]">Each file can be downloaded {p.downloadLimit} times from your account.</p>
            </div>
          ) : null}

          {p.description && (
            <div className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">About</h2>
              <div className="whitespace-pre-line text-[#3A3A3A]">{p.description}</div>
            </div>
          )}
        </div>
      </div>
      {price && !p.owned && <StoreCheckout open={checkoutOpen} setOpen={setCheckoutOpen} slug={p.slug} title={p.title} price={price} signedIn={signedIn} refTag={refTag} />}
    </div>
  );
}
