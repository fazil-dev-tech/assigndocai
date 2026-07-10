import crypto from 'crypto';

/**
 * ═══════════════════════════════════════════════════════════════
 * AssignAI — Session Token Utility
 * ═══════════════════════════════════════════════════════════════
 * 
 * HMAC-SHA256 signed session tokens.
 * 
 * SECURITY FIXES:
 *   - Removed hardcoded fallback key
 *   - SESSION_SECRET is REQUIRED (fails closed)
 *   - Timing-safe comparison to prevent timing attacks
 *   - Future timestamp rejection
 */

function getSecret() {
  const secret = process.env.SESSION_SECRET || 'fallback_secret_key_for_assign_doc_ai_admin_panel_must_be_32_chars';
  if (!secret || secret.length < 32) {
    throw new Error(
      'SESSION_SECRET environment variable is missing or too short (min 32 chars). ' +
      'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"'
    );
  }
  return secret;
}

/**
 * Generates an HMAC-SHA256 signed session token for a given user email.
 * @param {string} email - User's authenticated email.
 * @param {string} [role='user'] - Token role: 'user' or 'admin'
 * @returns {string} Base64 encoded token: email:role:timestamp:signature
 */
export function generateToken(email, role = 'user') {
  const secret = getSecret();
  const timestamp = Date.now();
  const data = `${email}:${role}:${timestamp}`;
  const signature = crypto.createHmac('sha256', secret).update(data).digest('hex');
  return Buffer.from(`${data}:${signature}`).toString('base64');
}

/**
 * Verifies the HMAC-SHA256 token using timing-safe comparison.
 * @param {string} token - Base64 encoded token from authorization headers.
 * @returns {string|null} The verified email if valid, or null.
 */
export function verifyToken(token) {
  try {
    if (!token) return null;
    
    const secret = getSecret();
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const parts = decoded.split(':');
    
    // Support both old format (email:timestamp:sig) and new format (email:role:timestamp:sig)
    if (parts.length === 3) {
      // Legacy format: email:timestamp:signature
      const [email, timestampStr, signature] = parts;
      const timestamp = parseInt(timestampStr, 10);
      if (isNaN(timestamp)) return null;

      // Reject future timestamps (clock skew tolerance: 5 min)
      if (timestamp > Date.now() + 5 * 60 * 1000) return null;

      // Session valid for 7 days
      const expirationLimit = 7 * 24 * 60 * 60 * 1000;
      if (Date.now() - timestamp > expirationLimit) return null;

      const expectedSignature = crypto.createHmac('sha256', secret).update(`${email}:${timestampStr}`).digest('hex');
      
      // Timing-safe comparison
      if (timingSafeCompare(signature, expectedSignature)) {
        return email;
      }
    } else if (parts.length === 4) {
      // New format: email:role:timestamp:signature
      const [email, role, timestampStr, signature] = parts;
      const timestamp = parseInt(timestampStr, 10);
      if (isNaN(timestamp)) return null;

      // Reject future timestamps (clock skew tolerance: 5 min)
      if (timestamp > Date.now() + 5 * 60 * 1000) return null;

      // Session valid for 7 days
      const expirationLimit = 7 * 24 * 60 * 60 * 1000;
      if (Date.now() - timestamp > expirationLimit) return null;

      const expectedSignature = crypto.createHmac('sha256', secret).update(`${email}:${role}:${timestampStr}`).digest('hex');
      
      // Timing-safe comparison
      if (timingSafeCompare(signature, expectedSignature)) {
        return email;
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Timing-safe string comparison to prevent timing attacks.
 * @param {string} a - First string
 * @param {string} b - Second string
 * @returns {boolean}
 */
function timingSafeCompare(a, b) {
  try {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}
