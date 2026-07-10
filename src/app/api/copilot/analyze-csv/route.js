export const dynamic = 'force-dynamic';
export const maxDuration = 300;
import { NextResponse } from 'next/server';
import { parseJsonSafe } from '@/utils/jsonUtils';
import { requireAuth } from '@/utils/authMiddleware';
import { askServerAI } from '@/utils/aiServer';

export async function POST(req) {
  try {
    await requireAuth(req);
    const { rawText, batchMode, maxStudents = 100 } = await req.json();

    if (!rawText) {
      return NextResponse.json({ error: 'Raw text is required' }, { status: 400 });
    }

    const prompt = `You are an elite data extraction and cleaning engine.
The user has provided raw, potentially malformed text or CSV data representing a list of students for a batch assignment generation process.
Your job is to read the text, identify the students, clean the data, and return a strict JSON array.

[BATCH MODE]: ${batchMode}
(If mode is 'professional_report', extract Name, Roll, Topic, and Custom Instructions. If 'project_assignment', extract Name, Roll, and Project Idea. If 'question_paper', extract Name and Roll).

[RULES]
1. Ignore missing headers, messy formatting, or strange characters.
2. If a field is missing, leave it as an empty string "".
3. Return ONLY a raw JSON array. Do NOT wrap it in markdown block quotes.
4. Process a maximum of ${maxStudents} students.

[RAW DATA]
${rawText.substring(0, 15000)}

[OUTPUT FORMAT]
[
  { "name": "...", "roll": "...", "topic": "...", "instructions": "...", "projectIdea": "..." }
]`;

    let responseText = await askServerAI(prompt, 3000, 0.2);
    
    responseText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();

    let studentsData;
    try {
      studentsData = parseJsonSafe(responseText);
      if (!Array.isArray(studentsData)) {
        throw new Error("AI did not return an array");
      }
    } catch (e) {
      console.error('Failed to parse AI CSV JSON:', e);
      return NextResponse.json({ error: 'AI failed to parse the data securely.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, students: studentsData });
  } catch (error) {
    console.error('Error in analyze-csv:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

