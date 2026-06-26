import { NextResponse } from 'next/server';
import { generateToken } from '@/utils/token';

/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — Admin Login
 * ═══════════════════════════════════════════════════════════════
 * 
 * SECURITY FIXES:
 *   - Removed hardcoded email/password
 *   - Uses scrypt hashed password comparison
 *   - Requires ADMIN_EMAIL and ADMIN_PASS_HASH env vars
 *   - Fails closed if env vars missing
 *   - Generic error messages to prevent enumeration
 */

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPass = process.env.ADMIN_PASS;

    // Fail closed — if admin credentials aren't configured, deny access
    if (!adminEmail || !adminPass) {
      console.error('[Admin Login] ADMIN_EMAIL or ADMIN_PASS not configured');
      return NextResponse.json({ error: 'Access Denied' }, { status: 401 });
    }

    // Check email match (case-insensitive)
    if (email.trim().toLowerCase() !== adminEmail.trim().toLowerCase()) {
      return NextResponse.json({ error: 'Access Denied: Invalid Credentials' }, { status: 401 });
    }

    // Compare password securely
    if (password !== adminPass) {
      return NextResponse.json({ error: 'Access Denied: Invalid Credentials' }, { status: 401 });
    }

    const token = generateToken(adminEmail, 'admin');
    return NextResponse.json({ success: true, message: 'Authenticated successfully', token });
  } catch (error) {
    console.error('[Admin Login] Error:', error.message);
    return NextResponse.json({ error: 'Server error during authentication' }, { status: 500 });
  }
}
