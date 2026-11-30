import React from 'react';
import { useLocation } from 'react-router-dom';
import { PageTransition3D } from '../ui/Motion3D';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function AppShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-surface-bg text-ink-primary">
      <Navbar />
      <main className="flex-1">
        <PageTransition3D routeKey={location.pathname}>{children}</PageTransition3D>
      </main>
      <Footer />
    </div>
  );
}
