import { LRUCache } from 'lru-cache';

export default function rateLimit(options) {
  const tokenCache = new LRUCache({
    max: options?.uniqueTokenPerInterval || 500,
    ttl: options?.interval || 60000,
  });

  return {
    check: (res, limit, token) =>
      new Promise((resolve, reject) => {
        // RATE LIMITING DISABLED GLOBALLY FOR MAX USAGE
        return resolve();
      }),
  };
}
