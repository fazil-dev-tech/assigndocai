import { NextResponse } from 'next/server';
import { verifyToken } from '@/utils/token';
import { createServerSupabaseClient } from '@/utils/supabaseServer';

function verifyAdmin(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.split(' ')[1];
  const email = verifyToken(token);
  const adminEmail = process.env.ADMIN_EMAIL || 'mohamedfazilpasha156@gmail.com';
  return email && email.toLowerCase() === adminEmail.toLowerCase();
}

export async function GET(request) {
  try {
    if (!verifyAdmin(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = createServerSupabaseClient();

    const [resReports, resUsers] = await Promise.all([
      supabase.from('reports').select('*').order('created_at', { ascending: false }),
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
    if (!verifyAdmin(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, email, isSuspended, reportId } = await request.json();
    const supabase = createServerSupabaseClient();

    if (action === 'suspend') {
      const { error } = await supabase
        .from('users')
        .update({ is_suspended: isSuspended })
        .eq('email', email);
      if (error) throw error;
      return NextResponse.json({ success: true, message: `User status updated` });
    }

    if (action === 'delete-user') {
      // Cascade delete reports manually
      await supabase.from('reports').delete().eq('user_id', email);
      const { error } = await supabase.from('users').delete().eq('email', email);
      if (error) throw error;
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
