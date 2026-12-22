// src/lib/server/api-response.ts
import { NextResponse } from 'next/server';
import { ApiResponse, ApiErrorCode } from '@/types/api';

export function apiSuccess<T>(data: T, message?: string, status = 200) {
  return NextResponse.json<ApiResponse<T>>(
    {
      ok: true,
      data,
      message,
    },
    { status }
  );
}

export function apiError(
  error: string,
  code: ApiErrorCode = 'bad_request',
  status = 400
) {
  return NextResponse.json<ApiResponse<null>>(
    {
      ok: false,
      error,
      code,
    },
    { status }
  );
}

export function apiUnauthorized(
  message = 'Sesi telah berakhir atau belum terautentikasi.',
  code: ApiErrorCode = 'not_authenticated'
) {
  return apiError(message, code, 401);
}

export function apiForbidden(
  message = 'Anda tidak memiliki hak akses untuk tindakan ini.',
  code: ApiErrorCode = 'forbidden'
) {
  return apiError(message, code, 403);
}

export function apiNotFound(
  message = 'Data yang diminta tidak ditemukan.',
  code: ApiErrorCode = 'invitation_not_found'
) {
  return apiError(message, code, 404);
}
