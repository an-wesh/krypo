import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AI Crypto Screener - GPT-4 Powered Cryptocurrency Analysis',
  description:
    'Get AI-powered cryptocurrency insights, whale tracking, and smart alerts powered by GPT-4',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* ✅ Add Tailwind background + text classes here */}
      <body className={`${inter.className} bg-gray-50 text-gray-900`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
