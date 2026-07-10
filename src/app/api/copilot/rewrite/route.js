export const dynamic = 'force-dynamic';
export const maxDuration = 300;
import { NextResponse } from 'next/server';
import { requireAuth } from '@/utils/authMiddleware';
import { askServerAI } from '@/utils/aiServer';
import rateLimit from '@/utils/rateLimit';
import { verifyToken } from '@/utils/token';

const limiter = rateLimit({ interval: 60000 });

export async function POST(req) {
  try {
    await requireAuth(req);
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: "Unauthorized: Missing token" }, { status: 401 });
    }
    const token = authHeader.substring(7);
    if (!verifyToken(token)) {
      return NextResponse.json({ error: "Unauthorized: Invalid or expired token" }, { status: 401 });
    }

    const { text, tone, length } = await req.json();

    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    try { await limiter.check(NextResponse, 15, ip); } catch { return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 }); }

    let lengthInstruction = '';
    if (length === 'shorter') lengthInstruction = 'Make it significantly shorter and concise.';
    if (length === 'longer') lengthInstruction = 'Expand the text with more details and depth.';

    const prompt = `Rewrite the following text.
Tone: ${tone || 'Professional'}
${lengthInstruction}

Text to rewrite:
${text}

Return ONLY the rewritten text, formatted in markdown.`;

    const rewritten = await askServerAI(prompt, 1024, 0.4);

    return NextResponse.json({ result: rewritten });
  } catch (error) {
    console.error('Error rewriting:', error);
    return NextResponse.json({ error: 'Failed to rewrite text' }, { status: 500 });
  }
}

