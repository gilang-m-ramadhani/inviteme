// src/app/api/auth/login/route.ts
import { NextRequest } from 'next/server';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiError } from '@/lib/server/api-response';
import { attachSessionCookie } from '@/lib/server/session';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/server/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
    };

    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!email || !email.includes('@')) {
      return apiError('Alamat email tidak valid.', 'bad_request');
    }
    if (password.length < 6) {
      return apiError('Kata sandi minimal 6 karakter.', 'bad_request');
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error || !data.user) {
          return apiError('Email atau kata sandi salah.', 'unauthorized', 401);
        }
        const profile = await mockDb.getProfile(data.user.id);
        const isAdmin = mockDb.isAdmin(data.user.id);
        const res = apiSuccess(
          {
            user: {
              id: data.user.id,
              email: data.user.email || email,
              name:
                profile?.full_name ||
                data.user.user_metadata?.full_name ||
                email.split('@')[0],
              role: isAdmin ? ('super_admin' as const) : ('user' as const),
              freeQuotaUsed: profile?.free_quota_used ?? 0,
              isSuspended: profile?.status === 'suspended',
              createdAt: profile?.created_at || new Date().toISOString(),
            },
          },
          'Berhasil masuk ke akun Anda.'
        );
        return attachSessionCookie(
          res,
          {
            userId: data.user.id,
            email: data.user.email || email,
            role: isAdmin ? 'admin' : 'user',
          },
          req
        );
      }
    }

    const authRes = mockDb.authenticateUser(email, password);
    if (!authRes.ok || !authRes.profile) {
      const status = authRes.error === 'suspended' ? 403 : 401;
      return apiError(
        authRes.message || 'Email atau kata sandi tidak sesuai.',
        authRes.error === 'suspended' ? 'forbidden' : 'unauthorized',
        status
      );
    }

    const isAdmin = mockDb.isAdmin(authRes.profile.id);
    const res = apiSuccess(
      {
        user: {
          id: authRes.profile.id,
          email: authRes.profile.email || email,
          name: authRes.profile.full_name || 'Pengguna',
          role: isAdmin ? ('super_admin' as const) : ('user' as const),
          freeQuotaUsed: authRes.profile.free_quota_used,
          isSuspended: authRes.profile.status === 'suspended',
          createdAt: authRes.profile.created_at,
        },
      },
      `Selamat datang kembali, ${authRes.profile.full_name || 'Pengguna'}.`
    );

    return attachSessionCookie(
      res,
      {
        userId: authRes.profile.id,
        email: authRes.profile.email || email,
        role: isAdmin ? 'admin' : 'user',
      },
      req
    );
  } catch {
    return apiError('Format permintaan masuk tidak valid.', 'bad_request');
  }
}
