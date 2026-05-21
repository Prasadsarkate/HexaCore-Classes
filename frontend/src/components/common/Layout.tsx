"use client";

import Navbar from './Navbar';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';

const Footer = dynamic(() => import('./Footer'), {
  ssr: false, // Performance optimization for static export
  loading: () => <div className="h-40 bg-slate-950" />, 
});

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const isAdminPage =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/super-admin') ||
    pathname?.startsWith('/ops-admin');

  if (isAdminPage) {
    return (
      <div className="min-h-screen bg-slate-950 font-sans antialiased">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans antialiased">
      <Navbar />
      <main className="flex-1 overflow-x-hidden pt-4 pb-12">
        <div className="w-full max-w-[1400px] mx-auto px-4 md:px-6">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
