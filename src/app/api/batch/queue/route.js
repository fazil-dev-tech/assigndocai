import { NextResponse } from 'next/server';
import { requireAuth } from '@/utils/authMiddleware';
import { Redis } from '@upstash/redis';
import { Client } from '@upstash/qstash';

export const maxDuration = 60; // Max edge duration

const redis = Redis.fromEnv();
const qstash = process.env.QSTASH_TOKEN ? new Client({ token: process.env.QSTASH_TOKEN }) : null;

export async function POST(req) {
  try {
    await requireAuth(req);
    const { batchMode, form, activeStudents, extractedQuestions, includeImages, token } = await req.json();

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

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');
    const url = `${baseUrl}/api/batch/worker`;

    // Enqueue a QStash message for each student
    const publishPromises = activeStudents.map(student => {
      const payload = {
        jobId,
        batchMode,
        form,
        student,
        extractedQuestions,
        includeImages,
        token
      };

      if (qstash) {
        return qstash.publishJSON({
          url,
          body: payload,
          retries: 3,
          // max 5 min processing time
          timeout: 300
        });
      } else {
        // Fallback for local testing without QStash token
        return fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).catch(e => console.error("Simulated QStash failed", e));
      }
    });

    await Promise.all(publishPromises);

    return NextResponse.json({ success: true, jobId });
  } catch (error) {
    console.error('Batch Queue Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
