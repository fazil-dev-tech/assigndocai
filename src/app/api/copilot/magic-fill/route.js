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
4. Categorize it into the exact academic Subject, Course, and Department.

Return ONLY a raw JSON object with the following keys. Do NOT wrap it in markdown block quotes (\`\`\`json).
- title (a formal, highly professional title)
- subject (the overarching academic subject, e.g., "Advanced Computer Science")
- course (the specific degree program, e.g., "MSc Artificial Intelligence")
- dept (the university department, e.g., "Department of Computational Intelligence")

Format:
{
  "title": "...",
  "subject": "...",
  "course": "...",
  "dept": "..."
}`;

    let responseText = await askServerAI(prompt, 500, 0.3);
    
    // Clean markdown if present
    responseText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();

    let metadata;
    try {
      metadata = parseJsonSafe(responseText);
    } catch (e) {
      console.warn('Failed to parse magic-fill JSON, running regex fallback:', e);
      const titleMatch = responseText.match(/"title"\s*:\s*"([^"]+)"/);
      const subjectMatch = responseText.match(/"subject"\s*:\s*"([^"]+)"/);
      const courseMatch = responseText.match(/"course"\s*:\s*"([^"]+)"/);
      const deptMatch = responseText.match(/"dept"\s*:\s*"([^"]+)"/);

      metadata = {
        title: titleMatch ? titleMatch[1] : topic,
        subject: subjectMatch ? subjectMatch[1] : 'Advanced Studies',
        course: courseMatch ? courseMatch[1] : 'Graduate Program',
        dept: deptMatch ? deptMatch[1] : 'Academic Department'
      };
    }

    return NextResponse.json({ metadata });
  } catch (error) {
    console.error('Error generating magic metadata:', error);
    return NextResponse.json({ error: 'Failed to generate metadata' }, { status: 500 });
  }
}
