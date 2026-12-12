import { cookies } from 'next/headers';
import { readLoginCookie } from '@/lib/login-cookie';

export async function GET() {
  const getCookies = await cookies();

  const resData = {
    token: readLoginCookie(getCookies),
  };

  return new Response(JSON.stringify(resData), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}
