import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { BottomNav } from './BottomNav';

interface AppShellProps {
  children: React.ReactNode;
  onOpenPayment?: () => void;
}

export const AppShell: React.FC<AppShellProps> = ({ children, onOpenPayment }) => (
  <div className="min-h-dvh bg-ground text-ink">
    <Sidebar />
    <div className="lg:pl-64 min-w-0 flex flex-col min-h-dvh">
      <Header onOpenPayment={onOpenPayment} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8 pb-[calc(var(--mf-bottom-nav-h)+40px)] lg:pb-16">
        {children}
      </main>
      <BottomNav />
    </div>
  </div>
);
