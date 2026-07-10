export const dynamic = 'force-dynamic';
export const maxDuration = 300;
import { NextResponse } from 'next/server';
import { askServerAI } from '@/utils/aiServer';
import { requireAuth, AuthError } from '@/utils/authMiddleware';

export async function POST(req) {
  try {
    // Auth check (was missing)
    const { email } = await requireAuth(req);

    const { title, subject } = await req.json();

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const sysPrompt = `You are an expert academic and professional advisor.
The user is writing a report/assignment.
Title: "${title}"
Subject: "${subject || 'General'}"

Generate exactly 3 diverse, highly specific "Context Personas" that the user could use to prompt an AI for this report.
A Context Persona defines the writer's tone, expertise level, and audience.
Each persona should be 1-2 sentences. 
Example format: "I am a senior PhD researcher in quantum physics writing a highly technical paper for peer review."

Output the 3 personas separated by a "|||" delimiter. Do not number them. Do not include quotes.`;

    let rawText = '';

    try {
      rawText = await askServerAI(sysPrompt, 250, 0.7);
    } catch {
      // Resilient fallback
      console.warn('All AI APIs failed in persona. Using offline fallbacks.');
      rawText = `I am a student writing a report on "${title}" for "${subject || 'General'}" coursework. ||| I am a senior academic researcher conducting a formal analysis of "${title}". ||| I am a technical consultant preparing a professional brief on "${title}".`;
    }

    const personas = rawText.split('|||').map(s => s.trim()).filter(s => s.length > 0);

    return NextResponse.json({ personas });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('Persona Generation Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to generate personas' }, { status: 500 });
  }
}

