import { NextResponse } from 'next/server';
import { parseJsonSafe } from '@/utils/jsonUtils';
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import { askServerAI } from '@/utils/aiServer';
import { z } from 'zod';
import rateLimit from '@/utils/rateLimit';

const limiter = rateLimit({
  interval: 60 * 1000,
  uniqueTokenPerInterval: 500,
});

const schema = z.object({
  rawText: z.string().min(10, "Text is too short for parsing")
});

export async function POST(request) {
  try {
    const user = await requireAuth(request);
    
    try {
      const ip = request.headers.get('x-forwarded-for') || 'anonymous';
      await limiter.check(NextResponse, 20, ip);
    } catch {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const rawBody = await request.json();
    const parsed = schema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload", details: parsed.error.issues }, { status: 400 });
    }

    const prompt = `You are an advanced NLP Document Parser. I will provide raw text extracted from a college question paper. 
Your task is to accurately extract ALL questions.
CRITICAL RULES:
1. Extract EVERY single question. Do not limit the count.
2. IGNORE headers, footers, college names, university names, course codes, maximum marks, duration, and instructions.
3. JOIN multi-line questions. If a single question spans multiple lines in the raw text, merge it into a single continuous string. DO NOT split one question into multiple items.
4. Fix grammar and OCR typos in the questions.
Return ONLY a valid JSON array of objects. Do not wrap it in markdown. Do not add any text before or after.
Format: [{"unit": "Unit Name", "num": 1, "text": "Question text..."}]

Raw Text:
${parsed.data.rawText.substring(0, 8000)}`;

    const jsonText = await askServerAI(prompt);
    
    let parsedJson = [];
    try {
      const cleanJson = jsonText.replace(/```json/gi, '').replace(/```/g, '').trim();
      parsedJson = parseJsonSafe(cleanJson);
    } catch (e) {
       console.error("AI Parse error on extraction:", e);
       // Fallback
       const lines = parsed.data.rawText.split('\n').filter(l => l.trim().length > 15);
       parsedJson = lines.map((l, i) => ({ unit: 'Unit 1', num: i + 1, text: l.trim() }));
    }

    const formatted = parsedJson.map((q) => ({
      ...q,
      included: true
    }));

    return NextResponse.json({ success: true, data: formatted });

  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Extraction Outline Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
