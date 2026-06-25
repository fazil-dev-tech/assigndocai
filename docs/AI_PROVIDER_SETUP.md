# AI Provider Setup

AssignAI relies primarily on **NVIDIA NIMs** for heavy lifting but maintains a fallback router.

## Environment Variables
- `NVIDIA_API_KEY`: Required for `google/gemma-4-31b-it`.
- `OPENROUTER_API_KEY`: Fallback models.
- `GEMINI_API_KEY`: Secondary fallback.

## Routing Logic
Located in `src/services/ai/providerRouter.js`.
1. Attempts primary provider.
2. If status code is 429 (Rate Limit) or 500 (Internal Error), catches error and falls back to secondary provider.
3. Streams response via `text/event-stream` to the client.
