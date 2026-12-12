/** The login token. "ub" is shared by every upbreedlearn.com site; "rf" is the old one-site cookie, still read until it expires. */
export const LOGIN_COOKIE = 'ub';
export const OLD_LOGIN_COOKIE = 'rf';

export const readLoginCookie = (jar: { get(name: string): { value: string } | undefined }) =>
  jar.get(LOGIN_COOKIE)?.value || jar.get(OLD_LOGIN_COOKIE)?.value;
