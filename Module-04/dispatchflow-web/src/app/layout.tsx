import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DispatchFlow Dashboard',
  description: 'AI-powered delivery & field dispatch operations dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased">{children}</body>
    </html>
  );
}
