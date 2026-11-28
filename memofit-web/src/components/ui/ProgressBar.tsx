import React from 'react';
import { Progress } from './progress';
import { cn } from 'cn';

export interface ProgressBarProps {
  value: number;
  tone?: 'brand' | 'accent' | 'primary';
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

const heights = { sm: '[&_[data-slot=progress-track]]:h-2', md: '[&_[data-slot=progress-track]]:h-3', lg: '[&_[data-slot=progress-track]]:h-4' };
const tones = {
  primary: '[&_[data-slot=progress-indicator]]:bg-primary',
  brand: '[&_[data-slot=progress-indicator]]:bg-brand',
  accent: '[&_[data-slot=progress-indicator]]:bg-accent'
};

export const ProgressBar: React.FC<ProgressBarProps> = ({ value, tone = 'primary', size = 'md', label, className = '' }) => {
  const clamped = Math.max(0, Math.min(100, value));
  return <Progress value={clamped} aria-label={label} className={cn(heights[size], tones[tone], className)} />;
};
