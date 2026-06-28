/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — Unified NVIDIA NIM Provider
 * ═══════════════════════════════════════════════════════════════
 * 
 * Generic AI provider for text generation.
 * Uses NVIDIA NIM Chat Completions API.
 * Supports dynamic model and API key selection.
 */

const NVIDIA_NIM_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';

/**
 * Call a specific model via NVIDIA NIM.
 * @param {string} prompt - User prompt
 * @param {object} options - Generation options
 * @param {string} model - The model to use (e.g., 'meta/llama-3.1-70b-instruct')
 * @param {string} apiKey - The NVIDIA API key to use
 * @returns {Promise<{success: boolean, text?: string, stream?: ReadableStream}>}
 */
export async function callNvidiaNIM(prompt, options = {}, model, apiKey) {
  if (!apiKey) {
    throw new Error('NVIDIA API Key is missing for this tier.');
  }
  if (!model) {
    throw new Error('Model is missing for this tier.');
  }

  const {
    maxTokens = 8192,
    temperature = 0.7,
    topP = 0.95,
    stream = false,
  } = options;

  const payload = {
    model: model,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: maxTokens,
    temperature,
    top_p: topP,
    stream,
  };

  const controller = new AbortController();
  // 3 minutes for Llama 70b, less for others ideally, but we'll use a unified 180s timeout
  const TIMEOUT_MS = 180000;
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
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(`NVIDIA NIM error [${model}]: ${err.error?.message || res.statusText || res.status}`);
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
    if (error.name === 'AbortError') {
      console.warn(`[${model}] Request timed out after ${TIMEOUT_MS} ms`);
    }
    throw error;
  }
}
