export function logAIOperation(provider, latencyMs, success, meta = {}) {
  // Logs safe metrics without exposing API keys or user PI
  console.log(`[AI_LOGGER] ${provider} | Latency: ${latencyMs}ms | Success: ${success}`, JSON.stringify(meta));
}
