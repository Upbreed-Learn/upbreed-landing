import { StoreGrid } from '@/components/store/grid';
import { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Upbreed Learn | Store',
  description: 'Presets, guides, templates, courses and bundles from Horpload Academy and Upbreed Learn instructors.',
};

export default function StorePage() {
  return (
    <div className="custom-font bg-[#F6F7F3] text-[#00230F]">
      <section className="bg-[#00230F] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-14 sm:px-8 md:py-20">
          <p className="text-xs font-bold tracking-[0.25em] text-[#D0EA50] uppercase">Store</p>
          <h1 className="max-w-2xl text-4xl leading-tight font-bold sm:text-5xl">Tools and lessons to make better pictures</h1>
          <p className="max-w-xl text-white/70">
            Presets, guides, templates and courses, made by working photographers. Buy once, download straight away, and keep them in{' '}
            <Link href="/student/downloads" className="text-[#D0EA50] underline underline-offset-4">
              My downloads
            </Link>
            .
          </p>
          <Link href="/academy" className="mt-2 w-fit text-sm font-semibold text-white underline decoration-[#D0EA50] decoration-2 underline-offset-4">
            Meet Horpload Academy →
          </Link>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
        <Suspense>
          <StoreGrid />
        </Suspense>
      </section>
    </div>
  );
}
