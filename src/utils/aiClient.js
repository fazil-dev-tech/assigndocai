import { fetchSecure } from './fetchSecure';
import { parseJsonSafe } from '@/utils/jsonUtils';

/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — Client-Side AI Helper
 * ═══════════════════════════════════════════════════════════════
 * 
 * All AI calls go through server-side routes.
 * No Puter.js. No client-side API keys.
 * 
 * Provider chain (handled server-side):
 *   1. meta/llama-3.1-70b-instruct (NVIDIA NIM)
 *   2. meta/llama-3.1-8b-instruct (NVIDIA NIM fallback)
 */

/**
 * Send a prompt to the server-side AI and get a response.
 * Supports optional streaming via SSE.
 * 
 * @param {string} prompt - The text prompt
 * @param {Function} [onChunk] - Callback for streaming (receives accumulated text)
 * @returns {Promise<string>} The completed AI response text
 */
export async function askAI(prompt, onChunk, options = {}) {
  try {
    const res = await fetchSecure('/api/nvidia', {
      method: 'POST',
      body: JSON.stringify({ 
        prompt, 
        stream: !!onChunk,
        role: options.role || 'researcher' 
      })
    });

    if (res.ok) {
      if (onChunk) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulatedText = '';
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            if (trimmed === 'data: [DONE]') continue;
            if (trimmed.startsWith('data:')) {
              try {
                // Safely extract JSON whether there is a space after data: or not
                const jsonStr = trimmed.substring(trimmed.indexOf(':') + 1).trim();
                if (!jsonStr || jsonStr === '[DONE]') continue;
                
                const json = parseJsonSafe(jsonStr);
                const content = json.choices?.[0]?.delta?.content || '';
                if (content) {
                  accumulatedText += content;
                  onChunk(accumulatedText);
                }
              } catch (e) {
                // Ignore parsing errors for incomplete chunks
              }
            }
          }
        }

        // Process any remaining text in the buffer after the stream closes
        if (buffer.trim()) {
          const lines = buffer.split('\n');
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed === 'data: [DONE]') continue;
            if (trimmed.startsWith('data:')) {
              try {
                const jsonStr = trimmed.substring(trimmed.indexOf(':') + 1).trim();
                if (!jsonStr || jsonStr === '[DONE]') continue;
                
                const json = parseJsonSafe(jsonStr);
                const content = json.choices?.[0]?.delta?.content || '';
                if (content) {
                  accumulatedText += content;
                  onChunk(accumulatedText);
                }
              } catch (e) {
                // Ignore
              }
            }
          }
        }
        return accumulatedText;
      } else {
        const data = await res.json();
        if (data.text) return data.text;
      }
    }

    // Server returned non-OK — extract error message
    const errData = await res.json().catch(() => ({}));
    console.error('[askAI] Server error:', errData.error || res.status);
    throw new Error(errData.error || 'AI generation failed');
  } catch (err) {
    console.error('[askAI] Request failed:', err.message);
    throw err;
  }
}
