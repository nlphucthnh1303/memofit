import React from 'react';
import { Check, Lock, Star } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

export type PathNodeState = 'done' | 'current' | 'locked';

export interface PathNodeProps {
  state: PathNodeState;
  offset: number;
  title?: string;
  statusText?: string;
  ariaLabel?: string;
  onSelect?: () => void;
  interactive?: boolean;
}

const nodeStyles: Record<PathNodeState, string> = {
  done: 'bg-brand text-on-brand [--press-edge:var(--mf-brand-edge)]',
  current: 'bg-brand text-on-brand [--press-edge:var(--mf-brand-edge)]',
  locked: 'bg-sunken text-ink-muted [--press-edge:var(--mf-line-strong)] disabled:shadow-[0_4px_0_0_var(--mf-line-strong)]'
};

export const PathNode: React.FC<PathNodeProps> = ({
  state,
  offset,
  title,
  statusText,
  ariaLabel,
  onSelect,
  interactive = true
}) => {
  const reduceMotion = useReducedMotion();
  const icon =
    state === 'done' ? (
      <Check className="w-8 h-8" strokeWidth={3.25} />
    ) : state === 'locked' ? (
      <Lock className="w-7 h-7" strokeWidth={2.5} />
    ) : (
      <Star className="w-8 h-8 fill-current" strokeWidth={2} />
    );

  const nodeClass = `press relative w-[72px] h-[68px] rounded-full flex items-center justify-center ${nodeStyles[state]}`;

  return (
    <div
      className="flex flex-col items-center"
      style={{ transform: `translateX(calc(var(--path-scale, 1) * ${offset}px))` }}
    >
      <div className="relative flex flex-col items-center">
        {state === 'current' && (
          <motion.div
            aria-hidden="true"
            animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-12 z-10 flex flex-col items-center"
          >
            <span className="px-3.5 py-1.5 rounded-xl bg-surface border-2 border-line text-sm font-extrabold text-brand whitespace-nowrap">
              Bắt đầu
            </span>
            <span className="-mt-[7px] w-3 h-3 rotate-45 bg-surface border-r-2 border-b-2 border-line" />
          </motion.div>
        )}
        <div className={state === 'current' ? 'p-[7px] rounded-full border-[5px] border-brand-soft' : ''}>
          {interactive ? (
            <button
              type="button"
              disabled={state === 'locked'}
              onClick={onSelect}
              aria-label={ariaLabel}
              className={nodeClass}
            >
              {icon}
            </button>
          ) : (
            <div aria-hidden="true" className={nodeClass}>
              {icon}
            </div>
          )}
        </div>
      </div>
      {title && (
        <div className="mt-3 w-[240px] text-center">
          <span className={`block text-[15px] leading-snug font-bold ${state === 'locked' ? 'text-ink-soft' : 'text-ink'}`}>
            {title}
          </span>
          {statusText && <span className="block text-[13px] font-medium text-ink-muted mt-0.5">{statusText}</span>}
        </div>
      )}
    </div>
  );
};

const OFFSET_PATTERN = [0, 56, 80, 56, 0, -56, -80, -56];

export const pathOffsetAt = (index: number): number => OFFSET_PATTERN[index % OFFSET_PATTERN.length];
