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

import crypto from 'crypto';
import { generateText } from '@/services/ai/providerRouter';

// In-memory cache fallback for identical repetitive prompt generation (e.g. batch student runs)
// Note: For true distributed Enterprise scale, this should migrate to Upstash Redis or Supabase 'ai_cache' table.
const aiCache = new Map();

/**
 * Server-side AI completion using the centralized Provider Router
 * @param {string} prompt - The prompt to send
 * @param {number} [maxTokens=16384] - Max tokens
 * @param {number} [temperature=1.0] - Temperature
 * @returns {Promise<string>} Generated text
 */
export async function askServerAI(prompt, maxTokens = 16384, temperature = 1.0) {
  // 1. Caching Layer Optimization
  const promptHash = crypto.createHash('md5').update(prompt + maxTokens + temperature).digest('hex');
  if (aiCache.has(promptHash)) {
    if (process.env.NODE_ENV === 'development') console.log(`[AI Cache Hit] Serving from cache: ${promptHash}`);
    return aiCache.get(promptHash);
  }

  try {
    const result = await generateText(prompt, { maxTokens, temperature });
    
    if (result.success && result.text) {
        // Save to cache before returning
        aiCache.set(promptHash, result.text);
        
        // Prevent memory leak by keeping cache size manageable (Max 100 items)
        if (aiCache.size > 100) {
           const firstKey = aiCache.keys().next().value;
           aiCache.delete(firstKey);
        }

        return result.text;
    }
    throw new Error('Invalid response from AI Router');
  } catch (error) {
    console.error("AI Router Error:", error.message);
    throw new Error("AI generation failed");
  }
}
