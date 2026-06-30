import { NextResponse } from 'next/server';
import { requireAuth } from '@/utils/authMiddleware';
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json({ success: false, error: 'jobId is required' }, { status: 400 });
    }

    const meta = await redis.hgetall(`batch_job:${jobId}:meta`);
    
    if (!meta) {
      return NextResponse.json({ success: false, error: 'Job not found' }, { status: 404 });
    }

    const isCompleted = meta.status === 'completed' || meta.completed >= meta.total;

    // If completed, fetch all the results
    let results = [];
    if (isCompleted) {
      // Find all student keys for this job
      const keys = await redis.keys(`batch_job:${jobId}:student:*`);
      if (keys.length > 0) {
        // Fetch them all
        const pipeline = redis.pipeline();
        keys.forEach(key => pipeline.get(key));
        results = await pipeline.exec();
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
      results: isCompleted ? results : null
    });

  } catch (error) {
    console.error('Batch Status Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
