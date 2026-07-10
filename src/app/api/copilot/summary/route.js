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

    const { topic, fullText } = await req.json();

    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    try { await limiter.check(NextResponse, 15, ip); } catch { return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 }); }

    const prompt = `You are Report Intelligence Engine (RIE), an expert executive summarizer.
Generate a concise, professional Executive Summary / Abstract (approx 150-250 words) for the following report on "${topic}":

${fullText.substring(0, 50000)}

Return ONLY the summary text, formatted professionally in markdown.`;

    const text = await askServerAI(prompt, 500, 0.2);

    return NextResponse.json({ summary: text });
  } catch (error) {
    console.error('Error generating summary:', error);
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 });
  }
}

