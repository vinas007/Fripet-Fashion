import React from 'react';
import { cn } from '../../lib/utils';

interface BadgeProps {
  variant?: 'default' | 'gold' | 'dark' | 'success' | 'warning' | 'error';
  children: React.ReactNode;
  className?: string;
}

const variantStyles = {
  default: 'bg-neutral-100 text-neutral-700 border-neutral-200',
  gold: 'bg-gold-500/10 text-gold-700 border-gold-500/20',
  dark: 'bg-neutral-900 text-white',
  success: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20',
  warning: 'bg-amber-500/10 text-amber-700 border-amber-500/20',
  error: 'bg-red-500/10 text-red-700 border-red-500/20',
};

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1',
        'text-xs font-medium tracking-wide uppercase',
        'border rounded-full',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

interface TagProps {
  children: React.ReactNode;
  onRemove?: () => void;
  className?: string;
}

export function Tag({ children, onRemove, className }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-3 py-1',
        'text-sm bg-neutral-100 text-neutral-700',
        'rounded-full',
        className
      )}
    >
      {children}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-1 hover:text-neutral-900 transition-colors"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </span>
  );
}
