'use client';

import { BuyBox } from '@/components/course-buy';
import { WATCH_BASE, useCreateHref, useSignedIn } from '@/components/create/chrome';
import type { CourseDetailsData } from '@/lib/constants';
import { https } from '@/lib/https';
import { formatHMS } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { Lock, PlayCircle } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';

export default function MarketCourse() {
  const { id } = useParams<{ id: string }>();
  const href = useCreateHref();
  const signedIn = useSignedIn();
  const [buying, setBuying] = useState(false);
  const q = useQuery({
    queryKey: ['create', 'course', id, signedIn],
    queryFn: () => https.get(`/course/${id}`).then(r => r.data.data as CourseDetailsData),
  });

  if (q.isPending) return <p className="mx-auto max-w-6xl px-5 py-16 text-[#5E6B63]">Loading…</p>;
  if (q.isError) return <p className="mx-auto max-w-6xl px-5 py-16">This course isn’t available.</p>;
  const c = q.data;
  const owned = Boolean(c.sale?.owned || c.canWatch);
  const total = c.videos.reduce((s, v) => s + (v.durationInSeconds || 0), 0);

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-6">
        <div className="aspect-video overflow-hidden rounded-2xl bg-[#E9EEE4]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {c.thumbnail && <img src={c.thumbnail} alt="" className="h-full w-full object-cover" />}
        </div>
        <div>
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">{c.title}</h1>
          {c.creator && (
            <Link href={href(`/c/${c.creator.slug}`)} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#305B43] hover:underline">
              by {c.creator.displayName}
            </Link>
          )}
        </div>
        <p className="leading-relaxed whitespace-pre-line text-[#3A3A3A]">{c.description}</p>
        <div className="rounded-2xl bg-white p-5 ring-1 ring-[#E3E8E0]">
          <p className="font-semibold">
            {c.videos.length} {c.videos.length === 1 ? 'lesson' : 'lessons'} · {formatHMS(total)}
          </p>
          <ol className="mt-3 divide-y divide-[#EEF2EC]">
            {c.videos.map(v => (
              <li key={v.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="flex items-center gap-2">
                  {v.isPublic || owned ? <PlayCircle className="size-4 text-[#305B43]" /> : <Lock className="size-4 text-[#8A938D]" />}
                  {v.title}
                  {v.isPublic && !owned && <span className="rounded-full bg-[#D0EA50] px-2 text-[11px] font-bold">Free preview</span>}
                </span>
                <span className="text-[#5E6B63]">{formatHMS(v.durationInSeconds)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
        {owned ? (
          <div className="flex flex-col gap-3 rounded-2xl bg-[#00230F] p-6 text-white">
            <p className="text-lg font-semibold">You own this course</p>
            <a href={`${WATCH_BASE}/student/courses/${c.id}?play=1`} className="rounded-full bg-[#D0EA50] px-5 py-3 text-center font-semibold text-[#00230F]">
              Watch now
            </a>
          </div>
        ) : c.sale && c.sale.prices.length ? (
          <BuyBox courseId={String(c.id)} title={c.title} sale={c.sale} signedIn={signedIn} open={buying} setOpen={setBuying} />
        ) : (
          <p className="text-[#5E6B63]">This course isn’t on sale right now.</p>
        )}
        <a href={`${WATCH_BASE}/student/courses/${c.id}`} className="text-center text-sm font-semibold text-[#305B43] hover:underline">
          Watch the free preview
        </a>
      </aside>
    </div>
  );
}
