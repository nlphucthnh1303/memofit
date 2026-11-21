import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { BottomNav } from './BottomNav';

interface AppShellProps {
  children: React.ReactNode;
  onOpenPayment?: () => void;
}

export const AppShell: React.FC<AppShellProps> = ({ children, onOpenPayment }) => {
  return (
    <div className="min-h-screen bg-[#f9fbfa] dark:bg-[#001e2b] text-[#001e2b] dark:text-[#f9fbfa] flex">
      <Sidebar />
      <div className="flex-1 flex flex-col sm:pl-64 min-w-0">
        <Header onOpenPayment={onOpenPayment} />
        <main className="flex-1 p-4 sm:p-6 pb-20 sm:pb-8 max-w-5xl mx-auto w-full">
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
};
