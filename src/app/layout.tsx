import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Crorepati — Interactive Television Quiz Show',
  description: 'A complete television game-show platform with synchronized Host & Guest interfaces, Fastest Finger First, 20 contestants, and verified question sets.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-[#020617] text-white">
        {children}
      </body>
    </html>
  );
}
