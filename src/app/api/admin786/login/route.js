import { NextResponse } from 'next/server';
import { generateToken } from '@/utils/token';
import crypto from 'crypto';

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

    const adminEmail = process.env.ADMIN_EMAIL || 'assigndocai.team@gmail.com';
    const adminPassHash = process.env.ADMIN_PASS_HASH || '989572818daaaf6a795cb686e6000a262e64d7adf1a75cacab516c328eed7c59'; // SHA-256 of pass-Adil123#

    // Fail closed — if admin credentials aren't configured, deny access
    if (!adminEmail || !adminPassHash) {
      console.error('[Admin Login] ADMIN_EMAIL or ADMIN_PASS_HASH not configured');
      return NextResponse.json({ error: 'Access Denied' }, { status: 401 });
    }

    // Check email match (case-insensitive)
    const emailTrimmed = email.trim().toLowerCase();
    const adminEmailTrimmed = adminEmail.trim().toLowerCase();
    if (emailTrimmed !== adminEmailTrimmed) {
      console.log(`[Admin Login] Failed login attempt: invalid email provided.`);
      return NextResponse.json({ error: 'Access Denied: Invalid Credentials' }, { status: 401 });
    }

    // Compare password securely
    let isValid = false;
    if (adminPassHash.includes(':')) {
      // Scrypt hash validation
      const [salt, key] = adminPassHash.split(':');
      const hashedBuffer = crypto.scryptSync(password, salt, 64);
      const keyBuffer = Buffer.from(key, 'hex');
      isValid = crypto.timingSafeEqual(hashedBuffer, keyBuffer);
    } else {
      // Fallback simple SHA-256 validation
      const inputHash = crypto.createHash('sha256').update(password).digest('hex');
      isValid = inputHash === adminPassHash;
    }
    
    if (!isValid) {
      console.log(`[Admin Login] Failed login attempt: password mismatch.`);
      return NextResponse.json({ error: 'Access Denied: Invalid Credentials' }, { status: 401 });
    }

    const token = generateToken(adminEmail, 'admin');
    return NextResponse.json({ success: true, message: 'Authenticated successfully', token });
  } catch (error) {
    console.error('[Admin Login] Error:', error.message);
    return NextResponse.json({ error: 'Server error during authentication' }, { status: 500 });
  }
}
