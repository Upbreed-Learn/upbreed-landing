'use client';

import { useGetToken } from '@/lib/queries/hooks';
import Link from 'next/link';
import { useQueryState } from 'nuqs';
import { createContext, useContext } from 'react';

export const SiteContext = createContext<{ site: 'main' | 'create'; base: string }>({ site: 'main', base: '/create' });

/** Links inside the creator site: "/studio" on create.upbreedlearn.com, "/create/studio" on the main domain. */
export const useCreateHref = () => {
  const { base } = useContext(SiteContext);
  return (path: string) => `${base}${path === '/' && base ? '' : path}` || '/';
};

/** Where buyers watch: the main Upbreed Learn player (same account). */
export const WATCH_BASE = 'https://beta.upbreedlearn.com';

export function useSignedIn() {
  const { data } = useGetToken();
  return Boolean(data?.data.token);
}

export function CreateNav() {
  const href = useCreateHref();
  const signedIn = useSignedIn();
  const [, setAuth] = useQueryState('auth');
  return (
    <header className="sticky top-0 z-40 border-b border-[#00230F]/8 bg-[#F6F7F3]/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href={href('/')} className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/email/logo-dark.png" alt="upbreed" className="h-6 w-auto sm:h-7" />
          <span className="rounded-full bg-[#D0EA50] px-2 py-0.5 text-[11px] font-bold tracking-wide text-[#00230F] uppercase">Create</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm font-semibold sm:gap-3">
          <Link href={href('/')} className="rounded-full px-3 py-2 hover:bg-[#00230F]/6 max-sm:hidden">
            Explore
          </Link>
          <Link href={href('/studio')} className="rounded-full px-3 py-2 hover:bg-[#00230F]/6">
            Studio
          </Link>
          {!signedIn && (
            <button onClick={() => setAuth('login')} className="cursor-pointer rounded-full bg-[#00230F] px-4 py-2 whitespace-nowrap text-[#D0EA50]">
              Sign in
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}

export function CreateFooter() {
  const href = useCreateHref();
  return (
    <footer className="mt-24 border-t border-[#E3E8E0]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-[#5E6B63] sm:flex-row sm:items-center sm:justify-between">
        <p>Upbreed Create: courses made and sold by independent creators.</p>
        <div className="flex flex-wrap gap-5">
          <Link href={href('/rules')} className="hover:text-[#00230F]">
            Creator rules
          </Link>
          <a href="https://beta.upbreedlearn.com" className="hover:text-[#00230F]">
            Upbreed Learn
          </a>
          <a href="mailto:hello@upbreedlearn.com" className="hover:text-[#00230F]">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}

export const money = (n: number | null | undefined, currency: 'NGN' | 'USD' | string) =>
  n == null ? '' : `${currency === 'NGN' ? '₦' : '$'}${Number(n).toLocaleString('en', { maximumFractionDigits: 2 })}`;
