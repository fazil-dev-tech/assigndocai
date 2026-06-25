import { fetchSecure } from './fetchSecure';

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
export async function askAI(prompt, onChunk) {
  try {
    const res = await fetchSecure('/api/nvidia', {
      method: 'POST',
      body: JSON.stringify({ prompt, stream: !!onChunk })
    });

    if (res.ok) {
      if (onChunk) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulatedText = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunkStr = decoder.decode(value);
          const lines = chunkStr.split('\n');
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            if (trimmed === 'data: [DONE]') continue;
            if (trimmed.startsWith('data: ')) {
              try {
                const json = JSON.parse(trimmed.slice(6));
                const content = json.choices?.[0]?.delta?.content || '';
                accumulatedText += content;
                onChunk(accumulatedText);
              } catch {
                // Ignore incomplete JSON chunks during streaming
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
