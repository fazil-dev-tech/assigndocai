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

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassHash = process.env.ADMIN_PASS_HASH;

    // Fail closed — if admin credentials aren't configured, deny access
    if (!adminEmail || !adminPassHash) {
      console.error('[Admin Login] ADMIN_EMAIL or ADMIN_PASS_HASH not configured');
      return NextResponse.json({ error: 'Access Denied' }, { status: 401 });
    }

    // Check email match (case-insensitive)
    if (email.trim().toLowerCase() !== adminEmail.trim().toLowerCase()) {
      return NextResponse.json({ error: 'Access Denied: Invalid Credentials' }, { status: 401 });
    }

    // Compare password using scrypt hash
    const isValidPassword = await verifyPassword(password, adminPassHash);
    if (!isValidPassword) {
      return NextResponse.json({ error: 'Access Denied: Invalid Credentials' }, { status: 401 });
    }

    const token = generateToken(adminEmail, 'admin');
    return NextResponse.json({ success: true, message: 'Authenticated successfully', token });
  } catch (error) {
    console.error('[Admin Login] Error:', error.message);
    return NextResponse.json({ error: 'Server error during authentication' }, { status: 500 });
  }
}

/**
 * Verify a password against a scrypt hash.
 * Hash format: salt:derivedKey (both hex-encoded)
 * 
 * To generate a hash for your admin password, run:
 * node -e "const c=require('crypto');const s=c.randomBytes(32).toString('hex');c.scrypt('YOUR_PASSWORD',s,64,(e,k)=>console.log(s+':'+k.toString('hex')))"
 */
async function verifyPassword(password, storedHash) {
  return new Promise((resolve, reject) => {
    const [salt, key] = storedHash.split(':');
    if (!salt || !key) {
      resolve(false);
      return;
    }
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      try {
        const storedKeyBuf = Buffer.from(key, 'hex');
        const derivedKeyBuf = derivedKey;
        if (storedKeyBuf.length !== derivedKeyBuf.length) {
          resolve(false);
          return;
        }
        resolve(crypto.timingSafeEqual(storedKeyBuf, derivedKeyBuf));
      } catch {
        resolve(false);
      }
    });
  });
}
