import { NextResponse } from 'next/server';

// Prevent Next.js static build phase from crashing if Vercel doesn't expose these env vars during build
if (!process.env.UPSTASH_REDIS_REST_TOKEN) {
  process.env.UPSTASH_REDIS_REST_TOKEN = 'dummy_token';
  process.env.UPSTASH_REDIS_REST_URL = 'https://dummy.upstash.io';
}

import { requireAuth } from '@/utils/authMiddleware';
import { generateToken } from '@/utils/token';
import { Redis } from '@upstash/redis';
import { Client } from '@upstash/qstash';

export const maxDuration = 60; // Max edge duration

const redis = Redis.fromEnv();
const qstash = process.env.QSTASH_TOKEN ? new Client({ token: process.env.QSTASH_TOKEN }) : null;

export async function POST(req) {
  try {
    const user = await requireAuth(req);
    const { batchMode, form, activeStudents, extractedQuestions, includeImages, token } = await req.json();

    // Create an internal auth token to bypass the missing cookies in server-to-server fetch
    const internalToken = generateToken(user.email || 'system@assignai.local');


    if (!activeStudents || activeStudents.length === 0) {
      return NextResponse.json({ success: false, error: 'No students provided' }, { status: 400 });
    }

    const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // Initialize job in Redis
    await redis.hset(`batch_job:${jobId}:meta`, {
      total: activeStudents.length,
      completed: 0,
      status: 'processing'
    });
    // Set expiry immediately to prevent memory bloat if workers crash
    await redis.expire(`batch_job:${jobId}:meta`, 7200);

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');
    const url = `${baseUrl}/api/batch/worker`;
    const isLocalhost = url.includes('localhost') || url.includes('127.0.0.1');

    // Enqueue a QStash message for each student
    if (qstash && !isLocalhost) {
      const publishPromises = activeStudents.map(student => {
        const payload = {
          jobId, batchMode, form, student, extractedQuestions, includeImages, token: internalToken
        };
        return qstash.publishJSON({
          url, body: payload, retries: 3, timeout: 300
        });
      });
      await Promise.all(publishPromises);
    } else {
      // Fallback for local testing without QStash token
      // Maximize concurrency as per user request (no rate limits)
      const CONCURRENCY_LIMIT = 50;
      let i = 0;
      
      const runWorkers = async () => {
        const executeNext = async () => {
          if (i >= activeStudents.length) return;
          const student = activeStudents[i++];
          const payload = { jobId, batchMode, form, student, extractedQuestions, includeImages, token: internalToken };
          try {
            await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
          } catch(e) {
            console.error("Simulated QStash failed", e);
          }
          await executeNext();
        };

        const workers = [];
        for (let w = 0; w < CONCURRENCY_LIMIT; w++) {
          workers.push(executeNext());
        }
        await Promise.all(workers);
      };
      
      // Fire and forget (runs asynchronously in background for local testing)
      runWorkers().catch(e => console.error("Batch worker queue error", e));
    }

    return NextResponse.json({ success: true, jobId });
  } catch (error) {
    console.error('Batch Queue Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
