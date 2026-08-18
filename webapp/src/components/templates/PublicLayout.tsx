import React from 'react';
import { cn } from '@/lib/utils';
import { Navbar } from '@/components/organisms/Navbar';
import { Footer } from '@/components/organisms/Footer';

interface PublicLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export const PublicLayout = ({ children, className }: PublicLayoutProps) => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className={cn('flex-1 pt-24 pb-12', className)}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
      </main>
      <Footer />
    </div>
  );
};
