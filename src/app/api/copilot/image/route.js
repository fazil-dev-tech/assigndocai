export const dynamic = 'force-dynamic';
export const maxDuration = 300;
import { NextResponse } from 'next/server';
import { askServerAI } from '@/utils/aiServer';
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import rateLimit from '@/utils/rateLimit';

const limiter = rateLimit({ interval: 60000 });

export async function POST(req) {
  try {
    // Auth check (was missing)
    const { email } = await requireAuth(req);

    const { prompt } = await req.json();

    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    try { await limiter.check(NextResponse, 15, ip); } catch { return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 }); }

    if (!prompt) {
      return NextResponse.json({ error: 'Missing prompt for image generator' }, { status: 400 });
    }

    // Use AI to generate a professional SVG diagram via text completion
    const systemPrompt = `You are an expert data visualizer and graphic designer. 
Your task is to generate a highly detailed, professional, and visually appealing SVG diagram based on the user's prompt. 
The SVG must have a clean white or transparent background, use modern colors (e.g., academic blues, teals, grays), and include a proper viewBox. 
Do NOT wrap the SVG in markdown code blocks like \`\`\`svg. Output ONLY the raw <svg>...</svg> code, absolutely nothing else.`;

    const fullPrompt = `${systemPrompt}\n\nCreate a diagram for the following concept: ${prompt}`;

    const textResponse = await askServerAI(fullPrompt, 2048, 0.3);

    // Extract SVG from response
    let svgContent = textResponse;
    if (svgContent.includes('<svg')) {
      svgContent = svgContent.substring(svgContent.indexOf('<svg'));
    }
    if (svgContent.lastIndexOf('</svg>') !== -1) {
      svgContent = svgContent.substring(0, svgContent.lastIndexOf('</svg>') + 6);
    }

    const base64Svg = Buffer.from(svgContent).toString('base64');
    const dataUri = `data:image/svg+xml;base64,${base64Svg}`;

    return NextResponse.json({ 
      success: true, 
      base64: dataUri 
    });

  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('Copilot image generation failed:', error);
    return NextResponse.json({ error: 'Image generation failed: ' + error.message }, { status: 500 });
  }
}

