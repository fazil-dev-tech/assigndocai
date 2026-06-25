# Deployment Guide

AssignAI is optimized for Vercel or Render.

## Vercel Deployment Steps
1. Connect GitHub repository to Vercel.
2. Set Framework Preset to Next.js.
3. Add the following environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NVIDIA_API_KEY`
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `SESSION_SECRET` (Use a strong random string)
4. Deploy.
