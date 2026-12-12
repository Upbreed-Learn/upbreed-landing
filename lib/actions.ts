'use server';

import { cookies, headers } from 'next/headers';
import { StoreTokenRequest } from './constants';
import { LOGIN_COOKIE, OLD_LOGIN_COOKIE } from './login-cookie';

/** On upbreedlearn.com and its subdomains (beta, create), one login works on all of them. */
async function sharedDomain() {
  const host = ((await headers()).get('host') ?? '').split(':')[0].toLowerCase();
  return host === 'upbreedlearn.com' || host.endsWith('.upbreedlearn.com') ? '.upbreedlearn.com' : undefined;
}

export async function storeToken(request: StoreTokenRequest) {
  const jar = await cookies();
  jar.set({
    name: LOGIN_COOKIE,
    value: request.token,
    // Only the server can read the login token (page scripts can't), so a script injected into
    // a page can't steal it. The site gets it through /api/auth/token.
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    domain: await sharedDomain(),
    maxAge: 30 * 24 * 60 * 60, // same as the login itself
  });
  // The old login cookie belonged to one site only; it's replaced by the shared one.
  jar.delete({ name: OLD_LOGIN_COOKIE, path: '/' });
}

export async function deleteToken() {
  const jar = await cookies();
  jar.set({ name: LOGIN_COOKIE, value: '', path: '/', domain: await sharedDomain(), maxAge: 0 });
  jar.delete({ name: OLD_LOGIN_COOKIE, path: '/' });
}
