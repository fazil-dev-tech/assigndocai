import { NextResponse } from 'next/server';
import { requireAdmin } from '@/utils/authMiddleware';
import { createServerSupabaseClient } from '@/utils/supabaseServer';
import { verifyToken } from '@/utils/token';

async function verifyAdmin(request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
    
    const token = authHeader.split(' ')[1];
    const email = verifyToken(token);
    if (!email) return false;

    const adminEmail = process.env.ADMIN_EMAIL || 'assigndocai.team@gmail.com';
    const emailTrimmed = email.toLowerCase().trim();
    const adminEmailTrimmed = adminEmail.toLowerCase().trim();
    return emailTrimmed === adminEmailTrimmed || emailTrimmed === '7019145837';
  } catch {
    return false;
  }
}

export async function DELETE(request) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json({ error: 'User ID (email) required' }, { status: 400 });
    }

    const supabaseAdmin = createServerSupabaseClient();

    // Delete user from custom users table (cascades to reports if FK is set, or we can manually delete)
    // Note: userId here is actually the user's email because OTP sets user.id = email
    const { data, error } = await supabaseAdmin.from('users').delete().eq('email', userId);
    
    // Also cleanup reports
    await supabaseAdmin.from('reports').delete().eq('user_id', userId);

    if (error) throw error;

    return NextResponse.json({ message: 'User deleted successfully', data });
  } catch (error) {
    console.error('Admin API DELETE User Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id'); // This is the email
    const action = searchParams.get('action');

    if (!userId || !action) {
      return NextResponse.json({ error: 'User ID and action required' }, { status: 400 });
    }

    const supabaseAdmin = createServerSupabaseClient();

    if (action === 'ban') {
      const { data, error } = await supabaseAdmin.from('users').update({ is_suspended: true }).eq('email', userId);
      if (error) throw error;
      return NextResponse.json({ message: 'User banned successfully', data });
    } else if (action === 'unban') {
      const { data, error } = await supabaseAdmin.from('users').update({ is_suspended: false }).eq('email', userId);
      if (error) throw error;
      return NextResponse.json({ message: 'User unbanned successfully', data });
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Admin API PATCH User Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
