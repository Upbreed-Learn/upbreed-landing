'use client';

import { money, useCreateHref, useSignedIn } from '@/components/create/chrome';
import { STATUS } from '@/components/create/status';
import { https } from '@/lib/https';
import { apiError } from '@/lib/sessions';
import { cn, formatHMS } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, CheckCircle2, Circle, Trash2, Upload } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import * as tus from 'tus-js-client';

type Video = { id?: number; title: string; bunnyVideoId: string; durationInSeconds?: number; description?: string };
type Course = {
  id: number;
  title: string;
  description: string | null;
  thumbnail: string | null;
  categoryId: number | null;
  priceNgn: number | null;
  priceUsd: number | null;
  earlyPriceNgn: number | null;
  earlyPriceUsd: number | null;
  earlyBirdEndsAt: string | null;
  reviewStatus: string;
  reviewNote: string | null;
  isLive: boolean;
  noEnrolled: number;
  videos: Video[];
  missing: string[];
};

const field = 'w-full rounded-xl border border-[#D9DFD5] bg-white px-4 py-3 outline-none focus:border-[#305B43] disabled:bg-[#F3F5F0]';
const label = 'flex flex-col gap-1.5 text-sm font-semibold';
const card = 'flex flex-col gap-5 rounded-2xl bg-white p-6 ring-1 ring-[#E3E8E0]';
const show = (n: number | null | undefined) => (n == null ? '' : String(n));
const num = (v: string) => (v.trim() === '' ? null : Number(v.replace(/,/g, '')));
const toLocal = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export default function CourseEditor() {
  const { id } = useParams<{ id: string }>();
  const signedIn = useSignedIn();
  const href = useCreateHref();
  const router = useRouter();
  const qc = useQueryClient();
  const key = ['create', 'course-edit', id];
  const q = useQuery({ queryKey: key, enabled: signedIn, queryFn: () => https.get(`/creator/courses/${id}`).then(r => r.data.data as Course) });
  const cats = useQuery({ queryKey: ['categories'], queryFn: () => https.get('/category').then(r => r.data.data as { id: number; name: string }[]) });
  const refresh = () => qc.invalidateQueries({ queryKey: key });

  const [d, setD] = useState({ title: '', description: '', categoryId: '' });
  const [p, setP] = useState({ priceNgn: '', priceUsd: '', earlyPriceNgn: '', earlyPriceUsd: '', earlyBirdEndsAt: '' });
  const [lessons, setLessons] = useState<Video[]>([]);
  const [lessonsDirty, setLessonsDirty] = useState(false);
  // Fill the forms whenever fresh data arrives (set during render, not in an effect).
  const [loadedAt, setLoadedAt] = useState(0);
  if (q.data && q.dataUpdatedAt !== loadedAt) {
    const c = q.data;
    setLoadedAt(q.dataUpdatedAt);
    setD({ title: c.title, description: c.description ?? '', categoryId: show(c.categoryId) });
    setP({ priceNgn: show(c.priceNgn), priceUsd: show(c.priceUsd), earlyPriceNgn: show(c.earlyPriceNgn), earlyPriceUsd: show(c.earlyPriceUsd), earlyBirdEndsAt: toLocal(c.earlyBirdEndsAt) });
    setLessons(c.videos.map(v => ({ id: v.id, title: v.title, bunnyVideoId: v.bunnyVideoId, durationInSeconds: v.durationInSeconds, description: v.description ?? '' })));
    setLessonsDirty(false);
  }

  const saveDetails = useMutation({
    mutationFn: () => https.patch(`/creator/courses/${id}`, { title: d.title, description: d.description, ...(d.categoryId ? { categoryId: Number(d.categoryId) } : {}) }),
    onSuccess: () => {
      toast.success('Details saved');
      refresh();
    },
    onError: e => toast.error('Could not save', { description: apiError(e) }),
  });
  const saveCover = useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append('image', file);
      return https.patch(`/creator/courses/${id}`, fd);
    },
    onSuccess: () => {
      toast.success('Cover saved');
      refresh();
    },
    onError: e => toast.error('Could not upload the cover', { description: apiError(e) }),
  });
  const savePrice = useMutation({
    mutationFn: () =>
      https.patch(`/creator/courses/${id}`, {
        priceNgn: num(p.priceNgn),
        priceUsd: num(p.priceUsd),
        earlyPriceNgn: num(p.earlyPriceNgn),
        earlyPriceUsd: num(p.earlyPriceUsd),
        earlyBirdEndsAt: p.earlyBirdEndsAt ? new Date(p.earlyBirdEndsAt).toISOString() : null,
      }),
    onSuccess: () => {
      toast.success('Price saved');
      refresh();
    },
    onError: e => toast.error('Could not save the price', { description: apiError(e) }),
  });
  const saveLessons = useMutation({
    mutationFn: () => https.patch(`/course/${id}/videos`, { videos: lessons.map(l => ({ id: l.id, title: l.title, bunnyVideoId: l.bunnyVideoId, description: l.description ?? '' })) }),
    onSuccess: () => {
      toast.success('Lessons saved');
      refresh();
    },
    onError: e => toast.error('Could not save the lessons', { description: apiError(e) }),
  });
  const submit = useMutation({
    mutationFn: () => https.post(`/creator/courses/${id}/submit`),
    onSuccess: () => {
      toast.success('Sent for review', { description: 'We’ll email you when it’s reviewed.' });
      refresh();
    },
    onError: e => toast.error('Not sent yet', { description: apiError(e) }),
  });
  const remove = useMutation({
    mutationFn: () => https.delete(`/creator/courses/${id}`),
    onSuccess: () => router.push(href('/studio')),
    onError: e => toast.error('Could not delete', { description: apiError(e) }),
  });

  if (!signedIn) return <p className="mx-auto max-w-4xl px-5 py-16">Sign in to edit your course.</p>;
  if (q.isPending) return <p className="mx-auto max-w-4xl px-5 py-16 text-[#5E6B63]">Loading…</p>;
  if (q.isError) return <p className="mx-auto max-w-4xl px-5 py-16">This course doesn’t exist or isn’t yours.</p>;
  const c = q.data;
  const locked = c.reviewStatus === 'IN_REVIEW';
  const [statusLabel, statusTone] = STATUS[c.reviewStatus] ?? STATUS.DRAFT;
  /** The creator's 80% of a naira price. */
  const keep = (n: string) => money(Math.round(Number(n.replace(/,/g, '')) * 0.8), 'NGN');

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={href('/studio')} className="text-sm font-semibold text-[#305B43] hover:underline">
          ← Studio
        </Link>
        <div className="flex items-center gap-3">
          <Link href={href(`/course/${c.id}`)} className="text-sm font-semibold text-[#305B43] hover:underline">
            Preview course page
          </Link>
          <span className={cn('rounded-full px-3 py-1 text-xs font-bold', statusTone)}>{statusLabel}</span>
        </div>
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight">{c.title}</h1>

      {c.reviewStatus === 'CHANGES_REQUESTED' && c.reviewNote && (
        <div className="rounded-2xl bg-[#FDE8E7] p-5 text-[#7A1D14]">
          <p className="font-semibold">Changes requested by Upbreed</p>
          <p className="mt-1 whitespace-pre-line">{c.reviewNote}</p>
        </div>
      )}
      {locked && <div className="rounded-2xl bg-[#FFF4D6] p-5 text-[#6B4B00]">This course is being reviewed. You can edit it again once the review is done.</div>}

      {/* Checklist + submit */}
      {c.reviewStatus !== 'APPROVED' && !locked && (
        <section className={card}>
          <h2 className="text-lg font-bold">Ready for review?</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {['a title', 'a description (at least 40 characters)', 'a cover image', 'a category', 'a naira price', 'at least one lesson'].map(item => {
              const done = !c.missing.includes(item);
              return (
                <li key={item} className="flex items-center gap-2">
                  {done ? <CheckCircle2 className="size-4 text-[#2F6B11]" /> : <Circle className="size-4 text-[#B5BDB7]" />}
                  <span className={cn(done && 'text-[#5E6B63]')}>{item[0].toUpperCase() + item.slice(1)}</span>
                </li>
              );
            })}
          </ul>
          <button disabled={c.missing.length > 0 || submit.isPending} onClick={() => submit.mutate()} className="cursor-pointer self-start rounded-full bg-[#00230F] px-6 py-3 font-semibold text-[#D0EA50] disabled:opacity-40">
            {submit.isPending ? 'Sending…' : 'Send for review'}
          </button>
        </section>
      )}
      {c.reviewStatus === 'APPROVED' && (
        <p className="text-sm text-[#5E6B63]">Your course is live. Price changes apply straight away; changes to the title, description, cover or lessons are reviewed again, and your course stays on sale meanwhile.</p>
      )}

      {/* Details */}
      <section className={card}>
        <h2 className="text-lg font-bold">Details</h2>
        <label className={label}>
          Title
          <input disabled={locked} className={field} value={d.title} onChange={e => setD(s => ({ ...s, title: e.target.value }))} />
        </label>
        <label className={label}>
          Category
          <select disabled={locked} className={field} value={d.categoryId} onChange={e => setD(s => ({ ...s, categoryId: e.target.value }))}>
            <option value="">Choose…</option>
            {cats.data?.map(x => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Description <span className="font-normal text-[#5E6B63]">What will people learn, and who is it for?</span>
          <textarea disabled={locked} className={cn(field, 'min-h-40')} value={d.description} onChange={e => setD(s => ({ ...s, description: e.target.value }))} />
        </label>
        <button disabled={locked || saveDetails.isPending} onClick={() => saveDetails.mutate()} className="cursor-pointer self-start rounded-full bg-[#00230F] px-5 py-2.5 text-sm font-semibold text-[#D0EA50] disabled:opacity-40">
          {saveDetails.isPending ? 'Saving…' : 'Save details'}
        </button>
        <div className="flex flex-wrap items-center gap-4 border-t border-[#EEF2EC] pt-5">
          <div className="aspect-[16/10] w-48 overflow-hidden rounded-xl bg-[#E9EEE4]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {c.thumbnail && <img src={c.thumbnail} alt="" className="h-full w-full object-cover" />}
          </div>
          <label className={cn('cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold ring-1 ring-[#00230F]/20', locked && 'pointer-events-none opacity-40')}>
            {saveCover.isPending ? 'Uploading…' : c.thumbnail ? 'Change cover' : 'Upload cover'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => e.target.files?.[0] && saveCover.mutate(e.target.files[0])} />
          </label>
          <p className="text-xs text-[#5E6B63]">Landscape, at least 1280×800, under 5 MB.</p>
        </div>
      </section>

      {/* Price */}
      <section className={card}>
        <h2 className="text-lg font-bold">Price</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>
            Price in naira (₦)
            <input disabled={locked} className={field} inputMode="decimal" value={p.priceNgn} onChange={e => setP(s => ({ ...s, priceNgn: e.target.value }))} placeholder="15000" />
            {p.priceNgn && <span className="font-normal text-[#5E6B63]">You get {keep(p.priceNgn)} per sale</span>}
          </label>
          <label className={label}>
            Price in dollars ($) <span className="font-normal text-[#5E6B63]">optional, for buyers abroad</span>
            <input disabled={locked} className={field} inputMode="decimal" value={p.priceUsd} onChange={e => setP(s => ({ ...s, priceUsd: e.target.value }))} placeholder="15" />
          </label>
          <label className={label}>
            Early-bird price (₦) <span className="font-normal text-[#5E6B63]">optional</span>
            <input disabled={locked} className={field} inputMode="decimal" value={p.earlyPriceNgn} onChange={e => setP(s => ({ ...s, earlyPriceNgn: e.target.value }))} />
          </label>
          <label className={label}>
            Early-bird price ($) <span className="font-normal text-[#5E6B63]">optional</span>
            <input disabled={locked} className={field} inputMode="decimal" value={p.earlyPriceUsd} onChange={e => setP(s => ({ ...s, earlyPriceUsd: e.target.value }))} />
          </label>
          <label className={label}>
            Early bird ends
            <input disabled={locked} className={field} type="datetime-local" value={p.earlyBirdEndsAt} onChange={e => setP(s => ({ ...s, earlyBirdEndsAt: e.target.value }))} />
          </label>
        </div>
        <button disabled={locked || savePrice.isPending} onClick={() => savePrice.mutate()} className="cursor-pointer self-start rounded-full bg-[#00230F] px-5 py-2.5 text-sm font-semibold text-[#D0EA50] disabled:opacity-40">
          {savePrice.isPending ? 'Saving…' : 'Save price'}
        </button>
      </section>

      {/* Lessons */}
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Lessons</h2>
          {!locked && <LessonUpload courseId={id} onUploaded={v => { setLessons(ls => [...ls, v]); setLessonsDirty(true); }} />}
        </div>
        <p className="-mt-2 text-sm text-[#5E6B63]">The first lesson is a free preview. Videos take a few minutes to process after uploading.</p>
        {lessons.length ? (
          <ol className="flex flex-col gap-2">
            {lessons.map((l, i) => (
              <li key={l.id ?? l.bunnyVideoId} className="flex items-center gap-2 rounded-xl bg-[#F6F7F3] p-2 pl-4">
                <span className="w-6 text-sm font-bold text-[#5E6B63]">{i + 1}</span>
                <input
                  disabled={locked}
                  className="min-w-0 flex-1 rounded-lg bg-transparent px-2 py-2 outline-none focus:bg-white"
                  value={l.title}
                  onChange={e => {
                    const t = e.target.value;
                    setLessons(ls => ls.map((x, j) => (j === i ? { ...x, title: t } : x)));
                    setLessonsDirty(true);
                  }}
                />
                {i === 0 && <span className="rounded-full bg-[#D0EA50] px-2 text-[11px] font-bold">Free</span>}
                <span className="w-16 text-right text-xs text-[#5E6B63]">{l.durationInSeconds ? formatHMS(l.durationInSeconds) : 'new'}</span>
                {!locked && (
                  <>
                    <button aria-label="Move up" disabled={i === 0} onClick={() => { setLessons(ls => { const n = [...ls]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; }); setLessonsDirty(true); }} className="cursor-pointer rounded-lg p-2 hover:bg-white disabled:opacity-30">
                      <ArrowUp className="size-4" />
                    </button>
                    <button aria-label="Move down" disabled={i === lessons.length - 1} onClick={() => { setLessons(ls => { const n = [...ls]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; return n; }); setLessonsDirty(true); }} className="cursor-pointer rounded-lg p-2 hover:bg-white disabled:opacity-30">
                      <ArrowDown className="size-4" />
                    </button>
                    <button aria-label="Remove" onClick={() => { setLessons(ls => ls.filter((_, j) => j !== i)); setLessonsDirty(true); }} className="cursor-pointer rounded-lg p-2 text-[#B42318] hover:bg-white">
                      <Trash2 className="size-4" />
                    </button>
                  </>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-xl bg-[#F6F7F3] p-6 text-center text-sm text-[#5E6B63]">No lessons yet. Upload your first video.</p>
        )}
        {lessonsDirty && (
          <button disabled={saveLessons.isPending} onClick={() => saveLessons.mutate()} className="cursor-pointer self-start rounded-full bg-[#00230F] px-5 py-2.5 text-sm font-semibold text-[#D0EA50] disabled:opacity-40">
            {saveLessons.isPending ? 'Saving…' : 'Save lessons'}
          </button>
        )}
      </section>

      {c.noEnrolled === 0 && (
        <button
          onClick={() => window.confirm('Delete this course? This can’t be undone.') && remove.mutate()}
          className="cursor-pointer self-start text-sm font-semibold text-[#B42318] hover:underline"
        >
          Delete course
        </button>
      )}
    </div>
  );
}

/** Uploads a video straight from the browser to our video host (resumable, with progress). */
function LessonUpload({ courseId, onUploaded }: { courseId: string; onUploaded: (v: Video) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useRef<tus.Upload | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [name, setName] = useState('');

  const start = async (file: File) => {
    const title = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'New lesson';
    setName(title);
    try {
      setProgress(0);
      const { data } = await https.post(`/course/${courseId}/videos/upload`, { title });
      upload.current = new tus.Upload(file, {
        endpoint: data.endpoint,
        retryDelays: [0, 3000, 5000, 10000, 20000, 60000],
        chunkSize: 50 * 1024 * 1024,
        headers: { AuthorizationSignature: data.signature, AuthorizationExpire: String(data.expires), VideoId: data.videoId, LibraryId: String(data.libraryId) },
        metadata: { filetype: file.type, title },
        onProgress: (sent, total) => setProgress(Math.round((sent / total) * 100)),
        onError: err => {
          setProgress(null);
          toast.error('Upload failed', { description: err.message });
        },
        onSuccess: () => {
          setProgress(null);
          onUploaded({ title, bunnyVideoId: data.videoId });
          toast.success('Video uploaded', { description: 'Click "Save lessons" to keep it.' });
        },
      });
      upload.current.start();
    } catch (e) {
      setProgress(null);
      toast.error('Could not start the upload', { description: apiError(e) });
    }
  };

  return progress === null ? (
    <>
      <input ref={input} type="file" accept="video/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) start(f); e.target.value = ''; }} />
      <button onClick={() => input.current?.click()} className="flex cursor-pointer items-center gap-2 rounded-full bg-[#D0EA50] px-4 py-2 text-sm font-semibold text-[#00230F]">
        <Upload className="size-4" /> Upload a lesson
      </button>
    </>
  ) : (
    <div className="flex items-center gap-3 text-sm">
      <span className="max-w-40 truncate text-[#5E6B63]">{name}</span>
      <div className="h-2 w-40 overflow-hidden rounded-full bg-[#E3E8E0]">
        <div className="h-full bg-[#305B43] transition-all" style={{ width: `${progress}%` }} />
      </div>
      <span className="w-10">{progress}%</span>
      <button onClick={() => { upload.current?.abort(); setProgress(null); }} className="cursor-pointer text-[#5E6B63] underline">
        Cancel
      </button>
    </div>
  );
}
