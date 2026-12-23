// src/app/api/media/upload/route.ts
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import { getSupabaseAdminClient, isSupabaseConfigured } from '@/lib/server/supabase';
import {
  apiSuccess,
  apiError,
  apiUnauthorized,
  apiForbidden,
} from '@/lib/server/api-response';

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function detectImageSignature(buf: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WebP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'image/webp';
  }
  return null;
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized('Silakan masuk terlebih dahulu untuk mengunggah foto.');
  if (user.isSuspended) {
    return apiForbidden('Akun Anda sedang ditangguhkan.');
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return apiError('Permintaan unggah harus berupa multipart/form-data.', 'bad_request', 400);
  }

  const file = formData.get('file');
  const invitationId = formData.get('invitationId');

  if (!file || !(file instanceof File)) {
    return apiError('Berkas foto wajib disertakan.', 'bad_request', 400);
  }

  // Ownership check when invitationId is supplied
  if (typeof invitationId === 'string' && invitationId.trim()) {
    const inv = mockDb.getInvitationById(invitationId.trim());
    if (inv && inv.user_id !== user.id && user.role !== 'admin') {
      return apiForbidden('Anda tidak memiliki izin mengunggah media ke undangan ini.');
    }
  }

  const maxSizeMb = Number(mockDb.getSetting('maxPhotoSizeMb', 5)) || 5;
  const maxBytes = maxSizeMb * 1024 * 1024;
  if (file.size <= 0 || file.size > maxBytes) {
    return apiError(
      `Ukuran foto harus antara 1 byte hingga ${maxSizeMb} MB.`,
      'bad_request',
      400
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detectedMime = detectImageSignature(buffer);
  if (!detectedMime || !ALLOWED_MIME_TO_EXT[detectedMime]) {
    return apiError(
      'Format berkas tidak valid. Unggah gambar JPG, PNG, atau WebP asli.',
      'bad_request',
      400
    );
  }

  const ext = ALLOWED_MIME_TO_EXT[detectedMime];
  const safeUserDir = user.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const storagePath = `${safeUserDir}/${filename}`;

  // 1. Upload to Supabase Storage when configured
  if (isSupabaseConfigured()) {
    const supabaseAdmin = getSupabaseAdminClient();
    if (supabaseAdmin) {
      const bucket = process.env.SUPABASE_MEDIA_BUCKET || 'inviteme-media';
      const { error } = await supabaseAdmin.storage
        .from(bucket)
        .upload(storagePath, buffer, {
          contentType: detectedMime,
          upsert: false,
        });
      if (!error) {
        const { data: pubUrl } = supabaseAdmin.storage
          .from(bucket)
          .getPublicUrl(storagePath);
        return apiSuccess(
          {
            url: pubUrl.publicUrl,
            mimeType: detectedMime,
            sizeBytes: buffer.length,
            storage: 'supabase',
          },
          'Foto berhasil diunggah.'
        );
      }
    }
  }

  // 2. Persist locally to public/uploads/<userId>/<filename> and serve via /api/media/<userId>/<filename>
  // Serving via API route guarantees uploaded files are readable immediately in `next start` production builds.
  try {
    const targetDir = path.join(process.cwd(), 'public', 'uploads', safeUserDir);
    fs.mkdirSync(targetDir, { recursive: true });
    const fullPath = path.join(targetDir, filename);
    fs.writeFileSync(fullPath, buffer);
    return apiSuccess(
      {
        url: `/api/media/${safeUserDir}/${filename}`,
        mimeType: detectedMime,
        sizeBytes: buffer.length,
        storage: 'local',
      },
      'Foto berhasil diunggah.'
    );
  } catch {
    return apiError('Gagal menyimpan foto di server.', 'internal_server_error', 500);
  }
}
