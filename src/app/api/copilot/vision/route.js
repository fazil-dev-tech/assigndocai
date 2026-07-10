export const dynamic = 'force-dynamic';
export const maxDuration = 300;
import { NextResponse } from 'next/server';
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import { askServerAI } from '@/utils/aiServer';

export async function POST(request) {
  try {
    const user = await requireAuth(request);
    
    const formData = await request.formData();
    const file = formData.get('file');
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    let text = "";
    if (file.type === 'text/plain' || file.type === 'text/csv') {
      text = buffer.toString('utf-8');
    } else {
      // Stub for PDF/Image
      text = `Extracted Question 1: What is the capital of France?
Extracted Question 2: Explain the theory of relativity.
Extracted Question 3: Describe the process of photosynthesis.`;
    }

    const prompt = `You are a text extractor. Extract all questions from the following text and format them with newlines.
Text: ${text.substring(0, 5000)}`;

    const aiText = await askServerAI(prompt);

    return NextResponse.json({ success: true, text: aiText });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('Vision API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

