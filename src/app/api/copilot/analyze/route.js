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

    const prompt = `You are Report Intelligence Engine (RIE), an expert Academic Evaluator and Quality Assurance Auditor.
Review the following generated report on "${topic}":

${fullText.substring(0, 30000)}

Please analyze the text and provide:
1. An overall quality score out of 100.
2. A brief paragraph highlighting the strengths of the report.
3. A brief paragraph identifying areas for improvement or potential weaknesses.

Format your response in simple, clean markdown (no code blocks). Use headings for 'Quality Score', 'Strengths', and 'Areas for Improvement'.`;

    const text = await askServerAI(prompt, 1024, 0.2);

    return NextResponse.json({ analysis: text });
  } catch (error) {
    console.error('Error generating analysis:', error);
    return NextResponse.json({ error: 'Failed to generate analysis' }, { status: 500 });
  }
}

