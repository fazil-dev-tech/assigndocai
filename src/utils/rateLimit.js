// Unlimited Rate Limiting Wrapper
// Bypassed to run as fast as possible without limits as requested.

export default function rateLimit({ interval = 60000, uniqueTokenPerInterval = 500 }) {
  return {
    check: async (res, limit, identifier) => {
      // Bypass all limits. Always resolve immediately.
      return Promise.resolve();
    },
  };
}
