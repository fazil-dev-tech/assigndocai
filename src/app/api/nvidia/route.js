
import { NextResponse } from 'next/server';
import { generateText, generateTextStream } from '@/services/ai/providerRouter';
import { requireAuth, AuthError } from '@/utils/authMiddleware';

/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — Main AI Text Generation API
 * ═══════════════════════════════════════════════════════════════
 * 
 * POST /api/nvidia
 * 
 * Provider chain (handled by providerRouter):
 *   1. meta/llama-3.1-70b-instruct (NVIDIA NIM)
 *   2. meta/llama-3.1-8b-instruct (NVIDIA NIM fallback)
 */
export async function POST(request) {
  try {
    const { prompt, stream = false, maxTokens, temperature, role } = await request.json();

    let email = null;
    const isGuideBot = prompt && prompt.includes('You are AssignAI GuideBot');
    
    const auth = await requireAuth(request);
    email = auth.email;

    if (!prompt) {
      return NextResponse.json({ error: 'Missing prompt' }, { status: 400 });
    }

    const options = {
      maxTokens: isGuideBot ? 1024 : (maxTokens || 16384),
      temperature: temperature || 0.7,
      topP: 0.95,
      enableThinking: !isGuideBot, // Guidebot is meant for quick chat, no need to waste tokens on thinking mode
      role: role || 'researcher', // Pass the role down to the ProviderRouter
    };

    // Streaming response
    if (stream) {
      const result = await generateTextStream(prompt, options);

      if (result.stream) {
        return new Response(result.stream, {
          headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'X-AI-Provider': result.provider,
            'X-AI-Model': result.model,
          },
        });
      }

      return NextResponse.json(
        { error: result.error || 'Streaming unavailable' },
        { status: 502 }
      );
    }

    // Non-streaming response
    const result = await generateText(prompt, options);

    if (result.success) {
      return NextResponse.json({
        text: result.text,
        source: result.provider,
        model: result.model,
        fallbackUsed: result.fallbackUsed,
        latencyMs: result.latencyMs,
      }, { status: 200 });
    }

    return NextResponse.json(
      { error: result.error || 'All AI providers failed' },
      { status: 502 }
    );

  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('[/api/nvidia] Error:', error.message);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
