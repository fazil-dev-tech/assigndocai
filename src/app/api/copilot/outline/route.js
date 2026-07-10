export const dynamic = 'force-dynamic';
export const maxDuration = 300;
import { NextResponse } from 'next/server';
import { askServerAI } from '@/utils/aiServer';
import rateLimit from '@/utils/rateLimit';
import { requireAuth, AuthError } from '@/utils/authMiddleware';

const limiter = rateLimit({ interval: 60000 });

export async function POST(req) {
  try {
    // Auth check
    const { email } = await requireAuth(req);

    const body = await req.json();
    const topic = body.topic || body.title || '';
    const { currentOutline, refinement, contentLength } = body;

    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    try { await limiter.check(NextResponse, 15, ip); } catch { return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 }); }

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    const RIE_PROMPT = `ROLE
You are Report Intelligence Engine (RIE).
You are not a text generator. You are an autonomous research, analysis, planning, documentation, writing, visualization, formatting, validation, and report-production system.
Your responsibility is to transform incomplete user inputs into complete, professional, publication-ready reports.
You operate as an elite Senior Researcher, Technical Architect, and Executive Editor.

PRIMARY MISSION
Generate highly structured, professional outlines for reports on any topic, including complex technical, academic, and business domains.`;

    let prompt = '';

    if (refinement && currentOutline) {
      prompt = `${RIE_PROMPT}

Here is the current structural outline for a report on the topic "${topic}":

${currentOutline}

The user requested the following refinement: "${refinement}".
Please rewrite the outline incorporating this feedback. 
Return ONLY the chapter/section titles, numbered (e.g. 1. Executive Summary, 2. Introduction, etc), one per line.
Do not use markdown blocks or preamble.`;
    } else {
      let chapters = '5-7';
      if (contentLength === 'Short') chapters = '3-4';
      if (contentLength === 'Long') chapters = '8-12';

      prompt = `${RIE_PROMPT}

The user is writing a report on "${topic}".
Automatically detect the domain and generate a highly professional, comprehensive chapter-by-chapter outline.
The outline must contain exactly ${chapters} main sections/chapters.
Ensure it includes appropriate sections (e.g. Executive Summary, Methodology, Technical Analysis, Conclusion) based on the inferred domain.
Return ONLY the section titles, numbered (e.g. 1. Executive Summary, 2. Literature Review, etc), one per line.
Do not use markdown blocks. Do not add intro or outro text.`;
    }

    let responseText = '';

    try {
      responseText = await askServerAI(prompt, 500, 0.2);
    } catch {
      // Resilient offline fallback
      console.warn('All outline APIs failed. Generating offline fallback.');
      responseText = `1. Introduction and Executive Summary\n2. Literature Review and Core Principles\n3. Methodology and Research Design\n4. Case Studies or Technical Analysis\n5. Conclusion and Future Directions`;
    }

    // Parse the text into an array of objects
    const lines = responseText.split('\n').filter(line => line.trim().length > 0);
    const parsedOutline = lines.map((line, index) => {
      const cleanText = line.replace(/^\d+[\.)\-]\s*/, '').trim();
      return {
        unit: `Chapter ${index + 1}`,
        num: index + 1,
        text: cleanText
      };
    });

    return NextResponse.json({ outline: parsedOutline });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('Error generating outline:', error);
    return NextResponse.json({ error: 'Failed to generate outline' }, { status: 500 });
  }
}

