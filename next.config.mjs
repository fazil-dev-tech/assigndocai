

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['172.20.10.3'],
  serverExternalPackages: ['@sparticuz/chromium-min', 'puppeteer-core', 'jsdom'],
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei'],
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts', 'framer-motion']
  },
  async headers() {
    return [
      {
        source: '/((?!_next).*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://cdn.jsdelivr.net https://unpkg.com https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' blob: data: https:; connect-src 'self' https://api.crossref.org https://api.puter.com https://en.wikipedia.org https://*.supabase.co wss://* ws://* https://unpkg.com; worker-src 'self' blob: https://unpkg.com; frame-src 'self' blob:;",
          }
        ],
      },
    ];
  },
};

export default nextConfig;


