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
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const supabaseAdmin = createServerSupabaseClient();

    // Delete user from auth (this cascades to profiles and reports based on schema)
    const { data, error } = await supabaseAdmin.auth.admin.deleteUser(userId);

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
    const userId = searchParams.get('id');
    const action = searchParams.get('action');

    if (!userId || !action) {
      return NextResponse.json({ error: 'User ID and action required' }, { status: 400 });
    }

    const supabaseAdmin = createServerSupabaseClient();

    if (action === 'ban') {
      // Supabase bans are done via updateUser({ ban_duration: '876000h' }) for 100 years
      const { data, error } = await supabaseAdmin.auth.admin.updateUserById(userId, { ban_duration: '876000h' });
      if (error) throw error;
      return NextResponse.json({ message: 'User banned successfully', data });
    } else if (action === 'unban') {
      const { data, error } = await supabaseAdmin.auth.admin.updateUserById(userId, { ban_duration: 'none' });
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
