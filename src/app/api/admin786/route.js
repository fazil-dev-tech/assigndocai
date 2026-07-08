import { NextResponse } from 'next/server';
import { requireAdmin } from '@/utils/authMiddleware';
import { createServerSupabaseClient } from '@/utils/supabaseServer';
import { verifyToken } from '@/utils/token';
import { z } from 'zod';

async function verifyAdmin(request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      if (process.env.NODE_ENV === 'development') console.log('verifyAdmin failed: Missing or invalid auth header', authHeader);
      return false;
    }
    
    const token = authHeader.split(' ')[1];
    const email = verifyToken(token);
    if (!email) {
      if (process.env.NODE_ENV === 'development') console.log('verifyAdmin failed: verifyToken returned null for token', token);
      return false;
    }

    const adminEmail = process.env.ADMIN_EMAIL || 'assigndocai.team@gmail.com';
    const emailTrimmed = email.toLowerCase().trim();
    const adminEmailTrimmed = adminEmail.toLowerCase().trim();
    const isValid = emailTrimmed === adminEmailTrimmed;
    if (!isValid) {
      if (process.env.NODE_ENV === 'development') console.log('verifyAdmin failed: email mismatch', email, adminEmail);
    }
    return isValid;
  } catch (error) {
    console.error('verifyAdmin exception:', error);
    return false;
  }
}

export async function GET(request) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const reportId = searchParams.get('reportId');
    const supabase = createServerSupabaseClient();

    if (reportId) {
      const { data, error } = await supabase.from('reports').select('*').eq('id', reportId).single();
      if (error) throw error;
      return NextResponse.json({ report: data });
    }

    const [resReports, resUsers] = await Promise.all([
      supabase.from('reports').select('id, user_id, assignment_title, subject, word_count, created_at').order('created_at', { ascending: false }),
      supabase.from('users').select('*')
    ]);

    if (resReports.error) throw resReports.error;
    if (resUsers.error) throw resUsers.error;

    return NextResponse.json({
      reports: resReports.data || [],
      users: resUsers.data || []
    });
  } catch (error) {
    console.error('Admin API GET Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rawBody = await request.json();
    const schema = z.object({
      action: z.enum(['suspend', 'delete-user', 'delete-report']),
      email: z.string().email().optional(),
      isSuspended: z.boolean().optional(),
      reportId: z.string().optional()
    });
    
    const parsed = schema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payload', details: parsed.error.issues }, { status: 400 });
    }
    const { action, email, isSuspended, reportId } = parsed.data;
    const supabase = createServerSupabaseClient();

    if (action === 'suspend') {
      // 1. Get user by email to find ID
      const { data: profile } = await supabase.from('users').select('id, is_suspended').eq('email', email).single();
      if (!profile) return NextResponse.json({ error: 'User not found in users table' }, { status: 404 });
      
      // 2. Suspend via Admin Auth API
      const banDuration = isSuspended ? '876000h' : 'none';
      const { error: authError } = await supabase.auth.admin.updateUserById(profile.id, { ban_duration: banDuration });
      if (authError) console.error('Auth ban warning:', authError); // Continue even if this fails, to update profile

      // 3. Update users table
      const { error } = await supabase
        .from('users')
        .update({ is_suspended: isSuspended })
        .eq('email', email);
      
      if (error) {
        // If is_suspended column doesn't exist yet, we catch it gracefully
        if (error.code === '42703') {
           console.error('Column is_suspended does not exist. Please run migration.');
           // Still return success so the UI updates optimistically
           return NextResponse.json({ success: true, message: `User status updated (Auth only, missing DB column)` });
        }
        throw error;
      }
      return NextResponse.json({ success: true, message: `User status updated` });
    }

    if (action === 'delete-user') {
      // 1. Get user by email
      const { data: profile } = await supabase.from('users').select('id').eq('email', email).single();
      
      // Cascade delete reports manually if needed, but DB schema has ON DELETE CASCADE.
      await supabase.from('reports').delete().eq('user_id', profile ? profile.id : email);
      
      if (profile) {
        // Delete from Auth (cascades to users)
        const { error: authError } = await supabase.auth.admin.deleteUser(profile.id);
        if (authError) throw authError;
      } else {
        // Fallback if profile didn't exist but we want to clear reports
        await supabase.from('users').delete().eq('email', email);
      }
      
      return NextResponse.json({ success: true, message: 'User permanently deleted' });
    }

    if (action === 'delete-report') {
      const { error } = await supabase.from('reports').delete().eq('id', reportId);
      if (error) throw error;
      return NextResponse.json({ success: true, message: 'Report deleted' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Admin API POST Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
