import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Crorepati — Interactive Television Quiz Show',
  description: 'A television game-show platform with a host-controlled Hot Seat, 20 contestants, verified questions, and two lifelines.',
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
