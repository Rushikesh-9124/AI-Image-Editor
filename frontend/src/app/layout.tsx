import type { Metadata } from 'next';
import { Playfair_Display, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PRISMA · AI Image Style Transfer',
  description: 'Transform your images with world-class AI art styles — Ghibli, Pixar, Anime, Cyberpunk, and more.',
  keywords: ['AI image editor', 'style transfer', 'Ghibli art', 'Pixar style', 'image transformation'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-ink-950 text-white font-body antialiased">
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#15153a',
              color: '#fff',
              border: '1px solid rgba(0,245,255,0.2)',
              fontFamily: 'var(--font-body)',
            },
            success: { iconTheme: { primary: '#00f5ff', secondary: '#15153a' } },
            error: { iconTheme: { primary: '#ff2d78', secondary: '#15153a' } },
          }}
        />
        {children}
      </body>
    </html>
  );
}
