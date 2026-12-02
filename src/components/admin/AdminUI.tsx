import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export function AdminPageHeader({
  title,
  subtitle,
  breadcrumbs,
  actions,
}: {
  title: string;
  subtitle?: string;
  breadcrumbs?: { label: string; path?: string }[];
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1.5 mb-4 text-xs text-neutral-500">
          {breadcrumbs.map((bc, i) => (
            <React.Fragment key={i}>
              {bc.path ? (
                <Link to={bc.path} className="hover:text-gold-500 transition-colors">
                  {bc.label}
                </Link>
              ) : (
                <span className="text-neutral-400">{bc.label}</span>
              )}
              {i < breadcrumbs.length - 1 && <ChevronRight className="w-3 h-3 text-neutral-600" />}
            </React.Fragment>
          ))}
        </nav>
      )}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-white tracking-tight">
            {title}
          </h1>
          {subtitle && <p className="text-sm text-neutral-500 mt-1.5">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-3 flex-shrink-0">{actions}</div>}
      </div>
    </div>
  );
}

export function AdminCard({
  children,
  className,
  hover = false,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div
      className={cn(
        'bg-neutral-900 rounded-2xl border border-neutral-800/60',
        'transition-all duration-500 ease-out',
        hover && 'hover:border-neutral-700 hover:shadow-soft-lg',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function AdminSectionTitle({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-5">
      <h2 className="font-display text-lg font-semibold text-white tracking-tight">{children}</h2>
      {action}
    </div>
  );
}

export function AdminStatCard({
  label,
  value,
  icon: Icon,
  accent = 'gold',
  delay = 0,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  accent?: 'gold' | 'blue' | 'green' | 'purple' | 'neutral';
  delay?: number;
}) {
  const accentMap = {
    gold: 'text-gold-500 bg-gold-500/10',
    blue: 'text-blue-400 bg-blue-500/10',
    green: 'text-emerald-400 bg-emerald-500/10',
    purple: 'text-purple-400 bg-purple-500/10',
    neutral: 'text-neutral-400 bg-neutral-500/10',
  };

  return (
    <div
      className="bg-neutral-900 rounded-2xl border border-neutral-800/60 p-5 transition-all duration-500 hover:border-neutral-700 hover:-translate-y-0.5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', accentMap[accent])}>
          <Icon className="w-5 h-5" strokeWidth={1.5} />
        </div>
      </div>
      <p className="text-3xl font-display font-semibold text-white tabular-nums">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
      <p className="text-xs text-neutral-500 mt-1 tracking-wide uppercase">{label}</p>
    </div>
  );
}

export function AdminEmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-neutral-900 rounded-2xl border border-neutral-800/60 p-12 text-center">
      <div className="w-16 h-16 rounded-2xl bg-neutral-800/50 flex items-center justify-center mx-auto mb-5">
        <Icon className="w-8 h-8 text-neutral-600" strokeWidth={1} />
      </div>
      <h3 className="font-display text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-neutral-500 max-w-sm mx-auto mb-6">{description}</p>
      {action}
    </div>
  );
}

export function AdminLoading() {
  return (
    <div className="flex justify-center py-24">
      <div className="animate-spin w-8 h-8 border-2 border-neutral-700 border-t-gold-500 rounded-full" />
    </div>
  );
}

export function AdminSpinner({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const sz = size === 'sm' ? 'w-4 h-4 border-neutral-600' : 'w-6 h-6 border-neutral-600';
  return (
    <div className={cn('animate-spin border-2 border-t-gold-500 rounded-full', sz)} />
  );
}
