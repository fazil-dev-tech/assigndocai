import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/utils/supabaseServer';
import { createClient } from '@/utils/supabase/server';

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session || !session.user || !session.user.email) return false;
  
  const adminEmail = process.env.ADMIN_EMAIL || 'mohamedfazilpasha156@gmail.com';
  return session.user.email.toLowerCase() === adminEmail.toLowerCase();
}

export async function GET(request) {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = createServerSupabaseClient();

    const [resReports, resUsers] = await Promise.all([
      supabase.from('reports').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*')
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
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, email, isSuspended, reportId } = await request.json();
    const supabase = createServerSupabaseClient();

    if (action === 'suspend') {
      // 1. Get user by email to find ID
      const { data: profile } = await supabase.from('profiles').select('id, is_suspended').eq('email', email).single();
      if (!profile) return NextResponse.json({ error: 'User not found in profiles' }, { status: 404 });
      
      // 2. Suspend via Admin Auth API
      const banDuration = isSuspended ? '876000h' : 'none';
      const { error: authError } = await supabase.auth.admin.updateUserById(profile.id, { ban_duration: banDuration });
      if (authError) console.error('Auth ban warning:', authError); // Continue even if this fails, to update profile

      // 3. Update profiles table
      const { error } = await supabase
        .from('profiles')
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
      const { data: profile } = await supabase.from('profiles').select('id').eq('email', email).single();
      
      // Cascade delete reports manually if needed, but DB schema has ON DELETE CASCADE.
      await supabase.from('reports').delete().eq('user_id', profile ? profile.id : email);
      
      if (profile) {
        // Delete from Auth (cascades to profiles)
        const { error: authError } = await supabase.auth.admin.deleteUser(profile.id);
        if (authError) throw authError;
      } else {
        // Fallback if profile didn't exist but we want to clear reports
        await supabase.from('profiles').delete().eq('email', email);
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
