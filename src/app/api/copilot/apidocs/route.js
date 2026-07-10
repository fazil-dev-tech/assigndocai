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
    const { title, subject, techStack } = await req.json();

    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    try { await limiter.check(NextResponse, 15, ip); } catch { return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 }); }

    const prompt = `You are a Senior Backend Engineer.
Design a highly professional and structured REST API Documentation for a project titled "${title}" in the domain of "${subject}".
Tech Stack: ${techStack?.join(', ') || 'Standard REST API'}.

Provide 5-8 core API endpoints.
For each endpoint, include:
- HTTP Method & Path (e.g. GET /api/v1/users)
- Brief Description
- Request Body (if any, as JSON)
- Response (as JSON)

Format the response strictly in Markdown, using clean tables and code blocks for JSON payloads.`;

    const text = await askServerAI(prompt, 1024, 0.2);

    return NextResponse.json({ apidocs: text });
  } catch (error) {
    console.error('Error generating apidocs:', error);
    return NextResponse.json({ error: 'Failed to generate API docs' }, { status: 500 });
  }
}

