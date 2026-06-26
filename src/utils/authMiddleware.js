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

  // 2. Fallback to Legacy JWT Bearer (To prevent sudden logouts of old clients)
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AuthError('Missing or invalid authorization', 401);
  }

  const token = authHeader.substring(7);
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
