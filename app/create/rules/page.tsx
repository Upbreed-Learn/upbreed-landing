'use client';

import { CREATOR_RULES } from '@/components/create/rules';

export default function Rules() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <p className="text-xs font-bold tracking-[0.25em] text-[#305B43] uppercase">Upbreed Create</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight">Creator rules</h1>
      <p className="mt-4 text-[#3A3A3A]">The short version of what you agree to when you sell on Upbreed Create.</p>
      <ol className="mt-10 flex flex-col gap-6">
        {CREATOR_RULES.map(([t, d], i) => (
          <li key={t} className="flex gap-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#D0EA50] text-sm font-bold">{i + 1}</span>
            <div>
              <p className="font-semibold">{t}</p>
              <p className="mt-1 text-[#3A3A3A]">{d}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
