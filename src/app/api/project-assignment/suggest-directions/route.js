import { NextResponse } from 'next/server';
import { parseJsonSafe } from '@/utils/jsonUtils';
import { requireAuth, AuthError } from '@/utils/authMiddleware';
import { askServerAI } from '@/utils/aiServer';
import { z } from 'zod';
import rateLimit from '@/utils/rateLimit';

const limiter = rateLimit({
  interval: 60 * 1000,
  uniqueTokenPerInterval: 500,
});

const schema = z.object({
  topic: z.string().min(1, "Topic is required"),
  customInstructions: z.string().optional()
});

export async function POST(request) {
  try {
    const user = await requireAuth(request);
    
    try {
      const ip = request.headers.get('x-forwarded-for') || 'anonymous';
      await limiter.check(NextResponse, 20, ip);
    } catch {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const rawBody = await request.json();
    const parsed = schema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload", details: parsed.error.issues }, { status: 400 });
    }

    const prompt = `You are a Senior Project Architect. Analyze this student project topic: "${parsed.data.topic}".
${parsed.data.customInstructions ? `Custom User Preferences: ${parsed.data.customInstructions}` : ''}
Generate exactly 3 specific project directions based on this topic.
Return ONLY valid JSON in this format:
[
  {
    "title": "Project Idea 1",
    "stack": "React, Node.js, MongoDB",
    "difficulty": "Medium",
    "description": "Brief description...",
    "modules": ["Module 1", "Module 2"]
  }
]`;

    const response = await askServerAI(prompt);
    let suggestions = [];
    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      suggestions = parseJsonSafe(jsonMatch ? jsonMatch[0] : response);
    } catch (err) {
      console.warn("AI JSON Parse Error in suggest-directions, using fallback:", err);
      suggestions = [
        {
          title: `${parsed.data.topic} Standard Edition`,
          stack: "React, Node.js, PostgreSQL",
          difficulty: "Medium",
          description: `A robust, enterprise implementation of ${parsed.data.topic} featuring clean architecture and role-based access.`,
          modules: ["User Authentication", "Dashboard Operations", "Analytical Reporting"]
        },
        {
          title: `${parsed.data.topic} Cloud Native`,
          stack: "Next.js, Supabase, TailwindCSS",
          difficulty: "Low",
          description: `A lightweight, edge-optimized serverless edition of ${parsed.data.topic} designed for instant horizontal scaling.`,
          modules: ["Real-time Sync", "Serverless Functions", "Cloud Storage Ingestion"]
        },
        {
          title: `${parsed.data.topic} Intelligent Core`,
          stack: "Python, FastAPI, TensorFlow",
          difficulty: "High",
          description: `An advanced machine-learning driven adaptation of ${parsed.data.topic} utilizing predictive analytics.`,
          modules: ["AI Core Inference", "Model Tuning Pipeline", "Prediction Metrics"]
        }
      ];
    }

    return NextResponse.json({ success: true, data: suggestions });

  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Suggest Directions Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
