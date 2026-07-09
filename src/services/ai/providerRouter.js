/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — Centralized AI Provider Router
 * ═══════════════════════════════════════════════════════════════
 * 
 * 3-Tier Fallback Cascade:
 *   1. meta/llama-3.1-70b-instruct  (NVIDIA NIM — Primary API Key)
 *   2. meta/llama-3.1-8b-instruct   (NVIDIA NIM — Fallback API Key)
 *   3. google/gemma-4-31b-it        (NVIDIA NIM — Primary API Key)
 * 
 * All AI text generation routes MUST call this router.
 */

import { callNvidiaNIM } from './nvidiaProvider.js';
import { createServerSupabaseClient } from '@/utils/supabaseServer';

let cachedConfig = null;
let lastFetchTime = 0;

async function getSystemConfig() {
  const supabase = createServerSupabaseClient();
  if (cachedConfig && Date.now() - lastFetchTime < 60000) return cachedConfig;
  try {
    const { data } = await supabase.from('system_config').select('value').eq('key', 'ai_hyperparameters').single();
    if (data?.value) {
      cachedConfig = data.value;
      lastFetchTime = Date.now();
      return cachedConfig;
    }
  } catch (e) {
    console.warn('[ProviderRouter] Failed to fetch config, using defaults');
  }
  return { global_temperature: 0.5, smart_routing: true, primary_text_engine: 'meta/llama-3.1-70b-instruct' };
}

/**
 * Generate text using the provider priority chain.
 * @param {string} prompt - The user prompt
 * @param {object} [options] - Generation options
 * @returns {Promise<{success: boolean, text: string, provider: string, model: string, fallbackUsed: boolean, latencyMs: number}>}
 */
export async function generateText(prompt, options = {}) {
  const { maxTokens = 8192, temperature = 0.5, topP = 0.95, stream = false, role = 'researcher' } = options;
  const config = await getSystemConfig();
  const effectiveTemp = config.global_temperature !== undefined ? config.global_temperature : temperature;
  const useSmartRouting = config.smart_routing !== undefined ? config.smart_routing : true;
  
  const startTime = Date.now();
  const apiKey1 = process.env.NVIDIA_API_KEY;
  const apiKey2 = process.env.NVIDIA_FALLBACK_API_KEY;
  
  if (!apiKey1 && !apiKey2) {
    return {
      success: false,
      text: '',
      provider: 'none',
      model: 'none',
      fallbackUsed: true,
      latencyMs: Date.now() - startTime,
      error: 'CRITICAL ERROR: No NVIDIA API keys found in environment variables.',
    };
  }

  let tiers = [];
  if (role === 'typesetter') {
    // Typesetter exclusively uses the Fallback Key and 8B model for max speed and parallel safety
    tiers = [
      { model: 'meta/llama-3.1-8b-instruct', apiKey: apiKey2, label: 'Llama-8B (Typesetter)', maxTokens: Math.min(maxTokens, 4096) }
    ];
  } else if (options.enableThinking) {
    // Ultra Think uses DeepSeek R1 on NIM
    tiers = [
      { model: 'deepseek-ai/deepseek-r1', apiKey: apiKey1, label: 'DeepSeek-R1 (Ultra Think)', maxTokens: maxTokens },
      { model: 'meta/llama-3.1-70b-instruct', apiKey: apiKey1, label: 'Llama-70B', maxTokens: maxTokens },
      { model: 'meta/llama-3.1-8b-instruct', apiKey: apiKey2, label: 'Llama-8B', maxTokens: Math.min(maxTokens, 4096) }
    ];
  } else {
    // Researcher uses Primary Key and 70B model with full cascade
    tiers = [
      { model: 'meta/llama-3.1-70b-instruct', apiKey: apiKey1, label: 'Llama-70B', maxTokens: maxTokens },
      { model: 'meta/llama-3.1-8b-instruct', apiKey: apiKey2, label: 'Llama-8B', maxTokens: Math.min(maxTokens, 4096) },
      { model: 'google/gemma-4-31b-it', apiKey: apiKey1, label: 'Gemma-31B', maxTokens: Math.min(maxTokens, 8192) }
    ];
  }

  for (let i = 0; i < tiers.length; i++) {
    const tier = tiers[i];
    if (!useSmartRouting && i > 0) break; // If smart routing is disabled, only try tier 1

    try {
      const genOptions = { maxTokens: tier.maxTokens, temperature: effectiveTemp, topP, stream: false };
      const result = await callNvidiaNIM(prompt, genOptions, tier.model, tier.apiKey);
      
      if (result.success && result.text) {
        return {
          success: true,
          text: result.text,
          provider: 'nvidia-nim',
          model: tier.model,
          fallbackUsed: i > 0,
          latencyMs: Date.now() - startTime,
        };
      }
    } catch (err) {
      console.warn(`[ProviderRouter] Tier ${i + 1} (${tier.label}) failed:`, err.message);
    }
  }

  // All providers failed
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
  const { maxTokens = 8192, temperature = 0.5, topP = 0.95 } = options;
  let lastError = 'Unknown error';

  const apiKey1 = process.env.NVIDIA_API_KEY;
  const apiKey2 = process.env.NVIDIA_FALLBACK_API_KEY;
  
  if (!apiKey1 && !apiKey2) {
    return {
      stream: null,
      provider: 'none',
      model: 'none',
      error: 'CRITICAL ERROR: No NVIDIA API keys found in environment variables.',
    };
  }

  let tiers = [];
  if (options.enableThinking) {
    tiers = [
      { model: 'deepseek-ai/deepseek-r1', apiKey: apiKey1, label: 'DeepSeek-R1 (Ultra Think)', maxTokens: maxTokens },
      { model: 'meta/llama-3.1-70b-instruct', apiKey: apiKey1, label: 'Llama-70B', maxTokens: maxTokens },
      { model: 'meta/llama-3.1-8b-instruct', apiKey: apiKey2, label: 'Llama-8B', maxTokens: Math.min(maxTokens, 4096) }
    ];
  } else {
    tiers = [
      { model: 'meta/llama-3.1-70b-instruct', apiKey: apiKey1, label: 'Llama-70B', maxTokens: maxTokens },
      { model: 'meta/llama-3.1-8b-instruct', apiKey: apiKey2, label: 'Llama-8B', maxTokens: Math.min(maxTokens, 4096) },
      { model: 'google/gemma-4-31b-it', apiKey: apiKey1, label: 'Gemma-31B', maxTokens: Math.min(maxTokens, 8192) }
    ];
  }

  for (let i = 0; i < tiers.length; i++) {
    const tier = tiers[i];
    try {
      const genOptions = { maxTokens: tier.maxTokens, temperature, topP, stream: true };
      const result = await callNvidiaNIM(prompt, genOptions, tier.model, tier.apiKey);
      
      if (result.success && result.stream) {
        return {
          stream: result.stream,
          provider: 'nvidia-nim',
          model: tier.model,
        };
      }
    } catch (err) {
      lastError = err.message;
      console.warn(`[ProviderRouter] Tier ${i + 1} (${tier.label}) stream failed:`, err.message);
    }
  }

  return {
    stream: null,
    provider: 'none',
    model: 'none',
    error: `All AI streaming providers failed. Reason: ${lastError}`,
  };
}

