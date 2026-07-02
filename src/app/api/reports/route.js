import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import rateLimit from '@/utils/rateLimit';
import { z } from 'zod';
import { requireAuth } from '@/utils/authMiddleware';

const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500, // Max 500 users per minute
});

const reportSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subject: z.string().optional(),
  htmlContent: z.string().min(1, "HTML content is required"),
  wordCount: z.number().optional()
});

async function getValidUserId(request) {
  // 1. Try Supabase Auth Cookie (if they logged in via Supabase directly)
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  
  if (session?.user?.email) {
    return session.user.email;
  }
  
  // 2. Try Custom JWT Token (if they logged in via OTP API)
  try {
    const { email } = await requireAuth(request);
    if (email) return email;
  } catch (e) {
    // ignore
  }
  
  return null;
}

export async function POST(request) {
  try {
    try {
      const ip = request.headers.get('x-forwarded-for') || 'anonymous';
      await limiter.check(NextResponse, 100, ip); // 100 requests per minute per IP
    } catch {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const rawBody = await request.json();
    const parsed = reportSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload", details: parsed.error.issues }, { status: 400 });
    }

    const { title, subject, htmlContent, wordCount } = parsed.data;

    const supabase = await createClient();
    const userId = await getValidUserId(request);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error } = await supabase
      .from('reports')
      .insert([
        {
          user_id: userId,
          assignment_title: title,
          subject: subject,
          html_content: htmlContent,
          word_count: wordCount || 0
        }
      ]);

    if (error) throw error;

    return NextResponse.json({ success: true, message: "Report permanently archived!" }, { status: 200 });
  } catch (error) {
    console.error("Database Save Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const rawBody = await request.json();
    const { id, title, subject, htmlContent, wordCount } = rawBody;

    if (!id || !htmlContent) {
      return NextResponse.json({ error: "id and htmlContent are required" }, { status: 400 });
    }

    const supabase = await createClient();
    const userId = await getValidUserId(request);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error } = await supabase
      .from('reports')
      .update({
        assignment_title: title,
        subject: subject,
        html_content: htmlContent,
        word_count: wordCount || 0
      })
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;

    return NextResponse.json({ success: true, message: "Report updated!" }, { status: 200 });
  } catch (error) {
    console.error("Database Update Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: "ID parameter is required" }, { status: 400 });
    }

    const supabase = await createClient();
    const userId = await getValidUserId(request);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error } = await supabase
      .from('reports')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;

    return NextResponse.json({ success: true, message: "Report deleted" });
  } catch (error) {
    console.error("Database Delete Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const supabase = await createClient();
    const userId = await getValidUserId(request);
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = (page - 1) * limit;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error, count } = await supabase
      .from('reports')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data: allReportsForStats } = await supabase
      .from('reports')
      .select('word_count')
      .eq('user_id', userId);

    const totalWords = allReportsForStats ? allReportsForStats.reduce((sum, r) => sum + (r.word_count || 0), 0) : 0;

    return NextResponse.json({ 
      success: true, 
      reports: data,
      stats: {
        reports: count,
        words: totalWords
      },
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    }, { status: 200 });
  } catch (error) {
    console.error("Database Fetch Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
