/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — Centralized AI Provider Router
 * ═══════════════════════════════════════════════════════════════
 * 
 * Priority chain:
 *   1. meta/llama-3.1-70b-instruct  (NVIDIA NIM — Primary)
 *   2. meta/llama-3.1-8b-instruct (NVIDIA NIM — Fallback)
 * 
 * All AI text generation routes MUST call this router.
 * Never call NVIDIA/OpenRouter/Gemini directly from route handlers.
 */

import { callLlama70B } from './nvidiaGemmaProvider.js'; // Note: Kept filename for stability
import { callLlama8B } from './nvidiaFallbackProvider.js';

/**
 * Generate text using the provider priority chain.
 * @param {string} prompt - The user prompt
 * @param {object} [options] - Generation options
 * @param {number} [options.maxTokens=16384] - Max tokens to generate
 * @param {number} [options.temperature=0.7] - Sampling temperature
 * @param {number} [options.topP=0.95] - Top-p sampling
 * @param {boolean} [options.stream=false] - Enable streaming
 * @param {boolean} [options.enableThinking=false] - Enable thinking mode
 * @returns {Promise<{success: boolean, text: string, provider: string, model: string, fallbackUsed: boolean, latencyMs: number}>}
 */
export async function generateText(prompt, options = {}) {
  const {
    maxTokens = 16384,
    temperature = 0.7,
    topP = 0.95,
    stream = false,
    enableThinking = false,
  } = options;

  const genOptions = { maxTokens, temperature, topP, stream, enableThinking };
  const startTime = Date.now();

  // 1. Primary: meta/llama-3.1-70b-instruct
  try {
    const result = await callLlama70B(prompt, genOptions);
    if (result.success && result.text) {
      return {
        success: true,
        text: result.text,
        provider: 'nvidia-nim',
        model: 'meta/llama-3.1-70b-instruct',
        fallbackUsed: false,
        latencyMs: Date.now() - startTime,
      };
    }
    console.warn('[ProviderRouter] Llama-3.1-70B returned empty, trying fallback...');
  } catch (err) {
    console.warn('[ProviderRouter] Llama-3.1-70B failed:', err.message);
  }

  // 2. Fallback: meta/llama-3.1-8b-instruct
  try {
    const result = await callLlama8B(prompt, { ...genOptions, maxTokens: Math.min(maxTokens, 4096) });
    if (result.success && result.text) {
      return {
        success: true,
        text: result.text,
        provider: 'nvidia-nim',
        model: 'meta/llama-3.1-8b-instruct',
        fallbackUsed: true,
        latencyMs: Date.now() - startTime,
      };
    }
    console.warn('[ProviderRouter] Llama-3.1-8B returned empty.');
  } catch (err) {
    console.warn('[ProviderRouter] Llama-3.1-8B failed:', err.message);
  }

  // 3. All providers failed
  return {
    success: false,
    text: '',
    provider: 'none',
    model: 'none',
    fallbackUsed: true,
    latencyMs: Date.now() - startTime,
    error: 'All AI providers failed. Please try again later.',
  };
}

/**
 * Generate text with streaming response (returns a ReadableStream).
 * @param {string} prompt - The user prompt
 * @param {object} [options] - Generation options
 * @returns {Promise<{stream: ReadableStream|null, provider: string, model: string, error?: string}>}
 */
export async function generateTextStream(prompt, options = {}) {
  const {
    maxTokens = 16384,
    temperature = 0.7,
    topP = 0.95,
    enableThinking = false,
  } = options;

  const genOptions = { maxTokens, temperature, topP, stream: true, enableThinking };

  // 1. Primary: meta/llama-3.1-70b-instruct
  try {
    const result = await callLlama70B(prompt, genOptions);
    if (result.success && result.stream) {
      return {
        stream: result.stream,
        provider: 'nvidia-nim',
        model: 'meta/llama-3.1-70b-instruct',
      };
    }
  } catch (err) {
    console.warn('[ProviderRouter] Llama-3.1-70B stream failed:', err.message);
  }

  // 2. Fallback: meta/llama-3.1-8b-instruct
  try {
    const fallbackOptions = { ...genOptions, maxTokens: Math.min(maxTokens, 4096) };
    const result = await callLlama8B(prompt, fallbackOptions);
    if (result.success && result.stream) {
      return {
        stream: result.stream,
        provider: 'nvidia-nim',
        model: 'meta/llama-3.1-8b-instruct',
      };
    }
  } catch (err) {
    console.warn('[ProviderRouter] Llama-3.1-8B stream failed:', err.message);
  }

  return {
    stream: null,
    provider: 'none',
    model: 'none',
    error: 'All AI streaming providers failed.',
  };
}
