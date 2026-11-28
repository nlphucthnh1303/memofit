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
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 pt-6 pb-[calc(var(--mf-bottom-nav-h)+32px)] lg:pb-12">
        <div className="w-full max-w-6xl mx-auto">{children}</div>
      </main>
      <BottomNav />
    </div>
  </div>
);
