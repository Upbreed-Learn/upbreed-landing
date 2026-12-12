'use client';

import { Button } from '@/components/ui/button';
import { https } from '@/lib/https';
import { apiError } from '@/lib/sessions';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

type Owned = {
  id: number;
  slug: string;
  title: string;
  typeLabel: string;
  coverUrl: string | null;
  boughtAt: string;
  limit: number;
  files: { id: number; name: string; size: number; used: number; left: number }[];
};

const size = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);

export default function Downloads() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['store', 'downloads'], queryFn: () => https.get('/store/downloads').then(r => r.data.data as Owned[]) });
  const get = useMutation({
    mutationFn: (fileId: number) => https.post(`/store/downloads/${fileId}/link`).then(r => r.data.data.url as string),
    onSuccess: url => {
      // A fresh 10-minute link; the browser downloads it without leaving the page.
      window.location.href = url;
      setTimeout(() => qc.invalidateQueries({ queryKey: ['store', 'downloads'] }), 2500);
    },
    onError: e => toast.error('Could not start the download', { description: apiError(e) }),
  });

  return (
    <div className="custom-font min-h-[60vh] bg-[#F6F7F3] text-[#00230F]">
      <section className="bg-[#00230F] text-white">
        <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
          <h1 className="text-3xl font-bold sm:text-4xl">My downloads</h1>
          <p className="mt-2 text-white/70">Everything you&apos;ve bought from the store. Each file has a set number of downloads, so save it somewhere safe.</p>
        </div>
      </section>
      <section className="mx-auto flex max-w-5xl flex-col gap-5 px-5 py-10 sm:px-8">
        {q.isPending ? (
          <p className="text-[#5E6B63]">Loading…</p>
        ) : q.isError ? (
          (q.error as { response?: { status?: number } })?.response?.status === 401 ? (
            <p className="text-[#5E6B63]">Log in to see your downloads.</p>
          ) : (
            <p className="text-[#B42318]">Could not load your downloads. Please refresh.</p>
          )
        ) : !q.data.length ? (
          <div className="flex flex-col items-start gap-4 rounded-2xl bg-white p-8 ring-1 ring-[#00230F]/8">
            <p className="text-lg font-semibold">Nothing here yet</p>
            <p className="text-[#5E6B63]">Presets, guides and templates you buy will show up here.</p>
            <Button asChild>
              <Link href="/store">Visit the store</Link>
            </Button>
          </div>
        ) : (
          q.data.map(p => (
            <article key={p.id} className="flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-[#00230F]/8 sm:flex-row">
              <Link href={`/store/${p.slug}`} className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#E9EFDC]">
                {p.coverUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.coverUrl} alt="" className="size-full object-cover" />
                )}
              </Link>
              <div className="flex flex-1 flex-col gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#5E6B63]">{p.typeLabel}</p>
                  <h2 className="text-lg font-bold">{p.title}</h2>
                </div>
                <ul className="flex flex-col divide-y divide-[#00230F]/8">
                  {p.files.map(f => (
                    <li key={f.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm">
                      <span className="min-w-0 flex-1 font-medium break-all">{f.name}</span>
                      <span className="text-[#5E6B63]">{size(f.size)}</span>
                      <span className="text-xs text-[#5E6B63]">{f.left > 0 ? `${f.left} of ${p.limit} left` : 'No downloads left'}</span>
                      <Button size="sm" disabled={f.left <= 0 || get.isPending} onClick={() => get.mutate(f.id)}>
                        {get.isPending && get.variables === f.id ? <LoaderCircle className="size-4 animate-spin" /> : <Download className="size-4" />}
                        Download
                      </Button>
                    </li>
                  ))}
                  {!p.files.length && <li className="py-2.5 text-sm text-[#5E6B63]">Files are being updated. Check back soon.</li>}
                </ul>
                {p.files.some(f => f.left <= 0) && (
                  <p className="text-xs text-[#5E6B63]">
                    Need more downloads? Write to{' '}
                    <a href="mailto:hello@upbreedlearn.com" className="font-semibold underline">
                      hello@upbreedlearn.com
                    </a>
                    .
                  </p>
                )}
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
