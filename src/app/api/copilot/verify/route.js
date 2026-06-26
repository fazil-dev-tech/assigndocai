import { NextResponse } from 'next/server';
import { generateText } from '@/services/ai/providerRouter';

export async function POST(req) {
  try {
    const { draftHtml, topic, subject } = await req.json();

    if (!draftHtml) {
      return NextResponse.json({ error: 'Missing draft HTML' }, { status: 400 });
    }

    const prompt = `You are an expert AI Technical Monitor and Editor-in-Chief.
Your job is to perform a general technical checkup and verification on the following HTML content generated for a report on the topic "${topic || 'General'}" in the subject "${subject || 'General'}".

CRITICAL INSTRUCTIONS:
1. Verify the accuracy, flow, and quality of the text.
2. If there are any \`<img ... />\` tags in the HTML, ensure they are placed logically within the text. DO NOT alter the \`src\` attribute of any images, and DO NOT remove the images.
3. Fix any glaring hallucinations or awkward phrasing.
4. Ensure the content looks highly professional when rendered in a PDF.
5. Return ONLY the finalized, raw HTML string. Do not include markdown blocks like \`\`\`html. Do not include any explanations.

Draft HTML to Verify:
${draftHtml}`;

    const verifiedHtml = await generateText(prompt, { maxTokens: 4000 });

    // Clean up any potential markdown wrappers that the AI might accidentally include
    const cleanHtml = verifiedHtml.replace(/^```html\n?/, '').replace(/\n?```$/, '').trim();

    return NextResponse.json({ verifiedHtml: cleanHtml });
  } catch (error) {
    console.error('Verification AI Error:', error);
    return NextResponse.json({ error: 'Failed to verify content' }, { status: 500 });
  }
}
