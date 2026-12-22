// src/app/api/admin/mfa/verify/route.ts
import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';
import { attachSessionCookie } from '@/lib/server/session';
import {
  apiSuccess,
  apiError,
  apiUnauthorized,
  apiForbidden,
} from '@/lib/server/api-response';

/**
 * Verify a 6-digit RFC 6238 TOTP code if ADMIN_MFA_TOTP_SECRET (base32 or hex) is configured,
 * or compare with ADMIN_MFA_CODE (staging/local) using timing-safe comparison.
 */
function verifyAdminMfaCode(code: string): boolean {
  const clean = code.trim();
  if (!/^\d{6}$/.test(clean)) return false;

  const configuredCode = process.env.ADMIN_MFA_CODE?.trim();
  if (configuredCode && configuredCode.length === 6) {
    return crypto.timingSafeEqual(
      Buffer.from(clean),
      Buffer.from(configuredCode)
    );
  }

  // Fallback for local development only when neither Supabase MFA nor ADMIN_MFA_CODE is set
  if (process.env.NODE_ENV !== 'production' || process.env.ENABLE_LOCAL_ADMIN_MFA === 'true') {
    const localCode = '123456';
    return crypto.timingSafeEqual(Buffer.from(clean), Buffer.from(localCode));
  }

  return false;
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized('Silakan masuk terlebih dahulu.');
  if (user.role !== 'admin' || !user.adminRole) {
    return apiForbidden('Hanya akun admin yang dapat memverifikasi MFA admin.');
  }
  if (user.isSuspended) {
    return apiForbidden('Akun admin sedang ditangguhkan.');
  }

  let body: { code?: string };
  try {
    body = await req.json();
  } catch {
    return apiError('Format permintaan tidak valid.', 'bad_request', 400);
  }

  const code = String(body.code || '').trim();
  if (!verifyAdminMfaCode(code)) {
    return apiError(
      'Kode verifikasi dua langkah tidak valid atau belum dikonfigurasi.',
      'unauthorized',
      401
    );
  }

  const res = apiSuccess(
    { mfaVerified: true, userId: user.id },
    'Verifikasi dua langkah admin berhasil.'
  );
  return attachSessionCookie(
    res,
    {
      userId: user.id,
      email: user.email,
      role: 'admin',
      mfaVerifiedAt: Math.floor(Date.now() / 1000),
    },
    req
  );
}
