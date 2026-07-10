export const dynamic = 'force-dynamic';
export const maxDuration = 300;
import { NextResponse } from 'next/server';
import { parseJsonSafe } from '@/utils/jsonUtils';
import { requireAuth } from '@/utils/authMiddleware';
import { askServerAI } from '@/utils/aiServer';

export async function POST(req) {
  try {
    await requireAuth(req);
    const { topic } = await req.json();

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    // Ultra Think Enhancement
    const prompt = `You are an elite, million-dollar academic consultant and metadata architect. 
The user has provided a rough topic for a university report/project:
"${topic}"

[ULTRA THINKING PROCESS]
1. Analyze the core concept of the topic.
2. Elevate the concept into a highly professional, academic, and modern context.
3. Determine the most prestigious sounding title.
4. Categorize it into the exact academic Subject, Course, Department, and pick a top-tier Institution (e.g. Stanford University).
5. Invent a plausible Professor/Instructor name.
6. Determine the most appropriate Academic Level (High School, Undergraduate, Graduate, or PhD / Research).
7. Suggest the best Report Tone (Academic, Analytical, Persuasive, or Descriptive).
8. Provide a realistic set of Formatting Guidelines (e.g. APA formatting, strict empirical analysis, min 5 citations).

Return ONLY a raw JSON object with the following keys. Do NOT wrap it in markdown block quotes (\`\`\`json).
- title (a formal, highly professional title)
- subject (the overarching academic subject, e.g., "Advanced Computer Science")
- course (the specific degree program, e.g., "MSc Artificial Intelligence")
- dept (the university department, e.g., "Department of Computational Intelligence")
- inst (Institution name)
- professor (Instructor name)
- level (Academic level)
- tone (Report tone)
- guidelines (Formatting guidelines)

Format:
{
  "title": "...",
  "subject": "...",
  "course": "...",
  "dept": "...",
  "inst": "...",
  "professor": "...",
  "level": "...",
  "tone": "...",
  "guidelines": "..."
}`;

    let responseText = await askServerAI(prompt, 800, 0.4);
    
    // Clean markdown if present
    responseText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();

    let metadata;
    try {
      metadata = parseJsonSafe(responseText);
    } catch (e) {
      console.warn('Failed to parse magic-fill JSON, running regex fallback:', e);
      const extract = (key) => {
        const match = responseText.match(new RegExp(`"${key}"\\s*:\\s*"([^"]+)"`));
        return match ? match[1] : undefined;
      };

      metadata = {
        title: extract('title') || topic,
        subject: extract('subject') || 'Advanced Studies',
        course: extract('course') || 'Graduate Program',
        dept: extract('dept') || 'Academic Department',
        inst: extract('inst') || 'Global University',
        professor: extract('professor') || 'Dr. Expert',
        level: extract('level') || 'Undergraduate',
        tone: extract('tone') || 'Academic',
        guidelines: extract('guidelines') || ''
      };
    }

    return NextResponse.json({ metadata });
  } catch (error) {
    console.error('Error generating magic metadata:', error);
    return NextResponse.json({ error: 'Failed to generate metadata' }, { status: 500 });
  }
}

