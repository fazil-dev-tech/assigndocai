import { Inter, Playfair_Display, JetBrains_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-ui",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-report",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata = {
  metadataBase: new URL('https://assignai.com'),
  title: {
    default: "AssignAI | Premium Academic Report Generator",
    template: "%s | AssignAI"
  },
  description: "Generate professional, AI-powered academic reports with pixel-perfect SIT VTU formatting. Powered by NVIDIA Llama 3 and AssignAI Engine, grounded in real facts.",
  keywords: ["assignment generator", "academic report", "AI", "SIT VTU", "NVIDIA Llama 3", "student tools", "education AI"],
  authors: [{ name: 'AssignAI Engineering' }],
  creator: 'AssignAI',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://assignai.com',
    title: 'AssignAI | The Future of Academic Reports',
    description: 'Instantly generate fact-checked, professionally typeset academic reports using bleeding-edge Neural Engine technology.',
    siteName: 'AssignAI'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AssignAI | Premium Academic Report Generator',
    description: 'Instantly generate fact-checked, professionally typeset academic reports using bleeding-edge Neural Engine technology.',
    creator: '@assignai'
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
              "@type": "SoftwareApplication",
              "name": "AssignAI",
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
                "name": "AssignAI Engineering"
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
