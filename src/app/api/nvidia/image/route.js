
import { NextResponse } from 'next/server';
import { generateImage } from '@/services/ai/imageProvider';
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import rateLimit from '@/utils/rateLimit';

const limiter = rateLimit({ interval: 60000 });

/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — AI Image Generation API
 * ═══════════════════════════════════════════════════════════════
 * 
 * POST /api/nvidia/image
 * 
 * Uses NVIDIA NIM image model with SVG fallback.
 * Auth required. Rate limited to 15 requests/minute.
 */
export async function POST(request) {
  try {
    // Auth check (was missing before — security fix)
    const { email } = await requireAuth(request);

    const { prompt } = await request.json();

    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    try {
      await limiter.check(NextResponse, 15, ip);
    } catch {
      return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
    }

    if (!prompt) {
      return NextResponse.json({ error: 'Missing prompt' }, { status: 400 });
    }

    const result = await generateImage(prompt);

    return NextResponse.json({
      base64: result.base64,
      fallback: result.fallback,
    }, { status: 200 });

  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('[/api/nvidia/image] Error:', error.message);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
