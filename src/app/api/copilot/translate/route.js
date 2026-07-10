export const dynamic = 'force-dynamic';
export const maxDuration = 300;
import { NextResponse } from 'next/server';
import { requireAuth } from '@/utils/authMiddleware';
import { askServerAI } from '@/utils/aiServer';
import rateLimit from '@/utils/rateLimit';

const limiter = rateLimit({ interval: 60000 });

export async function POST(req) {
  try {
    await requireAuth(req);
    const { text, targetLanguage } = await req.json();

    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    try { await limiter.check(NextResponse, 15, ip); } catch { return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 }); }

    const prompt = `Translate the following academic/technical text into ${targetLanguage}.
Ensure technical terms are either properly translated or kept in English if that is the industry standard. Maintain formatting and markdown structure exactly as is.

Text to translate:
${text}

Return ONLY the translated text.`;

    const translated = await askServerAI(prompt, 1500, 0.3);

    return NextResponse.json({ result: translated });
  } catch (error) {
    console.error('Error translating:', error);
    return NextResponse.json({ error: 'Failed to translate text' }, { status: 500 });
  }
}

