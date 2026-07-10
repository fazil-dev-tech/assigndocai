export const dynamic = 'force-dynamic';
export const maxDuration = 300;
import { NextResponse } from 'next/server';
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import { generateTextStream, generateText } from '@/services/ai/providerRouter';
import { z } from 'zod';
import rateLimit from '@/utils/rateLimit';

const BatchAnswerSchema = z.object({
  mode: z.enum(['question_paper', 'professional_report', 'project_assignment']).default('question_paper'),
  studentName: z.string(),
  studentRoll: z.string().optional(),
  subject: z.string(),
  questionText: z.string().optional(),
  topic: z.string().optional(),
  instructions: z.string().optional(),
  projectIdea: z.string().optional(),
  inst: z.string().optional(),
  professor: z.string().optional(),
  level: z.string().optional(),
  tone: z.string().optional(),
  guidelines: z.string().optional(),
  stream: z.boolean().default(false)
});

const limiter = rateLimit({ interval: 60000, uniqueTokenPerInterval: 500 });

export async function POST(request) {
  try {
    const user = await requireAuth(request);
    
    // Admins need absolute unthrottled access to generate massive batches
    if (user.email !== process.env.ADMIN_EMAIL) {
      await limiter.check(NextResponse, 5, user.id || user.email); // Max 5 batch jobs per minute per standard user
    }

    const body = await request.json();
    const parsed = BatchAnswerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid payload', details: parsed.error }, { status: 400 });
    }

    const { mode, studentName, studentRoll, subject, questionText, topic, instructions, projectIdea, inst, professor, level, tone, guidelines, stream } = parsed.data;

    let prompt = '';

    if (mode === 'question_paper') {
      prompt = `You are a student (${studentName}, USN: ${studentRoll || 'N/A'}) answering this specific question for ${subject}.
Question: ${questionText}

Context Details:
- Academic Level: ${level || 'Undergraduate'}
- Institution: ${inst || 'University'}
- Instructor/Professor: ${professor || 'Course Instructor'}
- Writing Tone: ${tone || 'Academic'}
- Custom Formatting/Guidelines: ${guidelines || instructions || 'None'}

Requirements:
1. VERY IMPORTANT: Write the answer exactly as a student would write it in their assignment notebook. Adjust the vocabulary and depth to perfectly match the ${level || 'Undergraduate'} academic level.
2. Ensure the tone is strictly ${tone || 'Academic'} as requested.
3. Use simple formatting: use <b> for bold, <i> for italics, <br> for new lines, and <p> for short paragraphs (max 4-5 sentences).
4. Be EXTREMELY comprehensive and highly detailed (target ~450 words) to completely fill a full A4 page.
5. CRITICAL: You MUST properly close EVERY HTML tag (e.g. <b>term</b>). DO NOT wrap the entire answer in bold/strong tags.
6. DO NOT use markdown. DO NOT output \`\`\`html. Output ONLY the raw HTML string for the solution itself.`;
    } 
    else if (mode === 'professional_report') {
      prompt = `You are an expert academic writer generating a custom, detailed report.
Topic: ${topic}
Subject: ${subject}
Student: ${studentName} (${studentRoll || 'N/A'})

Context Details:
- Academic Level: ${level || 'Undergraduate'}
- Institution: ${inst || 'University'}
- Instructor/Professor: ${professor || 'Course Instructor'}
- Writing Tone: ${tone || 'Academic'}
- Custom Formatting/Guidelines: ${guidelines || instructions || 'None'}

Requirements:
1. Generate a highly comprehensive ~800-word professional report. Adjust complexity to match a ${level || 'Undergraduate'} level.
2. The tone must be strictly ${tone || 'Academic'}.
3. Include exactly 5 structured chapters: <h2>1. Introduction</h2>, <h2>2. Background & Literature</h2>, <h2>3. Methodology & Implementation</h2>, <h2>4. Analysis & Results</h2>, <h2>5. Conclusion & Future Scope</h2>.
4. Inside each chapter, write highly detailed paragraphs using <p> tags. Use <b> for emphasis.
5. CRITICAL: You MUST properly close EVERY HTML tag.
6. DO NOT use markdown. DO NOT output \`\`\`html. Output ONLY the raw HTML string.`;
    }
    else if (mode === 'project_assignment') {
      prompt = `You are a Senior Systems Architect assigning a custom project architecture documentation.
Project Idea: ${projectIdea}
Subject: ${subject}
Student: ${studentName} (${studentRoll || 'N/A'})

Context Details:
- Academic Level: ${level || 'Undergraduate'}
- Institution: ${inst || 'University'}
- Instructor/Professor: ${professor || 'Course Instructor'}
- Writing Tone: ${tone || 'Academic'}
- Custom Formatting/Guidelines: ${guidelines || instructions || 'None'}

Requirements:
1. Generate a comprehensive ~600-word software/hardware architecture assignment suitable for a ${level || 'Undergraduate'} level.
2. Maintain a ${tone || 'Academic'} tone throughout the documentation.
3. Include 5 distinct structural components: <h2>1. System Overview</h2>, <h2>2. Frontend/UI Architecture</h2>, <h2>3. Backend/API Microservices</h2>, <h2>4. Database & Storage Layer</h2>, <h2>5. Deployment & Security Strategy</h2>.
4. Write highly detailed paragraphs using <p> tags. Use <ul> and <li> for lists of technologies.
5. CRITICAL: You MUST properly close EVERY HTML tag.
6. DO NOT use markdown. DO NOT output \`\`\`html. Output ONLY the raw HTML string.`;
    }

    if (stream) {
      const streamResp = await generateTextStream(prompt, { maxTokens: 4000, temperature: 0.7, enableThinking: true });

      if (streamResp.stream) {
        return new Response(streamResp.stream, {
          headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive'
          }
        });
      }
    }

    // Fallback if streaming failed
    const nonStreamResp = await generateText(prompt, { maxTokens: 4000, enableThinking: true });
    if (!nonStreamResp.success) {
      throw new Error(`AI Provider Error: ${nonStreamResp.error || 'All AI providers failed.'}`);
    }
    const cleanedRaw = String(nonStreamResp.text || '').replace(/```html/gi, '').replace(/```/g, '').trim();

    if (cleanedRaw.length <= 50) {
      throw new Error("Answer generated was too short.");
    }

    return NextResponse.json({ success: true, data: cleanedRaw });

  } catch (error) {
    console.error('Batch Answer API Error:', error);
    if (error instanceof AuthError) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

