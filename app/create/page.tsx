'use client';

import { useCreateHref } from '@/components/create/chrome';
import { CourseTile, type ShopCourse } from '@/components/create/tiles';
import { https } from '@/lib/https';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';

export default function Explore() {
  const href = useCreateHref();
  const shop = useQuery({ queryKey: ['create', 'shop'], queryFn: () => https.get('/creator/shop').then(r => r.data.data as ShopCourse[]) });

  return (
    <div className="mx-auto max-w-6xl px-5">
      <section className="flex flex-col items-start gap-6 py-16 sm:py-24">
        <p className="text-xs font-bold tracking-[0.25em] text-[#305B43] uppercase">Upbreed Create</p>
        <h1 className="max-w-3xl text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">Teach what you know. Get paid for it.</h1>
        <p className="max-w-xl text-lg text-[#3A3A3A]">
          Build your own course, set your price, and sell to learners across Africa and beyond. We review every course before it goes live.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={href('/studio')} className="rounded-full bg-[#00230F] px-6 py-3 font-semibold text-[#D0EA50]">
            Start creating
          </Link>
          <a href="#courses" className="rounded-full px-6 py-3 font-semibold ring-1 ring-[#00230F]/20 hover:bg-white">
            Browse courses
          </a>
        </div>
      </section>

      <section className="grid gap-4 rounded-3xl bg-[#00230F] p-8 text-white sm:grid-cols-3 sm:p-10">
        {[
          ['1', 'Build it', 'Upload your lessons, add a cover and set your price in naira and dollars.'],
          ['2', 'We review it', 'Our team checks every course before it goes on sale, usually within a few days.'],
          ['3', 'Get paid', 'You keep 80% of every sale. We handle checkout, receipts and access.'],
        ].map(([n, t, d]) => (
          <div key={n} className="flex flex-col gap-2">
            <span className="flex size-9 items-center justify-center rounded-full bg-[#D0EA50] font-bold text-[#00230F]">{n}</span>
            <p className="text-lg font-semibold">{t}</p>
            <p className="text-sm text-white/75">{d}</p>
          </div>
        ))}
      </section>

      <section id="courses" className="flex flex-col gap-6 pt-16">
        <h2 className="text-2xl font-bold">Courses from our creators</h2>
        {shop.isPending ? (
          <p className="text-[#5E6B63]">Loading…</p>
        ) : shop.isError ? (
          <p className="text-[#B42318]">Could not load courses.</p>
        ) : !shop.data.length ? (
          <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-[#E3E8E0]">
            <p className="font-semibold">The first courses are on their way.</p>
            <p className="mt-1 text-sm text-[#5E6B63]">Be one of the first creators on Upbreed Create.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shop.data.map(c => (
              <CourseTile key={c.id} c={c} href={href} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
