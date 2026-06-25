/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — NVIDIA NIM Fallback Provider: meta/llama-3.1-8b-instruct
 * ═══════════════════════════════════════════════════════════════
 * 
 * Secondary/fallback AI provider for text generation.
 * Activated when the primary Gemma-4-31b-it provider fails.
 */

const NVIDIA_NIM_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MODEL = 'meta/llama-3.1-8b-instruct';
const TIMEOUT_MS = 180000; // 180 second timeout

/**
 * Call meta/llama-3.1-8b-instruct via NVIDIA NIM.
 * @param {string} prompt - User prompt
 * @param {object} options - Generation options
 * @returns {Promise<{success: boolean, text?: string, stream?: ReadableStream}>}
 */
export async function callDiffusionGemma(prompt, options = {}) {
  const apiKey = process.env.NVIDIA_FALLBACK_API_KEY || process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    throw new Error('NVIDIA_FALLBACK_API_KEY is not configured');
  }

  const {
    maxTokens = 4096,
    temperature = 1.0,
    topP = 0.95,
    stream = false,
    enableThinking = true,
  } = options;

  const payload = {
    model: MODEL,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: maxTokens,
    temperature,
    top_p: topP,
    stream,
    chat_template_kwargs: { enable_thinking: enableThinking },
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(NVIDIA_NIM_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Accept': stream ? 'text/event-stream' : 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errorText = await res.text().catch(() => 'Unknown error');
      console.warn(`[Llama3.1-8B] API returned ${res.status}: ${errorText.slice(0, 200)}`);
      return { success: false };
    }

    if (stream) {
      return { success: true, stream: res.body };
    }

    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || '';
    
    return { success: !!text, text: text.trim() };
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      console.warn('[Llama3.1-8B] Request timed out after', TIMEOUT_MS, 'ms');
    }
    throw err;
  }
}
