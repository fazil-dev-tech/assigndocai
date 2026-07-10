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
    const { subject, questions } = await req.json();

    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    try { await limiter.check(NextResponse, 15, ip); } catch { return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 }); }

    const questionsList = questions.map(q => q.text).join('\n');
    const prompt = `You are Report Intelligence Engine (RIE), an expert mathematician and physicist.
Based on the subject "${subject}" and the following questions:

${questionsList}

Generate a comprehensive "Formula Sheet" or "Cheat Sheet" containing all relevant mathematical formulas, physics equations, chemical reactions, or theoretical principles needed to solve these questions.
Format the formulas beautifully using LaTeX math enclosed in standard markdown. Do not use markdown code blocks to wrap the entire response. Group the formulas logically by topic.`;

    const text = await askServerAI(prompt, 1024, 0.2);

    return NextResponse.json({ formulas: text });
  } catch (error) {
    console.error('Error generating formulas:', error);
    return NextResponse.json({ error: 'Failed to generate formulas' }, { status: 500 });
  }
}

