'use client';

import { useCreateHref } from '@/components/create/chrome';
import { CourseTile, type ShopCourse } from '@/components/create/tiles';
import { https } from '@/lib/https';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';

type Profile = { displayName: string; slug: string; bio: string | null; avatarUrl: string | null; courses: Omit<ShopCourse, 'creator'>[] };

export default function CreatorPage() {
  const { slug } = useParams<{ slug: string }>();
  const href = useCreateHref();
  const q = useQuery({ queryKey: ['create', 'profile', slug], queryFn: () => https.get(`/creator/profile/${slug}`).then(r => r.data.data as Profile) });

  if (q.isPending) return <p className="mx-auto max-w-6xl px-5 py-16 text-[#5E6B63]">Loading…</p>;
  if (q.isError) return <p className="mx-auto max-w-6xl px-5 py-16">This creator page doesn’t exist.</p>;
  const p = q.data;
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="size-24 shrink-0 overflow-hidden rounded-full bg-[#D0EA50]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {p.avatarUrl ? <img src={p.avatarUrl} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-3xl font-bold">{p.displayName[0]}</span>}
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{p.displayName}</h1>
          {p.bio && <p className="mt-2 max-w-2xl text-[#3A3A3A]">{p.bio}</p>}
        </div>
      </div>
      <h2 className="mt-12 text-xl font-bold">Courses</h2>
      {p.courses.length ? (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {p.courses.map(c => (
            <CourseTile key={c.id} c={c} href={href} />
          ))}
        </div>
      ) : (
        <p className="mt-3 text-[#5E6B63]">No courses on sale yet.</p>
      )}
    </div>
  );
}
