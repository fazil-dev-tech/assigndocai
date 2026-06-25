/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — OpenRouter Provider: meta-llama/llama-3.1-8b-instruct
 * ═══════════════════════════════════════════════════════════════
 * 
 * Replaces NVIDIA NIM due to consistent 401 Unauthorized errors.
 */

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'meta-llama/llama-3.1-8b-instruct';
const TIMEOUT_MS = 60000; // 60 second timeout for fallback

export async function callLlama8B(prompt, options = {}) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured');
  }

  const {
    maxTokens = 4096,
    temperature = 0.7,
    topP = 0.95,
    stream = false,
  } = options;

  const payload = {
    model: MODEL,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: maxTokens,
    temperature,
    top_p: topP,
    stream,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://assigndocai.qzz.io',
        'X-Title': 'AssignAI'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(`OpenRouter fallback error: ${err.error?.message || res.statusText}`);
    }

    if (stream) {
      return { success: true, stream: res.body };
    }

    const data = await res.json();
    return {
      success: true,
      text: data.choices?.[0]?.message?.content || '',
    };
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}
