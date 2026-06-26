/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — Authentication Middleware
 * ═══════════════════════════════════════════════════════════════
 * 
 * Reusable auth functions for API route protection.
 */

import { verifyToken } from './token';
import { createClient } from '@/utils/supabase/server';

/**
 * Verify the request has a valid user token.
 * @param {Request} request - Next.js request object
 * @returns {{ email: string }} The authenticated user's email
 * @throws {Response} 401 if unauthorized
 */
export async function requireAuth(request) {
  // 1. Try Supabase HttpOnly Secure Cookies first (The Lockdown Path)
  try {
    const supabase = await createClient();
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (session?.user?.email) {
      return { email: session.user.email, id: session.user.id };
    }
  } catch (e) {
    console.error("Supabase Auth Check Error:", e);
  }

  // 2. Read JWT from HTTP-Only Cookie
  let token = null;

  try {
    if (request.cookies && typeof request.cookies.get === 'function') {
      token = request.cookies.get('assignai_token')?.value;
      console.log("[AuthMiddleware] Found token via request.cookies:", !!token);
    } else {
      const cookiesHeader = request.headers.get('cookie') || '';
      const cookies = {};
      cookiesHeader.split(';').forEach(c => {
        const parts = c.trim().split('=');
        if (parts.length >= 2) {
          const name = parts[0];
          const value = parts.slice(1).join('='); // Re-join in case value contains '='
          cookies[name] = value;
        }
      });
      token = cookies['assignai_token'];
      console.log("[AuthMiddleware] Found token via headers fallback:", !!token);
    }
  } catch (e) {
    console.error("[AuthMiddleware] Cookie parse error:", e);
  }
  
  if (!token) {
    console.log("[AuthMiddleware] No token found in cookies.");
    // Provide a fallback for legacy Bearer token during transition
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const fallbackToken = authHeader.substring(7);
      const email = verifyToken(fallbackToken);
      if (email) return { email };
    }
    throw new AuthError('Missing or invalid authorization cookie', 401);
  }

  const email = verifyToken(token);
  
  if (!email) {
    throw new AuthError('Invalid or expired token', 401);
  }

  return { email };
}

/**
 * Verify the request has a valid admin token.
 * @param {Request} request - Next.js request object
 * @returns {{ email: string }} The authenticated admin's email
 * @throws {Response} 401/403 if unauthorized
 */
export async function requireAdmin(request) {
  const { email } = await requireAuth(request);
  
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    throw new AuthError('Admin configuration missing', 500);
  }

  if (email.toLowerCase() !== adminEmail.toLowerCase()) {
    throw new AuthError('Admin access required', 403);
  }

  return { email };
}

/**
 * Custom error class for authentication failures.
 */
export class AuthError extends Error {
  constructor(message, status = 401) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
  }
}
