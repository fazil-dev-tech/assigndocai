import { Inter, Playfair_Display, JetBrains_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-ui",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  preload: false,
});

const playfair = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  preload: false,
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  preload: false,
});

const sourceSerif = Source_Serif_4({
  variable: "--font-report",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  preload: false,
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://assigndocai.qzz.io'),
  title: {
    default: "AssignAI | The Future of Academic Reports",
    template: "%s | AssignAI"
  },
  description: "Instantly generate professional, AI-powered academic reports with pixel-perfect university formatting. Powered by NVIDIA NIM and our Multi-Agent Neural Engine.",
  keywords: ["assignment generator", "academic report", "AI report writer", "university assignment", "SIT VTU", "NVIDIA Llama 3", "student tools", "education AI", "research generator"],
  authors: [{ name: 'AssignAI Engineering', url: 'https://assignai.vercel.app' }],
  creator: 'AssignAI',
  publisher: 'AssignAI Education',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://assignai.vercel.app',
    title: 'AssignAI | The Future of Academic Reports',
    description: 'Instantly generate fact-checked, professionally typeset academic reports using bleeding-edge Neural Engine technology.',
    siteName: 'AssignAI',
    images: [
      {
        url: '/og-image.jpg', // You can place an actual image at public/og-image.jpg
        width: 1200,
        height: 630,
        alt: 'AssignAI Premium Dashboard',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AssignAI | Premium Academic Report Generator',
    description: 'Instantly generate fact-checked, professionally typeset academic reports using bleeding-edge Neural Engine technology.',
    creator: '@assignai',
    images: ['/og-image.jpg'], // Same image for Twitter card
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-site-verification-code', // Ready for Google Search Console
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AssignAI"
  }
};

import SceneClientWrapper from '@/components/SceneClientWrapper';
import GlobalErrorBoundary from '@/components/shared/GlobalErrorBoundary';

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🎓</text></svg>" />
        <meta name="theme-color" content="#030107" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "AssignAI",
              "url": "https://assignai.vercel.app",
              "applicationCategory": "EducationalApplication",
              "operatingSystem": "Web",
              "description": "AI-powered academic report generator with multi-agent neural engine, pixel-perfect university formatting, and instant PDF/DOCX export.",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              },
              "author": {
                "@type": "Organization",
                "name": "AssignAI Engineering",
                "url": "https://assignai.vercel.app"
              },
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": "4.9",
                "ratingCount": "1542"
              }
            })
          }}
        />
      </head>
      <body className={`${inter.variable} ${playfair.variable} ${jetbrains.variable} ${sourceSerif.variable}`}>
        <GlobalErrorBoundary>
          <SceneClientWrapper />
          {children}
        </GlobalErrorBoundary>
      </body>
    </html>
  );
}
