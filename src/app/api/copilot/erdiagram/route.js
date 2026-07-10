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

    const prompt = `You are a Senior Database Architect.
Design a highly professional and robust Entity-Relationship (ER) diagram for a project titled "${title}" in the domain of "${subject}".
The project uses the following tech stack: ${techStack?.join(', ') || 'Standard SQL/NoSQL Database'}.

Output the design strictly using MermaidJS syntax (erDiagram).
Do not include any other markdown or explanation.
Example format:
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE-ITEM : contains
    CUSTOMER }|..|{ DELIVERY-ADDRESS : uses`;

    let text = await askServerAI(prompt, 750, 0.2);
    
    // Strip markdown wrappers if any
    text = text.replace(/```mermaid/gi, '').replace(/```/g, '').trim();

    return NextResponse.json({ mermaid: text });
  } catch (error) {
    console.error('Error generating erdiagram:', error);
    return NextResponse.json({ error: 'Failed to generate ER diagram' }, { status: 500 });
  }
}

