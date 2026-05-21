import '../index.css';
import IntersectObserver from '@/components/common/IntersectObserver';
import Layout from '@/components/common/Layout';
import { Providers } from './Providers';
import { Inter } from 'next/font/google';
import Script from 'next/script';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  title: {
    default: 'HexaCore Classes | Premium Tech Education',
    template: '%s | HexaCore Classes'
  },
  description: 'Premium EdTech platform for dedicated learners. Master programming, ethical hacking, and professional skills with industry experts.',
  keywords: ['HexaCore Classes', 'Online Learning', 'Programming', 'Ethical Hacking', 'Tech Education'],
  authors: [{ name: 'HexaCore Team' }],
  creator: 'HexaCore Classes',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://hexacoreclasses.in',
    siteName: 'HexaCore Classes',
    title: 'HexaCore Classes | Premium Tech Education',
    description: 'Master your future with expert-led courses on HexaCore Classes.',
    images: [{
      url: 'https://hexacoreclasses.in/og-image.jpg',
      width: 1200,
      height: 630,
      alt: 'HexaCore Classes'
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HexaCore Classes | Premium Tech Education',
    description: 'Master your future with expert-led courses on HexaCore Classes.',
    images: ['https://hexacoreclasses.in/twitter-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning={true}>
      <head>
        <link rel="preconnect" href="https://api.hexacoreclasses.in" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://img.youtube.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://api.hexacoreclasses.in" />
      </head>
      <body className="font-sans">
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-ZJSLKJ2P8W"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-ZJSLKJ2P8W');
          `}
        </Script>
        <Providers>
          <IntersectObserver />
          <Layout>
            {children}
          </Layout>
        </Providers>
        <Script id="organization-schema" type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "HexaCore Classes",
            "url": "https://hexacoreclasses.in",
            "logo": "https://hexacoreclasses.in/logo.png",
            "sameAs": [
              "https://twitter.com/hexacore",
              "https://facebook.com/hexacore",
              "https://instagram.com/hexacore"
            ]
          })}
        </Script>
      </body>
    </html>
  );
}
