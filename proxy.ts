import { NextRequest, NextResponse } from 'next/server';
import { readLoginCookie } from './lib/login-cookie';

/** create.upbreedlearn.com: the creator marketplace. Its pages live under /create in this app. */
const isCreateHost = (host: string | null) => !!host && /^create\./i.test(host);

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get('host');
  const headers = new Headers(request.headers);

  if (isCreateHost(host)) {
    // Canonical addresses have no /create prefix on the creator site.
    if (pathname === '/create' || pathname.startsWith('/create/')) {
      const url = request.nextUrl.clone();
      url.pathname = pathname.slice('/create'.length) || '/';
      return NextResponse.redirect(url, 308);
    }
    headers.set('x-site', 'create');
    headers.set('x-site-base', '');
    // Google sign-in comes back here; it's the same page on both sites.
    if (pathname === '/auth/callback') return NextResponse.next({ request: { headers } });
    const url = request.nextUrl.clone();
    url.pathname = `/create${pathname === '/' ? '' : pathname}`;
    url.search = search;
    return NextResponse.rewrite(url, { request: { headers } });
  }

  // Preview of the creator site on the main domain: /create/...
  if (pathname === '/create' || pathname.startsWith('/create/')) {
    headers.set('x-site', 'create');
    headers.set('x-site-base', '/create');
    return NextResponse.next({ request: { headers } });
  }

  // My downloads: sign in first, then come straight back.
  if (pathname.startsWith('/student/downloads') && !readLoginCookie(request.cookies)) {
    return NextResponse.redirect(new URL('/?auth=login&next=%2Fstudent%2Fdownloads', request.url));
  }

  // Signed-in-only learner pages.
  if (
    pathname.startsWith('/student/settings') ||
    pathname.startsWith('/student/sessions') ||
    pathname === '/student/courses'
  ) {
    if (!readLoginCookie(request.cookies)) return NextResponse.redirect(new URL('/', request.url));
  }

  headers.set('x-site', 'main');
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Everything except Next's own files and static assets (anything with a file extension).
  matcher: ['/((?!_next/|api/|.*\\.[a-zA-Z0-9]+$).*)'],
};
