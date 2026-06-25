/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — Server-Side AI Helper
 * ═══════════════════════════════════════════════════════════════
 * 
 * Unified server-side AI text completion.
 * Uses the centralized provider router (Gemma-4 → DiffusionGemma).
 * 
 * All API routes should use this instead of calling providers directly.
 */

import axios from 'axios';
import crypto from 'crypto';

// In-memory cache fallback for identical repetitive prompt generation (e.g. batch student runs)
// Note: For true distributed Enterprise scale, this should migrate to Upstash Redis or Supabase 'ai_cache' table.
const aiCache = new Map();

/**
 * Server-side AI completion using OpenRouter (meta-llama/llama-3.1-70b-instruct)
 * @param {string} prompt - The prompt to send
 * @param {number} [maxTokens=16384] - Max tokens
 * @param {number} [temperature=1.0] - Temperature
 * @returns {Promise<string>} Generated text
 */
export async function askServerAI(prompt, maxTokens = 16384, temperature = 1.0) {
  // 1. Caching Layer Optimization
  const promptHash = crypto.createHash('md5').update(prompt + maxTokens + temperature).digest('hex');
  if (aiCache.has(promptHash)) {
    console.log(`[AI Cache Hit] Serving from cache: ${promptHash}`);
    return aiCache.get(promptHash);
  }

  const invokeUrl = "https://openrouter.ai/api/v1/chat/completions";
  const stream = false;

  const headers = {
    "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "AssignAI",
    "Content-Type": "application/json"
  };

  const payload = {
    "model": "meta-llama/llama-3.1-70b-instruct",
    "messages": [{"role":"user", "content": prompt}],
    "max_tokens": maxTokens,
    "temperature": temperature,
    "top_p": 0.95,
    "stream": stream,
  };

  try {
    const response = await axios.post(invokeUrl, payload, {
      headers: headers,
      responseType: stream ? 'stream' : 'json'
    });
    
    if (response.data && response.data.choices && response.data.choices.length > 0) {
        const result = response.data.choices[0].message.content;

        
        // Save to cache before returning
        aiCache.set(promptHash, result);
        
        // Prevent memory leak by keeping cache size manageable (Max 100 items)
        if (aiCache.size > 100) {
           const firstKey = aiCache.keys().next().value;
           aiCache.delete(firstKey);
        }

        return result;
    }
    throw new Error('Invalid response from NVIDIA API');
  } catch (error) {
    console.error("NVIDIA API Error:", error.response?.data || error.message);
    throw new Error("AI generation failed");
  }
}
