// src/app/api/media/[...path]/route.ts
import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';

const EXT_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await params;
  if (!segments || segments.length !== 2) {
    return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 });
  }

  const [rawUserDir, rawFilename] = segments;
  if (
    !/^[a-zA-Z0-9_-]{1,80}$/.test(rawUserDir) ||
    !/^[a-zA-Z0-9._-]{1,120}$/.test(rawFilename) ||
    rawFilename.includes('..')
  ) {
    return NextResponse.json({ ok: false, error: 'invalid_path' }, { status: 400 });
  }

  const ext = path.extname(rawFilename).toLowerCase();
  const mimeType = EXT_TO_MIME[ext];
  if (!mimeType) {
    return NextResponse.json({ ok: false, error: 'unsupported_media' }, { status: 400 });
  }

  const baseDir = path.resolve(process.cwd(), 'public', 'uploads');
  const resolved = path.resolve(baseDir, rawUserDir, rawFilename);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return NextResponse.json({ ok: false, error: 'forbidden' }, { status: 403 });
  }

  if (!fs.existsSync(resolved)) {
    return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 });
  }

  try {
    const fileBuffer = fs.readFileSync(resolved);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Length': String(fileBuffer.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'read_failed' }, { status: 500 });
  }
}
