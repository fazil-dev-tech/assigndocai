import { NextResponse } from 'next/server';

// Prevent Next.js static build phase from crashing if Vercel doesn't expose these env vars during build
if (!process.env.UPSTASH_REDIS_REST_TOKEN) {
  process.env.UPSTASH_REDIS_REST_TOKEN = 'dummy_token';
  process.env.UPSTASH_REDIS_REST_URL = 'https://dummy.upstash.io';
}

import { requireAuth } from '@/utils/authMiddleware';
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export async function GET(req) {
  try {
    await requireAuth(req);
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json({ success: false, error: 'jobId is required' }, { status: 400 });
    }

    const meta = await redis.hgetall(`batch_job:${jobId}:meta`);
    
    if (!meta) {
      return NextResponse.json({ success: false, error: 'Job not found' }, { status: 404 });
    }

    const cursor = parseInt(searchParams.get('cursor') || '0', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const isCompleted = meta.status === 'completed' || meta.completed >= meta.total;

    // If completed, fetch a chunk of the results
    let results = [];
    let nextCursor = null;
    let hasMore = false;

    if (isCompleted) {
      // Find all student keys for this job
      const keys = await redis.keys(`batch_job:${jobId}:student:*`);
      if (keys.length > 0) {
        // Sort keys to ensure deterministic pagination
        keys.sort();
        const chunkKeys = keys.slice(cursor, cursor + limit);
        if (chunkKeys.length > 0) {
          const pipeline = redis.pipeline();
          chunkKeys.forEach(key => pipeline.get(key));
          results = await pipeline.exec();
        }
        if (cursor + limit < keys.length) {
          nextCursor = cursor + limit;
          hasMore = true;
        }
      }
    }

    return NextResponse.json({ 
      success: true, 
      status: isCompleted ? 'completed' : 'processing',
      progress: {
        total: meta.total,
        completed: meta.completed,
        percentage: meta.total > 0 ? Math.round((meta.completed / meta.total) * 100) : 0
      },
      results: isCompleted ? results : null,
      nextCursor,
      hasMore
    });

  } catch (error) {
    console.error('Batch Status Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
