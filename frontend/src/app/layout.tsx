import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'Resume Analyzer & Interview Prep',
  description: 'ATS, Aptitude, Technical, Communication, HR practice platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <Toaster position="top-right" />
        <div className="max-w-6xl mx-auto p-4">{children}</div>
      </body>
    </html>
  );
}
