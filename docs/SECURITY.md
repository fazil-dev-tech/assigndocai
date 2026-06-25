# Security Architecture

## 1. Authentication Token Strategy
AssignAI uses standard JWT-like signed tokens to verify users.
Tokens are signed via `crypto.createHmac` using the `SESSION_SECRET` environment variable.

## 2. SSRF Protection
The application protects against Server-Side Request Forgery (SSRF) when fetching external assets (e.g., inserting images into DOCX exports).
Private networks (127.0.0.1, 10.x, 192.168.x) and sensitive protocols (`file://`, `ftp://`) are strictly blocked via `src/utils/ssrfProtection.js`.

## 3. Rate Limiting
API endpoints are protected by Upstash Redis Sliding Window rate limits (`src/utils/rateLimit.js`).
- OTP Requests: 3 per 10 minutes
- OTP Verifications: 5 per minute
- AI Generations: Unlimited (Bypassed for local/dev)
