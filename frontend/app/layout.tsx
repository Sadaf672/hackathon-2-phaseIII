import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import AuthProviderWrapper from '@/components/AuthProviderWrapper';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Hackathon II Todo App',
  description: 'A modern multi-user todo application',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProviderWrapper>
          <div className="min-h-screen bg-gray-50">
            {children}
          </div>
        </AuthProviderWrapper>
      </body>
    </html>
  );
}