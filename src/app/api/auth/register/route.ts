// src/app/api/auth/register/route.ts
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
      fullName?: string;
    };

    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';
    const fullName = (body.fullName || '').trim();

    if (!email || !email.includes('@')) {
      return apiError('Alamat email tidak valid.', 'bad_request');
    }
    if (password.length < 8) {
      return apiError('Kata sandi wajib minimal 8 karakter.', 'bad_request');
    }
    if (fullName.length < 2) {
      return apiError('Nama lengkap wajib diisi (minimal 2 karakter).', 'bad_request');
    }

    let externalUserId: string | undefined;
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) {
          return apiError(error.message || 'Gagal mendaftar di Supabase Auth.', 'bad_request');
        }
        externalUserId = data.user?.id;
      }
    }

    const reg = mockDb.registerUser(email, password, fullName, externalUserId);
    if (!reg.ok || !reg.profile) {
      return apiError(reg.message || 'Gagal membuat akun baru.', 'bad_request', 409);
    }

    const res = apiSuccess(
      {
        user: {
          id: reg.profile.id,
          email: reg.profile.email || email,
          name: reg.profile.full_name || fullName,
          role: 'user' as const,
          freeQuotaUsed: reg.profile.free_quota_used,
          isSuspended: reg.profile.status === 'suspended',
          createdAt: reg.profile.created_at,
        },
      },
      'Pendaftaran berhasil. Akun Anda aktif dengan kuota undangan gratis.'
    );

    return attachSessionCookie(
      res,
      {
        userId: reg.profile.id,
        email: reg.profile.email || email,
        role: 'user',
      },
      req
    );
  } catch {
    return apiError('Format data pendaftaran tidak valid.', 'bad_request');
  }
}
