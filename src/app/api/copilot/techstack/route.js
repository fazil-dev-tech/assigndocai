export const dynamic = 'force-dynamic';
export const maxDuration = 300;
import { NextResponse } from 'next/server';
import { askServerAI } from '@/utils/aiServer';
import { requireAuth, AuthError } from '@/utils/authMiddleware';

export async function POST(req) {
  try {
    // Auth check (was missing)
    const { email } = await requireAuth(req);

    const { title, subject, intent, customInstructions } = await req.json();

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const sysPrompt = `You are a Senior Software Architect.
The user is building a software project and needs the perfect modern technology stack.
Title: "${title}"
Domain: "${subject || 'Software Engineering'}"
Architecture Intent: "${intent || 'Standard web application'}"
${customInstructions ? `Custom User Preferences (MUST CONSIDER): "${customInstructions}"\n` : ''}

Select exactly 5 to 7 specific, modern technologies that would be perfect for this project.
Your output MUST be a simple comma-separated list of technology names.
Do not add any explanations. Do not use quotes or bullet points.
Examples of valid outputs:
React, Next.js, PostgreSQL, TailwindCSS, Vercel
Python, TensorFlow, FastAPI, Docker, AWS
Swift, iOS, Firebase, CoreData

Output the comma-separated list now:`;

    let rawText = '';

    try {
      rawText = await askServerAI(sysPrompt, 150, 0.2);
    } catch {
      // Resilient fallback
      console.warn('All AI APIs failed in techstack. Using offline fallbacks.');
      rawText = 'React, Next.js, PostgreSQL, TailwindCSS, Vercel';
    }

    const stackArray = rawText.split(',').map(s => s.trim()).filter(s => s.length > 0);

    return NextResponse.json({ stack: stackArray });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('Tech Stack Generation Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to generate stack' }, { status: 500 });
  }
}

