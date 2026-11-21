import React from 'react';

export const LessonFooter: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`sticky bottom-0 z-10 -mx-4 sm:-mx-6 mt-auto px-4 sm:px-6 pt-4 pb-5 sm:pb-6 bg-ground border-t-2 border-line ${className}`}>
    {children}
  </div>
);

export const StepHeading: React.FC<{ context: string; title: string; aside?: React.ReactNode }> = ({ context, title, aside }) => (
  <div className="flex items-start justify-between gap-3">
    <div className="min-w-0">
      <p className="text-sm font-bold text-brand">{context}</p>
      <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink leading-tight">{title}</h2>
    </div>
    {aside}
  </div>
);
