/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — Authentication Middleware
 * ═══════════════════════════════════════════════════════════════
 * 
 * Reusable auth functions for API route protection.
 */

import { verifyToken } from './token';

/**
 * Verify the request has a valid user token.
 * @param {Request} request - Next.js request object
 * @returns {{ email: string }} The authenticated user's email
 * @throws {Response} 401 if unauthorized
 */
export function requireAuth(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AuthError('Missing or invalid authorization header', 401);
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
export function requireAdmin(request) {
  const { email } = requireAuth(request);
  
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
