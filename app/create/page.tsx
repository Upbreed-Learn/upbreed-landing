'use client';

import { money, useCreateHref } from '@/components/create/chrome';
import { Grain, Pill, Stripes, Window } from '@/components/create/look';
import { CourseTile, type ShopCourse } from '@/components/create/tiles';
import { https } from '@/lib/https';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const FEE = 20; // Upbreed's share of each sale, in percent
const KEEP = 100 - FEE;
const HOLD_DAYS = 14;

const TOPICS = ['Photography', 'Design', 'Music production', 'Bookkeeping', 'Fashion', 'Coding', 'Cooking', 'Languages', 'Film', 'Marketing', 'Fitness', 'Writing'];

export default function Explore() {
  const href = useCreateHref();
  const shop = useQuery({ queryKey: ['create', 'shop'], queryFn: () => https.get('/creator/shop').then(r => r.data.data as ShopCourse[]) });

  return (
    <div className="overflow-x-clip">
      <Hero />
      <Facts />
      <Calculator />
      <HowItWorks />
      <BeforeAfter />

      <section id="courses" className="mx-auto flex max-w-6xl flex-col gap-6 px-5 pt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Courses from our creators</h2>
          <Link href={href('/rules')} className="text-sm font-semibold text-[#305B43] hover:underline">
            How we review courses →
          </Link>
        </div>
        {shop.isPending ? (
          <p className="text-[#5E6B63]">Loading…</p>
        ) : shop.isError ? (
          <p className="text-[#B42318]">Could not load courses.</p>
        ) : !shop.data.length ? (
          <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-[#E3E8E0]">
            <p className="text-lg font-semibold">The first courses are on their way.</p>
            <p className="mt-1 text-[#5E6B63]">Be one of the first creators on Upbreed Create.</p>
            <Link href={href('/studio')} className="mt-5 inline-block rounded-full bg-[#00230F] px-6 py-3 font-semibold text-[#D0EA50]">
              Start creating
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
      <FinalCta />
    </div>
  );
}

/* ---------------------------------------------------------------- hero */

function ClaimPage({ dark }: { dark?: boolean }) {
  const href = useCreateHref();
  const router = useRouter();
  const [name, setName] = useState('');
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`${href('/studio')}${name ? `?page=${encodeURIComponent(name)}` : ''}`);
  };
  return (
    <form onSubmit={go} className={`flex w-full max-w-xl items-center gap-1 rounded-full p-1.5 pl-5 ${dark ? 'bg-white' : 'bg-white ring-1 ring-[#00230F]/15'}`}>
      <span className="shrink-0 text-[15px] text-[#8A938D]">
        <span className="max-sm:hidden">create.upbreedlearn.com</span>/c/
      </span>
      <input
        value={name}
        onChange={e => setName(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
        placeholder="yourname"
        aria-label="Your page name"
        className="min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-[#00230F] outline-none placeholder:font-normal placeholder:text-[#B5BDB7]"
      />
      <button className="shrink-0 cursor-pointer rounded-full bg-[#00230F] px-4 py-3 text-sm sm:px-5 font-semibold text-[#D0EA50] transition hover:bg-[#0C3A1E]">
        Claim your page
      </button>
    </form>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#06160C] text-white">
      <Grain />
      <div aria-hidden className="absolute top-[-20%] left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-[#D0EA50]/10 blur-[120px]" />
      <Stripes className="right-[-160px] bottom-[-120px] w-[560px] max-sm:hidden" />
      <Stripes className="top-[60px] left-[-220px] w-[420px] rotate-180 max-sm:hidden" opacity={0.05} />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-5 pt-20 pb-16 text-center sm:pt-28">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/8 px-3.5 py-1.5 text-[13px] ring-1 ring-white/12">
          <span className="size-1.5 rounded-full bg-[#D0EA50]" /> For teachers, coaches and creators
        </span>
        <h1 className="font-display mt-7 max-w-4xl text-[44px] leading-[0.98] font-extrabold tracking-[-0.03em] sm:text-[84px]">
          Turn what you know into <span className="text-[#D0EA50]">income</span>
        </h1>
        <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/70">
          Build a video course, set your own price in naira and dollars, and sell it to learners across Africa and beyond. You keep {KEEP}% of every sale.
        </p>
        <div className="mt-9 flex w-full justify-center">
          <ClaimPage dark />
        </div>
        <a href="#earn" className="mt-4 text-sm text-white/55 hover:text-white">
          Or see what you could earn ↓
        </a>
      </div>

      {/* What people teach here: a slow ribbon of topics */}
      <div className="relative border-y border-white/8 bg-white/[0.03] py-4">
        <div className="flex w-max animate-[ub-marquee_40s_linear_infinite] gap-3 motion-reduce:animate-none">
          {[...TOPICS, ...TOPICS].map((t, i) => (
            <span key={i} className="rounded-full px-4 py-1.5 text-sm whitespace-nowrap text-white/60 ring-1 ring-white/10">
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="relative mx-auto max-w-5xl px-5 pt-14">
        <Window url="create.upbreedlearn.com/studio">
          <StudioMock />
        </Window>
      </div>
    </section>
  );
}

function StudioMock() {
  return (
    <div className="grid gap-0 sm:grid-cols-[200px_1fr]">
      <aside className="hidden flex-col gap-1 border-r border-[#EEF1EA] p-4 text-[13px] sm:flex">
        <p className="mb-2 text-[11px] font-bold tracking-widest text-[#8A938D] uppercase">Studio</p>
        {['Dashboard', 'My courses', 'Earnings', 'Profile'].map((x, i) => (
          <span key={x} className={`rounded-lg px-3 py-2 ${i === 1 ? 'bg-[#F1F7E0] font-semibold' : 'text-[#5E6B63]'}`}>
            {x}
          </span>
        ))}
      </aside>
      <div className="flex flex-col gap-4 p-5 text-left sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-widest text-[#8A938D] uppercase">Your course</p>
            <p className="text-lg font-bold">Phone Portraits 101</p>
          </div>
          <span className="rounded-full bg-[#FFF3D6] px-3 py-1 text-xs font-semibold text-[#7A5300]">Waiting for review</span>
        </div>
        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <ol className="flex flex-col gap-2">
            {['Welcome and what you need', 'Finding good light at home', 'Posing anyone in 5 minutes', 'Editing on your phone'].map((t, i) => (
              <li key={t} className="flex items-center gap-3 rounded-xl bg-[#F6F7F3] px-3 py-2.5 text-[13px]">
                <span className="flex size-6 items-center justify-center rounded-full bg-white text-[11px] font-bold ring-1 ring-[#E3E8E0]">{i + 1}</span>
                <span className="flex-1">{t}</span>
                <span className="text-[11px] text-[#8A938D]">{['3:12', '11:40', '14:05', '9:58'][i]}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-2 rounded-xl bg-[#00230F] p-4 text-white">
            <p className="text-[11px] text-white/60">Price</p>
            <p className="text-2xl font-bold">₦15,000</p>
            <p className="text-[12px] text-white/60">Early bird ₦10,000 until 31 Jan</p>
            <p className="mt-auto rounded-lg bg-[#D0EA50] px-3 py-2 text-[12px] font-semibold text-[#00230F]">You get ₦12,000 a sale</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- facts */

function Facts() {
  const facts: [string, string][] = [
    [`${KEEP}%`, 'of every sale is yours'],
    ['₦ + $', 'price in naira and dollars'],
    [`${HOLD_DAYS} days`, 'from sale to payout'],
    ['1 review', 'before your course goes live'],
  ];
  return (
    <section className="relative overflow-hidden bg-[#D0EA50] pt-20 pb-14 text-[#00230F]">
      <Grain />
      <div className="relative mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-5 sm:grid-cols-4">
        {facts.map(([n, t]) => (
          <div key={n}>
            <p className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{n}</p>
            <p className="mt-1 text-[15px] text-[#00230F]/70 italic">{t}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- calculator */

function Stepper({ value, onChange, prefix, step, min }: { value: number; onChange: (n: number) => void; prefix?: string; step: number; min: number }) {
  return (
    <span className="inline-flex items-center rounded-2xl bg-[#D0EA50]/12 px-1 align-middle text-[#D0EA50] ring-1 ring-[#D0EA50]/40">
      <button type="button" aria-label="Less" onClick={() => onChange(Math.max(min, value - step))} className="cursor-pointer px-2 text-xl text-[#D0EA50]/70 hover:text-[#D0EA50]">
        −
      </button>
      <span className="min-w-[2ch] px-1 tabular-nums">
        {prefix}
        {value.toLocaleString('en')}
      </span>
      <button type="button" aria-label="More" onClick={() => onChange(value + step)} className="cursor-pointer px-2 text-xl text-[#D0EA50]/70 hover:text-[#D0EA50]">
        +
      </button>
    </span>
  );
}

function Calculator() {
  const [cur, setCur] = useState<'NGN' | 'USD'>('NGN');
  const [buyers, setBuyers] = useState(25);
  const [ngn, setNgn] = useState(15000);
  const [usd, setUsd] = useState(29);
  const price = cur === 'NGN' ? ngn : usd;
  const earned = Math.round(buyers * price * (KEEP / 100));
  return (
    <section id="earn" className="relative scroll-mt-20 overflow-hidden bg-[#06160C] py-24 text-white">
      <Grain />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center px-5 text-center">
        <span className="rounded-full bg-white/8 px-3.5 py-1.5 text-[13px] ring-1 ring-white/12">Earnings calculator</span>
        <h2 className="font-display mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">What could your course earn?</h2>
        <p className="font-display mt-8 text-2xl leading-[1.9] font-bold text-white/55 sm:text-3xl">
          If <Stepper value={buyers} onChange={setBuyers} step={5} min={1} /> people buy your course at{' '}
          {cur === 'NGN' ? <Stepper value={ngn} onChange={setNgn} prefix="₦" step={2500} min={1000} /> : <Stepper value={usd} onChange={setUsd} prefix="$" step={5} min={5} />} each, you
          keep
        </p>
        <div className="mt-6 inline-flex rounded-full bg-white/8 p-1 text-sm ring-1 ring-white/10">
          {(['NGN', 'USD'] as const).map(c => (
            <button key={c} onClick={() => setCur(c)} className={`cursor-pointer rounded-full px-4 py-1.5 font-semibold ${cur === c ? 'bg-white text-[#00230F]' : 'text-white/60'}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="mt-8 w-full max-w-md rounded-3xl bg-white/[0.05] px-6 py-8 ring-1 ring-white/10">
          <p className="font-display text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">{money(earned, cur)}</p>
          <p className="mt-3 text-sm text-white/55">
            After Upbreed&apos;s {FEE}% fee. Paid {HOLD_DAYS} days after each sale.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- how it works: stacked cards */

type Card = { title: string; line: string; points: string[]; tone: 'dark' | 'lime' | 'green'; mock: React.ReactNode };

function HowItWorks() {
  const cards: Card[] = [
    {
      title: 'Build your course',
      line: 'Upload your videos, put them in order and add a cover. Everything saves as a draft until you’re ready.',
      points: ['Upload lessons in any order', 'First lesson free as a preview', 'Edit any time'],
      tone: 'dark',
      mock: (
        <Window url="create.upbreedlearn.com/studio/courses/12">
          <div className="flex flex-col gap-2 p-5">
            {[
              ['Welcome and what you need', 'Free preview'],
              ['Finding good light at home', 'Uploaded'],
              ['Posing anyone in 5 minutes', 'Uploading 64%'],
            ].map(([t, s], i) => (
              <div key={t} className="flex items-center gap-3 rounded-xl bg-[#F6F7F3] px-3 py-3 text-[13px]">
                <span className="text-[#8A938D]">⋮⋮</span>
                <span className="flex-1 font-medium">{t}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${i === 0 ? 'bg-[#F1F7E0] text-[#305B43]' : i === 2 ? 'bg-[#EEF1EA] text-[#5E6B63]' : 'text-[#305B43]'}`}>{s}</span>
              </div>
            ))}
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#EEF1EA]">
              <div className="h-full w-[64%] rounded-full bg-[#D0EA50]" />
            </div>
          </div>
        </Window>
      ),
    },
    {
      title: 'Set your price',
      line: 'Charge what your knowledge is worth, in naira and dollars, with an early-bird price for launch week.',
      points: ['Naira and dollar prices', 'Early-bird prices that switch on a date', 'See what you get before you publish'],
      tone: 'lime',
      mock: (
        <Window url="create.upbreedlearn.com/studio/courses/12">
          <div className="grid grid-cols-2 gap-3 p-5 text-[13px]">
            {[
              ['Price in naira', '₦15,000'],
              ['Price in dollars', '$29'],
              ['Early bird', '₦10,000'],
              ['Ends', '31 January'],
            ].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-[#F6F7F3] p-3">
                <p className="text-[11px] text-[#8A938D]">{l}</p>
                <p className="mt-0.5 text-sm font-bold sm:text-base">{v}</p>
              </div>
            ))}
            <p className="col-span-2 rounded-xl bg-[#00230F] px-4 py-3 font-semibold text-[#D0EA50]">You get ₦12,000 for every sale at full price</p>
          </div>
        </Window>
      ),
    },
    {
      title: 'We review it',
      line: 'Our team watches every course before it goes on sale, so buyers trust what they find here. Usually within a few days.',
      points: ['Clear notes if anything needs fixing', 'Email when you’re live', 'Your own creator page'],
      tone: 'green',
      mock: (
        <Window url="create.upbreedlearn.com/studio">
          <ol className="flex flex-col gap-0 p-5 text-[13px]">
            {[
              ['Sent for review', 'Mon, 9:14', true],
              ['Reviewed by Upbreed', 'Wed, 16:02', true],
              ['Live on Upbreed Create', 'Wed, 16:02', true],
            ].map(([t, d, on], i) => (
              <li key={String(t)} className="flex gap-3">
                <span className="flex flex-col items-center">
                  <span className={`mt-1 size-3 rounded-full ${on ? 'bg-[#D0EA50] ring-4 ring-[#F1F7E0]' : 'bg-[#E3E8E0]'}`} />
                  {i < 2 && <span className="w-px flex-1 bg-[#E3E8E0]" />}
                </span>
                <span className="pb-5">
                  <span className="block font-semibold">{t}</span>
                  <span className="text-[#8A938D]">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </Window>
      ),
    },
    {
      title: 'Get paid',
      line: 'Buyers pay by card or bank transfer. They get instant access and a login email; you get your share.',
      points: ['Card and bank transfer', 'Buyers abroad pay in dollars', `Paid out ${HOLD_DAYS} days after each sale`],
      tone: 'dark',
      mock: (
        <Window url="create.upbreedlearn.com/studio">
          <div className="grid grid-cols-3 gap-3 p-5 text-[13px]">
            {[
              ['Ready to pay out', '₦96,000'],
              ['On hold', '₦36,000'],
              ['Paid so far', '₦240,000'],
            ].map(([l, v], i) => (
              <div key={l} className={`rounded-xl p-3 ${i === 0 ? 'bg-[#00230F] text-white' : 'bg-[#F6F7F3]'}`}>
                <p className={`text-[11px] ${i === 0 ? 'text-white/60' : 'text-[#8A938D]'}`}>{l}</p>
                <p className="mt-0.5 text-sm font-bold sm:text-base">{v}</p>
              </div>
            ))}
            <div className="col-span-3 flex flex-col gap-1.5">
              {['Ada bought Phone Portraits 101', 'Kofi bought Phone Portraits 101'].map((t, i) => (
                <p key={t} className="flex justify-between rounded-lg bg-[#F6F7F3] px-3 py-2">
                  <span>{t}</span>
                  <span className="font-semibold text-[#305B43]">+{i ? '$23.20' : '₦12,000'}</span>
                </p>
              ))}
            </div>
          </div>
        </Window>
      ),
    },
  ];

  return (
    <section className="mx-auto max-w-6xl px-5 pt-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">
          From idea to <span className="rounded-2xl bg-[#D0EA50] px-3">on sale</span>
        </h2>
        <p className="mt-4 text-lg text-[#3A3A3A]">Four steps, one place. No website to build and no payment links to chase.</p>
      </div>
      <div className="mt-14 flex flex-col">
        {cards.map((c, i) => (
          <StackCard key={c.title} card={c} index={i} />
        ))}
      </div>
    </section>
  );
}

function StackCard({ card, index }: { card: Card; index: number }) {
  const tone = {
    dark: 'bg-[#06160C] text-white',
    green: 'bg-[#305B43] text-white',
    lime: 'bg-[#D0EA50] text-[#00230F]',
  }[card.tone];
  const dark = card.tone !== 'lime';
  return (
    <article
      className={`relative overflow-hidden rounded-[28px] ${tone} mb-6 md:sticky shadow-[0_-20px_40px_-25px_rgba(0,0,0,.35)]`}
      style={{ top: `${88 + index * 18}px` }}
    >
      <Grain />
      <Stripes className="right-[-120px] bottom-[-180px] w-[420px]" color={dark ? '#D0EA50' : '#00230F'} opacity={dark ? 0.06 : 0.08} />
      <div className="relative grid gap-8 p-7 sm:p-10 md:grid-cols-[1.25fr_1fr] md:items-center">
        <div className="order-2 md:order-1">{card.mock}</div>
        <div className="order-1 flex flex-col gap-4 md:order-2">
          <span className={`text-sm font-semibold ${dark ? 'text-[#D0EA50]' : 'text-[#305B43]'}`}>Step {index + 1}</span>
          <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{card.title}</h3>
          <p className={dark ? 'text-white/70' : 'text-[#00230F]/75'}>{card.line}</p>
          <div className="mt-2 flex flex-col items-start gap-2.5">
            {card.points.map(p => (
              <Pill key={p} dark={dark}>
                {p}
              </Pill>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- before / after */

function BeforeAfter() {
  const before: [string, string, string][] = [
    ['🏦', 'Bank transfer', 'Waiting for a screenshot, then checking your app'],
    ['📁', 'Google Drive link', 'Shared once, forwarded to ten people'],
    ['💬', 'WhatsApp group', 'Adding every buyer by hand'],
  ];
  return (
    <section className="relative mt-24 overflow-hidden bg-[#305B43] py-24 text-white">
      <Grain />
      <Stripes className="top-[-80px] left-[-180px] w-[460px] rotate-180" opacity={0.07} />
      <div className="relative mx-auto max-w-6xl px-5">
        <h2 className="font-display mx-auto max-w-3xl text-center text-4xl font-extrabold tracking-tight sm:text-5xl">Stop selling your course through your DMs</h2>

        <p className="font-display mt-14 text-2xl font-bold">The usual way</p>
        <div className="mt-5 grid gap-4 rounded-[28px] bg-black/15 p-4 sm:grid-cols-3 sm:p-6">
          {before.map(([icon, t, d], i) => (
            <div key={t} className={`rounded-2xl bg-[#06160C] p-5 ${['-rotate-2', 'rotate-1', '-rotate-1'][i]}`}>
              <p className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-white/8 text-lg">{icon}</span>
                <span className="font-semibold">{t}</span>
              </p>
              <p className="mt-3 text-sm text-white/60">{d}</p>
            </div>
          ))}
        </div>

        <p className="font-display mt-14 text-2xl font-bold">With Upbreed Create</p>
        <div className="mt-5 grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <div className="rounded-3xl bg-[#F6F7F3] p-5 text-[#00230F]">
            <p className="font-display text-lg font-bold">Buyer pays</p>
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
              <span className="flex size-9 items-center justify-center rounded-full bg-[#F1F7E0] text-xs font-bold">AO</span>
              <span className="text-[13px]">
                <b>Ada paid ₦15,000</b>
                <br />
                <span className="text-[#8A938D]">by bank transfer</span>
              </span>
            </div>
            <p className="mt-4 rounded-xl bg-[#F1F7E0] px-3 py-2 text-[13px] font-medium text-[#305B43]">✓ Payment checked automatically</p>
          </div>
          <Arrow />
          <div className="rounded-3xl bg-[#06160C] p-5">
            <p className="font-display text-lg font-bold">Gets instant access</p>
            <div className="mt-4 flex flex-col gap-2">
              {['Lesson 1 · Welcome', 'Lesson 2 · Light at home', 'Lesson 3 · Posing'].map(t => (
                <p key={t} className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5 text-[13px] text-[#00230F]">
                  {t} <span className="rounded-full bg-[#F1F7E0] px-2 py-0.5 text-[11px] font-semibold text-[#305B43]">Unlocked</span>
                </p>
              ))}
            </div>
          </div>
          <Arrow />
          <div className="rounded-3xl bg-[#D0EA50] p-5 text-[#00230F]">
            <p className="font-display text-lg font-bold">Gets their login email</p>
            <div className="mt-4 rounded-2xl bg-white p-4 text-[13px] shadow-sm">
              <p className="text-[#8A938D]">Upbreed Learn · just now</p>
              <p className="mt-2 font-semibold">You’re in: Phone Portraits 101</p>
              <p className="mt-1 text-[#5E6B63]">Set your password and start watching. Your course is waiting.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Arrow() {
  return (
    <span aria-hidden className="flex size-10 items-center justify-center self-center rounded-full bg-white text-[#00230F] max-md:mx-auto max-md:rotate-90">
      →
    </span>
  );
}

/* ---------------------------------------------------------------- faq + final */

function Faq() {
  const qs: [string, string][] = [
    ['Who can sell on Upbreed Create?', 'Anyone with something real to teach. Create a free account, set up your creator page and start building. Every course is reviewed before it goes on sale.'],
    ['How much does it cost?', `Nothing to start. When a course sells, Upbreed keeps ${FEE}% to cover payments, video hosting and support, and you keep ${KEEP}%.`],
    ['When do I get paid?', `Your share of each sale is held for ${HOLD_DAYS} days, in case of refunds, then paid to your bank account.`],
    ['How long does the review take?', 'Usually a few days. If something needs changing, you get a clear note by email and in your studio.'],
    ['Can buyers outside Nigeria pay?', 'Yes. Set a dollar price and buyers abroad can pay by card.'],
    ['Is this the same as Upbreed Learn?', 'Upbreed Learn is our own catalogue of classes from invited instructors. Upbreed Create is open to every creator. Learners use one account for both.'],
  ];
  return (
    <section className="mx-auto max-w-3xl px-5 pt-24">
      <h2 className="font-display text-center text-4xl font-extrabold tracking-tight">Questions</h2>
      <div className="mt-8 divide-y divide-[#E3E8E0] rounded-3xl bg-white px-6 ring-1 ring-[#E3E8E0]">
        {qs.map(([q, a]) => (
          <details key={q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {q}
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#F1F7E0] text-lg transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-[#3A3A3A]">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-24">
      <div className="relative overflow-hidden rounded-[32px] bg-[#06160C] px-6 py-16 text-center text-white sm:py-20">
        <Grain />
        <Stripes className="right-[-140px] bottom-[-200px] w-[480px]" />
        <div className="relative flex flex-col items-center">
          <h2 className="font-display max-w-2xl text-4xl font-extrabold tracking-tight sm:text-6xl">Your first course starts today</h2>
          <p className="mt-4 max-w-md text-white/65">Claim your page, upload your first lesson and send it for review when you&apos;re ready.</p>
          <div className="mt-8 flex w-full justify-center">
            <ClaimPage dark />
          </div>
        </div>
      </div>
    </section>
  );
}
