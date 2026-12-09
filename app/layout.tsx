import type { Metadata } from 'next';
import { Playfair_Display, Raleway, Source_Code_Pro } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/components/StoreProvider';
import { ChatConcierge } from '@/components/ChatConcierge';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const raleway = Raleway({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-raleway',
  display: 'swap',
});

const sourceCode = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-source-code',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SÉVRE — Modern Luxury Fashion',
  description:
    'Contemporary menswear and womenswear house dedicated to architectural tailoring and enduring natural fabrics.',
  openGraph: {
    title: 'SÉVRE — Modern Luxury Fashion',
    description:
      'Contemporary menswear and womenswear house dedicated to architectural tailoring and enduring natural fabrics.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SÉVRE — Modern Luxury Fashion',
    description:
      'Contemporary menswear and womenswear house dedicated to architectural tailoring and enduring natural fabrics.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${raleway.variable} ${sourceCode.variable}`}>
      <body
        suppressHydrationWarning
        className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col"
      >
        <StoreProvider>
          {children}
          <ChatConcierge />
        </StoreProvider>
      </body>
    </html>
  );
}
