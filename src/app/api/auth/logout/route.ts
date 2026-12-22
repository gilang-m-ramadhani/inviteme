// src/app/api/auth/logout/route.ts
import { apiSuccess } from '@/lib/server/api-response';
import { clearSessionCookie } from '@/lib/server/session';

export async function POST() {
  const res = apiSuccess({ loggedOut: true }, 'Anda telah keluar dari sesi akun.');
  return clearSessionCookie(res);
}
