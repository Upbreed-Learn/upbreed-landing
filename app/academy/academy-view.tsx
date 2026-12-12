'use client';

import { ProductCard, type StoreItem } from '@/components/store/shared';
import { https } from '@/lib/https';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useQueryState } from 'nuqs';

type Academy = { name: string; tagline: string; bio: string; photoUrl: string | null; links: { label: string; url: string }[]; items: StoreItem[] };

export default function AcademyView() {
  const [refTag] = useQueryState('ref');
  const q = useQuery({ queryKey: ['store', 'academy'], queryFn: () => https.get('/store/academy').then(r => r.data.data as Academy) });
  const a = q.data;

  return (
    <div className="custom-font bg-[#F6F7F3] text-[#00230F]">
      <section className="bg-[#00230F] text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 sm:px-8 md:grid-cols-[320px_1fr] md:py-20">
          <div className="aspect-square w-full max-w-[320px] overflow-hidden rounded-[32px] rounded-tr-[96px] bg-[#305B43]">
            {a?.photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={a.photoUrl} alt={a.name} className="size-full object-cover" />
            )}
          </div>
          <div className="flex flex-col gap-4">
            <p className="text-xs font-bold tracking-[0.25em] text-[#D0EA50] uppercase">Photography school</p>
            {q.isPending ? (
              <div className="h-12 w-2/3 animate-pulse rounded bg-white/10" />
            ) : (
              <>
                <h1 className="text-4xl leading-tight font-bold sm:text-5xl">{a?.name ?? 'Horpload Academy'}</h1>
                {a?.tagline && <p className="text-lg text-white/80">{a.tagline}</p>}
                {a?.bio && <p className="max-w-2xl whitespace-pre-line text-white/70">{a.bio}</p>}
                {!!a?.links.length && (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {a.links.map(l => (
                      <li key={l.url}>
                        <a
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-white/25 transition hover:bg-[#D0EA50] hover:text-[#00230F] hover:ring-[#D0EA50]"
                        >
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 md:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-bold sm:text-3xl">Learn with {a?.name ?? 'Horpload Academy'}</h2>
          <Link href={refTag ? `/store?ref=${encodeURIComponent(refTag)}` : '/store'} className="text-sm font-semibold text-[#305B43] hover:underline">
            Whole store →
          </Link>
        </div>
        {q.isPending ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-[#E9EFDC]" />
            ))}
          </div>
        ) : q.isError ? (
          <p className="text-[#B42318]">Could not load the academy. Please refresh.</p>
        ) : !a?.items.length ? (
          <p className="rounded-2xl bg-white p-10 text-center text-[#5E6B63] ring-1 ring-[#00230F]/8">The first products are coming soon.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3">
            {a.items.map(item => (
              <ProductCard key={item.key} item={item} refTag={refTag} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
