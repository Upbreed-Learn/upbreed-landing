'use client';

import { money, useCreateHref, useSignedIn } from '@/components/create/chrome';
import { CREATOR_RULES } from '@/components/create/rules';
import { STATUS } from '@/components/create/status';
import { https } from '@/lib/https';
import { apiError } from '@/lib/sessions';
import { cn } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryState } from 'nuqs';
import { useState } from 'react';
import { toast } from 'sonner';

type Profile = { id: number; displayName: string; slug: string; bio: string | null; avatarUrl: string | null };
type MyCourse = { id: number; title: string; thumbnail: string | null; reviewStatus: string; reviewNote: string | null; isLive: boolean; priceNgn: number | null; noEnrolled: number };
type Earnings = { totals: { currency: string; sales: number; earned: number; available: number; held: number; paidOut: number }[] };

const field = 'w-full rounded-xl border border-[#D9DFD5] bg-white px-4 py-3 outline-none focus:border-[#305B43]';


export default function Studio() {
  const signedIn = useSignedIn();
  const [, setAuth] = useQueryState('auth');
  const me = useQuery({
    queryKey: ['create', 'me'],
    enabled: signedIn,
    queryFn: () => https.get('/creator/me').then(r => r.data as { data: Profile | null; meta: { feePercent: number; holdDays: number } }),
  });

  if (!signedIn) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">Your creator studio</h1>
        <p className="mt-3 text-[#3A3A3A]">Sign in with your Upbreed account, or create one, to start building your course.</p>
        <div className="mt-8 flex justify-center gap-3">
          <button onClick={() => setAuth('login')} className="cursor-pointer rounded-full bg-[#00230F] px-6 py-3 font-semibold text-[#D0EA50]">
            Sign in
          </button>
          <button onClick={() => setAuth('sign-up')} className="cursor-pointer rounded-full px-6 py-3 font-semibold ring-1 ring-[#00230F]/20">
            Create an account
          </button>
        </div>
      </div>
    );
  }
  if (me.isPending) return <p className="mx-auto max-w-6xl px-5 py-16 text-[#5E6B63]">Loading…</p>;
  if (me.isError) return <p className="mx-auto max-w-6xl px-5 py-16 text-[#B42318]">Could not load your studio.</p>;
  if (!me.data.data) return <Onboarding feePercent={me.data.meta.feePercent} />;
  return <Dashboard profile={me.data.data} />;
}

function Onboarding({ feePercent }: { feePercent: number }) {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState(() => (typeof window === 'undefined' ? '' : (new URLSearchParams(window.location.search).get('page') ?? '').toLowerCase().replace(/[^a-z0-9-]/g, '')));
  const [bio, setBio] = useState('');
  const [agree, setAgree] = useState(false);
  const create = useMutation({
    mutationFn: () => https.post('/creator/me', { displayName: name, slug: slug || undefined, bio: bio || undefined, agree }),
    onSuccess: () => {
      toast.success('Welcome to Upbreed Create');
      qc.invalidateQueries({ queryKey: ['create', 'me'] });
    },
    onError: e => toast.error('Could not set up your profile', { description: apiError(e) }),
  });
  return (
    <div className="mx-auto max-w-2xl px-5 py-14">
      <p className="text-xs font-bold tracking-[0.25em] text-[#305B43] uppercase">Become a creator</p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Set up your creator profile</h1>
      <p className="mt-2 text-[#3A3A3A]">This is what buyers see on your courses and your public page. You keep {100 - feePercent}% of every sale.</p>
      <div className="mt-8 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Your name or brand
          <input className={field} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Kemi Lens" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Page name <span className="font-normal text-[#5E6B63]">(optional; letters, numbers and dashes)</span>
          <input className={field} value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} placeholder="kemi-lens" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          About you <span className="font-normal text-[#5E6B63]">(optional)</span>
          <textarea className={cn(field, 'min-h-28')} value={bio} onChange={e => setBio(e.target.value)} placeholder="What you do and what you’ll teach." />
        </label>
        <div className="rounded-2xl bg-white p-5 ring-1 ring-[#E3E8E0]">
          <p className="font-semibold">Creator rules</p>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-[#3A3A3A]">
            {CREATOR_RULES.map(([t, d]) => (
              <li key={t}>
                <b>{t}.</b> {d}
              </li>
            ))}
          </ul>
          <label className="mt-4 flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} className="size-4" /> I agree to the creator rules
          </label>
        </div>
        <button
          disabled={name.trim().length < 2 || !agree || create.isPending}
          onClick={() => create.mutate()}
          className="cursor-pointer self-start rounded-full bg-[#00230F] px-6 py-3 font-semibold text-[#D0EA50] disabled:opacity-40"
        >
          {create.isPending ? 'Setting up…' : 'Create my profile'}
        </button>
      </div>
    </div>
  );
}

function Dashboard({ profile }: { profile: Profile }) {
  const href = useCreateHref();
  const router = useRouter();
  const courses = useQuery({ queryKey: ['create', 'my-courses'], queryFn: () => https.get('/creator/courses').then(r => r.data.data as MyCourse[]) });
  const earnings = useQuery({ queryKey: ['create', 'earnings'], queryFn: () => https.get('/creator/earnings').then(r => r.data as { data: Earnings; meta: { feePercent: number; holdDays: number } }) });
  const [title, setTitle] = useState('');
  const create = useMutation({
    mutationFn: () => https.post('/creator/courses', { title }).then(r => r.data.data as MyCourse),
    onSuccess: c => router.push(href(`/studio/courses/${c.id}`)),
    onError: e => toast.error('Could not create the course', { description: apiError(e) }),
  });
  const totals = earnings.data?.data.totals ?? [];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-[#5E6B63]">Creator studio</p>
          <h1 className="text-3xl font-extrabold tracking-tight">{profile.displayName}</h1>
        </div>
        <Link href={href(`/c/${profile.slug}`)} className="text-sm font-semibold text-[#305B43] hover:underline">
          View your public page →
        </Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        {(totals.length ? totals : [{ currency: 'NGN', sales: 0, earned: 0, available: 0, held: 0, paidOut: 0 }]).map(t => (
          <div key={t.currency} className="contents">
            <div className="rounded-2xl bg-white p-5 ring-1 ring-[#E3E8E0]">
              <p className="text-sm text-[#5E6B63]">Ready to be paid</p>
              <p className="mt-1 text-2xl font-bold">{money(t.available, t.currency)}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 ring-1 ring-[#E3E8E0]">
              <p className="text-sm text-[#5E6B63]">On hold ({earnings.data?.meta.holdDays ?? 14} days after each sale)</p>
              <p className="mt-1 text-2xl font-bold">{money(t.held, t.currency)}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 ring-1 ring-[#E3E8E0]">
              <p className="text-sm text-[#5E6B63]">
                {t.sales} {t.sales === 1 ? 'sale' : 'sales'} · you keep {100 - (earnings.data?.meta.feePercent ?? 20)}%
              </p>
              <p className="mt-1 text-2xl font-bold">{money(t.earned, t.currency)}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Your courses</h2>
          <div className="flex gap-2">
            <input className="w-64 rounded-full border border-[#D9DFD5] bg-white px-4 py-2 text-sm outline-none focus:border-[#305B43]" value={title} onChange={e => setTitle(e.target.value)} placeholder="New course title" />
            <button disabled={title.trim().length < 3 || create.isPending} onClick={() => create.mutate()} className="cursor-pointer rounded-full bg-[#00230F] px-5 py-2 text-sm font-semibold text-[#D0EA50] disabled:opacity-40">
              {create.isPending ? 'Creating…' : 'New course'}
            </button>
          </div>
        </div>
        {courses.isPending ? (
          <p className="text-[#5E6B63]">Loading…</p>
        ) : !courses.data?.length ? (
          <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-[#E3E8E0]">
            <p className="font-semibold">No courses yet.</p>
            <p className="mt-1 text-sm text-[#5E6B63]">Give your first course a title above to start building it.</p>
          </div>
        ) : (
          <ul className="divide-y divide-[#EEF2EC] overflow-hidden rounded-2xl bg-white ring-1 ring-[#E3E8E0]">
            {courses.data.map(c => {
              const [label, tone] = STATUS[c.reviewStatus] ?? STATUS.DRAFT;
              return (
                <li key={c.id}>
                  <Link href={href(`/studio/courses/${c.id}`)} className="flex items-center gap-4 p-4 hover:bg-[#F9FAF7]">
                    <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-[#E9EEE4]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {c.thumbnail && <img src={c.thumbnail} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{c.title}</p>
                      <p className="text-sm text-[#5E6B63]">
                        {c.priceNgn ? money(c.priceNgn, 'NGN') : 'No price yet'} · {c.noEnrolled} {c.noEnrolled === 1 ? 'buyer' : 'buyers'}
                      </p>
                    </div>
                    <span className={cn('rounded-full px-3 py-1 text-xs font-bold', tone)}>{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
