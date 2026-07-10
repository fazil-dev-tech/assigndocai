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
    const { topic, subject, sections } = await req.json();

    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    try { await limiter.check(NextResponse, 15, ip); } catch { return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 }); }

    const prompt = `You are Report Intelligence Engine (RIE), an expert academic researcher.
Based on the report topic: "${topic}" and subject "${subject}" and sections: ${JSON.stringify(sections)}.
Generate a professional Academic Bibliography / References list in APA format.
Include 5-10 realistic, highly credible academic references (books, journals, papers) that would be relevant to this topic.
Format as a clean markdown list. Do not use markdown code blocks.`;

    const text = await askServerAI(prompt, 750, 0.3);

    return NextResponse.json({ citations: text });
  } catch (error) {
    console.error('Error generating citations:', error);
    return NextResponse.json({ error: 'Failed to generate citations' }, { status: 500 });
  }
}

