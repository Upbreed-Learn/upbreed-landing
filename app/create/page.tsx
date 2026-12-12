'use client';

import { money, useCreateHref } from '@/components/create/chrome';
import { Stripes, Window } from '@/components/create/look';
import { CourseTile, type ShopCourse } from '@/components/create/tiles';
import { https } from '@/lib/https';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';

const FEE = 20; // Upbreed's share of each sale, in percent
const KEEP = 100 - FEE;
const HOLD_DAYS = 14;

export default function Explore() {
  const href = useCreateHref();
  const shop = useQuery({ queryKey: ['create', 'shop'], queryFn: () => https.get('/creator/shop').then(r => r.data.data as ShopCourse[]) });

  return (
    <div className="overflow-x-clip">
      <Hero />
      <WhoFor />
      <Steps />
      <Receipt />
      <Students />

      <section id="courses" className="mx-auto flex max-w-6xl flex-col gap-6 px-5 pt-28">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#00230F]/10 pb-5">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-[#305B43] uppercase">On sale now</p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">New on Upbreed Create</h2>
          </div>
          <Link href={href('/rules')} className="text-sm font-semibold text-[#305B43] underline-offset-4 hover:underline">
            What we look for in a course
          </Link>
        </div>
        {shop.isPending ? (
          <p className="text-[#5E6B63]">Loading…</p>
        ) : shop.isError ? (
          <p className="text-[#B42318]">Could not load courses.</p>
        ) : !shop.data.length ? (
          <div className="flex flex-col items-start gap-4 rounded-3xl border border-dashed border-[#00230F]/20 p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-lg font-semibold">This shelf is still empty.</p>
              <p className="mt-1 text-[#5E6B63]">The first creators are filming now. Yours could be the first course people see here.</p>
            </div>
            <Link href={href('/studio')} className="shrink-0 rounded-full bg-[#00230F] px-6 py-3 font-semibold text-[#D0EA50]">
              Start your course
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shop.data.map(c => (
              <CourseTile key={c.id} c={c} href={href} />
            ))}
          </div>
        )}
      </section>

      <Faq />
      <Closing />
    </div>
  );
}

/* ---------------------------------------------------------------- hero */

function Hero() {
  const href = useCreateHref();
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-12 pb-20 md:grid-cols-[1.2fr_1fr] md:pt-20">
      <div>
        <p className="text-xs font-bold tracking-[0.25em] text-[#305B43] uppercase">Upbreed Create</p>
        <h1 className="font-display mt-5 text-[46px] leading-[0.95] font-extrabold tracking-[-0.035em] text-[#00230F] sm:text-[64px] lg:text-[68px]">
          Teach it once.
          <br />
          <span className="relative inline-block">
            Earn from it
            <svg aria-hidden viewBox="0 0 300 20" className="absolute -bottom-2 left-0 w-full" preserveAspectRatio="none">
              <path d="M2 14 C 80 4, 200 4, 298 12" stroke="#D0EA50" strokeWidth="8" fill="none" strokeLinecap="round" />
            </svg>
          </span>
          <br />
          again and again.
        </h1>
        <p className="mt-7 max-w-md text-lg leading-relaxed text-[#3A3A3A]">
          Record what you’re good at and put a price on it. We take care of the selling part: payments, access, receipts and the emails. You keep {KEEP}% of every sale.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href={href('/studio')} className="rounded-full bg-[#00230F] px-7 py-3.5 font-semibold text-[#D0EA50] transition hover:bg-[#0C3A1E]">
            Start your course
          </Link>
          <a href="#how" className="font-semibold text-[#00230F] underline decoration-[#D0EA50] decoration-4 underline-offset-[6px]">
            How it works
          </a>
        </div>
        <ul className="mt-9 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#5E6B63]">
          {['Free to start', 'Naira and dollar prices', 'Every course reviewed'].map(t => (
            <li key={t} className="flex items-center gap-2">
              <Check /> {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[36px] rounded-tr-[120px] bg-[#00230F] sm:aspect-[5/6]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/create/studio.jpg" alt="A presenter getting ready under studio lights" className="h-full w-full object-cover object-[52%_50%]" />
          <Stripes className="right-[-70px] bottom-[-120px] w-[300px]" opacity={0.35} />
        </div>
        <div className="absolute top-8 -left-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-xl ring-1 ring-black/5 sm:-left-10">
          <span className="flex size-9 items-center justify-center rounded-full bg-[#F1F7E0] text-[#305B43]">
            <Check />
          </span>
          <span className="text-[13px] leading-tight">
            <b className="block">Lesson 4 uploaded</b>
            <span className="text-[#8A938D]">Editing on your phone · 9:58</span>
          </span>
        </div>
        <div className="absolute -right-3 bottom-10 rounded-2xl bg-[#D0EA50] px-5 py-4 text-[#00230F] shadow-xl sm:-right-8">
          <p className="text-[12px] font-semibold opacity-70">New sale</p>
          <p className="font-display text-2xl font-extrabold">+ ₦12,000</p>
          <p className="text-[12px] opacity-70">your share of ₦15,000</p>
        </div>
      </div>
    </section>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" aria-hidden>
      <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------------------------------------------------------------- who it's for */

function WhoFor() {
  const people: [string, string][] = [
    ['Photographers and filmmakers', 'Lighting, posing, editing, gear'],
    ['Designers and artists', 'Branding, illustration, Figma, print'],
    ['Cooks and bakers', 'Recipes, small-chops business, cakes'],
    ['Coaches and consultants', 'Careers, money, interviews, leadership'],
    ['Developers and analysts', 'Code, data, spreadsheets, AI tools'],
    ['Musicians and producers', 'Beats, mixing, songwriting, an instrument'],
  ];
  return (
    <section className="bg-[#00230F] py-24 text-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="text-xs font-bold tracking-[0.25em] text-[#D0EA50] uppercase">Who it’s for</p>
          <h2 className="font-display mt-4 text-4xl leading-[1.02] font-extrabold tracking-tight sm:text-5xl">If people already ask you how you do it, you have a course.</h2>
          <p className="mt-5 max-w-sm text-white/65">
            You don’t need a studio or a big following. A phone, good light and something you know well is enough to start.
          </p>
        </div>
        <ul className="divide-y divide-white/12 border-y border-white/12">
          {people.map(([who, what], i) => (
            <li key={who} className="group flex items-baseline gap-5 py-5">
              <span className="w-7 shrink-0 text-sm text-white/35 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              <span className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <span className="font-display text-xl font-bold transition group-hover:text-[#D0EA50] sm:text-2xl">{who}</span>
                <span className="text-sm text-white/50">{what}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- steps */

function Steps() {
  const steps: [string, string][] = [
    ['Set up your page', 'Pick your name and write a line about yourself. This is the page buyers see.'],
    ['Upload your lessons', 'Add your videos in order, a cover and a short description. It all stays a draft until you say so.'],
    ['Send it to us', 'We watch it and check it’s clear, original and worth the price. If something needs work, we tell you exactly what.'],
    ['Share your link', 'Once it’s live, send your course link to your audience. Every sale shows up in your studio.'],
  ];
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-28">
      <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
        <h2 className="font-display text-4xl leading-[1.02] font-extrabold tracking-tight sm:text-5xl">From your phone to paying students, in four steps</h2>
        <p className="text-lg text-[#3A3A3A] md:pb-2">No website to build, no payment links to send and no WhatsApp group to manage. You make the course; the studio does the rest.</p>
      </div>
      <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-[#00230F]/10 ring-1 ring-[#00230F]/10 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([t, d], i) => (
          <li key={t} className="flex flex-col gap-3 bg-[#F6F7F3] p-7">
            <span className="font-display text-6xl font-extrabold text-transparent [-webkit-text-stroke:1.5px_#00230F]">{i + 1}</span>
            <p className="mt-2 text-lg font-bold">{t}</p>
            <p className="text-[15px] text-[#5E6B63]">{d}</p>
          </li>
        ))}
      </ol>
      <div className="mt-10">
        <Window url="create.upbreedlearn.com/studio">
          <StudioMock />
        </Window>
      </div>
    </section>
  );
}

function StudioMock() {
  return (
    <div className="grid sm:grid-cols-[200px_1fr]">
      <aside className="hidden flex-col gap-1 border-r border-[#EEF1EA] p-4 text-[13px] sm:flex">
        <p className="mb-2 text-[11px] font-bold tracking-widest text-[#8A938D] uppercase">Studio</p>
        {['Dashboard', 'My courses', 'Earnings', 'Profile'].map((x, i) => (
          <span key={x} className={`rounded-lg px-3 py-2 ${i === 1 ? 'bg-[#F1F7E0] font-semibold' : 'text-[#5E6B63]'}`}>
            {x}
          </span>
        ))}
      </aside>
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-widest text-[#8A938D] uppercase">Your course</p>
            <p className="text-lg font-bold">Phone Portraits 101</p>
          </div>
          <span className="rounded-full bg-[#FFF3D6] px-3 py-1 text-xs font-semibold text-[#7A5300]">With the Upbreed team</span>
        </div>
        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <ol className="flex flex-col gap-2">
            {['Welcome and what you need', 'Finding good light at home', 'Posing anyone in 5 minutes', 'Editing on your phone'].map((t, i) => (
              <li key={t} className="flex items-center gap-3 rounded-xl bg-[#F6F7F3] px-3 py-2.5 text-[13px]">
                <span className="flex size-6 items-center justify-center rounded-full bg-white text-[11px] font-bold ring-1 ring-[#E3E8E0]">{i + 1}</span>
                <span className="flex-1">{t}</span>
                {i === 0 && <span className="rounded-full bg-[#F1F7E0] px-2 py-0.5 text-[11px] font-semibold text-[#305B43]">Free preview</span>}
                <span className="text-[11px] text-[#8A938D]">{['3:12', '11:40', '14:05', '9:58'][i]}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-2 rounded-xl bg-[#00230F] p-4 text-white">
            <p className="text-[11px] text-white/60">Price</p>
            <p className="text-2xl font-bold">₦15,000</p>
            <p className="text-[12px] text-white/60">or $29 for buyers abroad</p>
            <p className="mt-auto rounded-lg bg-[#D0EA50] px-3 py-2 text-[12px] font-semibold text-[#00230F]">You get ₦12,000 a sale</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- the money: a receipt */

function Receipt() {
  const [price, setPrice] = useState(15000);
  const fee = Math.round((price * FEE) / 100);
  const [now] = useState(() => Date.now());
  const due = new Date(now + HOLD_DAYS * 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-28 md:grid-cols-[1fr_1fr]">
      <div className="order-2 md:order-1">
        <div className="relative mx-auto max-w-sm -rotate-2 bg-white px-7 pt-8 pb-10 font-mono text-[14px] text-[#00230F] shadow-[0_30px_60px_-25px_rgba(0,35,15,.35)] [mask:radial-gradient(circle_7px_at_7px_100%,transparent_6.5px,#000_7px)_-7px_100%/14px_100%_repeat-x]">
          <p className="font-display text-center text-lg font-extrabold tracking-wide">UPBREED CREATE</p>
          <p className="text-center text-[12px] text-[#8A938D]">One sale, explained</p>
          <div className="my-5 border-t border-dashed border-[#00230F]/25" />
          <Row label="Student pays" value={money(price, 'NGN')} />
          <Row label={`Upbreed (${FEE}%)`} value={`− ${money(fee, 'NGN')}`} muted />
          <div className="my-4 border-t border-dashed border-[#00230F]/25" />
          <Row label="You receive" value={money(price - fee, 'NGN')} big />
          <p className="mt-5 rounded-md bg-[#F1F7E0] px-3 py-2 text-center text-[12px] text-[#305B43]">Paid to your bank on {due}</p>
        </div>
      </div>
      <div className="order-1 md:order-2">
        <p className="text-xs font-bold tracking-[0.25em] text-[#305B43] uppercase">The money</p>
        <h2 className="font-display mt-4 text-4xl leading-[1.02] font-extrabold tracking-tight sm:text-5xl">One fee. Nothing hidden.</h2>
        <p className="mt-5 max-w-md text-lg text-[#3A3A3A]">
          It costs nothing to build or publish a course. When someone buys, we keep {FEE}% for payments, video hosting and support. The rest is yours, paid out {HOLD_DAYS} days after the sale.
        </p>
        <label className="mt-8 block max-w-sm">
          <span className="text-sm font-semibold">Try your own price</span>
          <span className="mt-2 flex items-center rounded-2xl bg-white px-4 ring-1 ring-[#00230F]/15 focus-within:ring-2 focus-within:ring-[#00230F]">
            <span className="text-lg text-[#8A938D]">₦</span>
            <input
              inputMode="numeric"
              value={price ? price.toLocaleString('en') : ''}
              onChange={e => setPrice(Math.min(10_000_000, Number(e.target.value.replace(/\D/g, '')) || 0))}
              className="w-full bg-transparent px-2 py-3.5 text-lg font-semibold outline-none"
              aria-label="Course price in naira"
            />
          </span>
        </label>
      </div>
    </section>
  );
}

function Row({ label, value, muted, big }: { label: string; value: string; muted?: boolean; big?: boolean }) {
  return (
    <p className={`flex items-baseline justify-between gap-4 py-1 ${muted ? 'text-[#8A938D]' : ''}`}>
      <span>{label}</span>
      <span className={big ? 'font-display text-2xl font-extrabold' : 'font-semibold'}>{value}</span>
    </p>
  );
}

/* ---------------------------------------------------------------- students */

function Students() {
  const gets = [
    ['Start before they pay', 'Your first lesson is free to watch, so people can see how you teach.'],
    ['Pay the way they like', 'Card or bank transfer in naira, or card in dollars from abroad.'],
    ['In straight away', 'The course unlocks the moment payment clears, with a login email to come back to.'],
    ['Watch anywhere', 'Phone, laptop or tablet, picking up where they stopped.'],
  ];
  return (
    <section className="mt-28 bg-[#E9EFDC]">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 md:grid-cols-[1.1fr_1fr]">
        <div className="relative">
          <div className="overflow-hidden rounded-3xl bg-[#00230F] shadow-[0_30px_60px_-25px_rgba(0,35,15,.45)]">
            <div className="relative aspect-video">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/create/lesson.jpg" alt="An instructor speaking to camera" className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/70 to-transparent px-5 pt-10 pb-4 text-white">
                <span className="flex size-9 items-center justify-center rounded-full bg-white/20 backdrop-blur">
                  <svg viewBox="0 0 16 16" className="ml-0.5 size-3.5" fill="currentColor" aria-hidden>
                    <path d="M4 2.5v11l9-5.5z" />
                  </svg>
                </span>
                <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
                  <span className="block h-full w-[38%] rounded-full bg-[#D0EA50]" />
                </span>
                <span className="text-xs tabular-nums">4:27 / 11:40</span>
              </div>
            </div>
            <div className="flex items-center justify-between px-5 py-4 text-white">
              <span>
                <span className="block text-[12px] text-white/50">Lesson 2 of 4</span>
                <span className="font-semibold">Finding good light at home</span>
              </span>
              <span className="rounded-full bg-[#D0EA50] px-3 py-1 text-[12px] font-semibold text-[#00230F]">Next lesson</span>
            </div>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold tracking-[0.25em] text-[#305B43] uppercase">For your students</p>
          <h2 className="font-display mt-4 text-4xl leading-[1.02] font-extrabold tracking-tight sm:text-5xl">A real classroom, not a Drive link</h2>
          <dl className="mt-8 grid gap-6 sm:grid-cols-2">
            {gets.map(([t, d]) => (
              <div key={t}>
                <dt className="font-bold">{t}</dt>
                <dd className="mt-1 text-[15px] text-[#3A3A3A]">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- faq + closing */

function Faq() {
  const qs: [string, string][] = [
    ['Do I need to be famous or have a big following?', 'No. Plenty of good courses come from people with a few hundred followers who trust them. What matters is that you know your subject and explain it clearly.'],
    ['What equipment do I need?', 'A recent phone, a quiet room and good light from a window will do. Clear sound matters more than a fancy camera.'],
    ['How much does it cost?', `Nothing up front. When a course sells, Upbreed keeps ${FEE}% and you get ${KEEP}%.`],
    ['When and how do I get paid?', `Each sale is held for ${HOLD_DAYS} days in case of a refund, then your share goes to your bank account.`],
    ['Why do you review every course?', 'So students can trust what they buy here. We check that lessons play, sound is clear and the course delivers what the title promises. Most reviews take a few days.'],
    ['How is this different from Upbreed Learn?', 'Upbreed Learn is our own catalogue, taught by instructors we invite. Upbreed Create is open to anyone with something to teach. Students use the same account on both.'],
  ];
  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-5 pt-28 md:grid-cols-[1fr_1.5fr]">
      <div>
        <h2 className="font-display text-4xl leading-[1.02] font-extrabold tracking-tight sm:text-5xl">Good questions</h2>
        <p className="mt-4 text-[#3A3A3A]">
          Something else on your mind? Write to{' '}
          <a href="mailto:hello@upbreedlearn.com" className="font-semibold underline decoration-[#D0EA50] decoration-2 underline-offset-4">
            hello@upbreedlearn.com
          </a>
          .
        </p>
      </div>
      <div className="border-t border-[#00230F]/12">
        {qs.map(([q, a]) => (
          <details key={q} className="group border-b border-[#00230F]/12 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
              {q}
              <span className="text-2xl leading-none text-[#305B43] transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 max-w-2xl text-[#3A3A3A]">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Closing() {
  const href = useCreateHref();
  return (
    <section className="mx-auto max-w-6xl px-5 pt-28">
      <div className="relative overflow-hidden rounded-[32px] bg-[#D0EA50] px-7 py-14 text-[#00230F] sm:px-14 sm:py-16">
        <Stripes className="right-[-80px] bottom-[-160px] w-[420px]" color="#00230F" opacity={0.12} />
        <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <h2 className="font-display max-w-xl text-4xl leading-[1.02] font-extrabold tracking-tight sm:text-5xl">Your first lesson could be live this week.</h2>
          <Link href={href('/studio')} className="shrink-0 self-start rounded-full bg-[#00230F] px-7 py-3.5 font-semibold text-[#D0EA50] md:self-auto">
            Open your studio
          </Link>
        </div>
      </div>
    </section>
  );
}
