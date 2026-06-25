/**
 * SSRF (Server-Side Request Forgery) Protection
 * Validates URLs before fetching them on the server to prevent internal network scanning.
 */
import { URL } from 'url';

const BLOCKED_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0', '169.254.169.254'];
const BLOCKED_PROTOCOLS = ['file:', 'ftp:', 'gopher:', 'smb:'];

export function isSafeUrl(urlString) {
  try {
    const url = new URL(urlString);
    
    if (BLOCKED_PROTOCOLS.includes(url.protocol)) {
      return false;
    }

    if (BLOCKED_HOSTS.includes(url.hostname)) {
      return false;
    }

    // Basic regex for private IP ranges (10.x.x.x, 172.16-31.x.x, 192.168.x.x)
    const isPrivateIp = /(^127\.)|(^10\.)|(^172\.1[6-9]\.)|(^172\.2[0-9]\.)|(^172\.3[0-1]\.)|(^192\.168\.)/.test(url.hostname);
    if (isPrivateIp) {
      return false;
    }

    return true;
  } catch (error) {
    return false; // Invalid URL
  }
}
