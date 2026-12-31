import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home, Loader2, X } from 'lucide-react';

/**
 * Shared internal-app UI primitives. These keep every course page on one visual
 * system: the same metric strip, status chips, section shells, and empty states.
 * All colors flow through the theme tokens (surface / border-card / text-*) so
 * light and dark modes both stay intentional.
 */

type Accent = 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'orange';

const ACCENT_TEXT: Record<Accent, string> = {
  blue: 'text-accent-blue',
  green: 'text-success-green',
  amber: 'text-warning-amber',
  red: 'text-error-red',
  purple: 'text-purple-500',
  orange: 'text-warning-amber',
};

const ACCENT_SOFT_BG: Record<Accent, string> = {
  blue: 'tint-accent-blue',
  green: 'tint-emerald-500',
  amber: 'tint-amber-500',
  red: 'tint-rose-500',
  purple: 'tint-purple-500',
  orange: 'tint-orange-500',
};

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

/** Unified Breadcrumbs trail for nested screens */
export function Breadcrumbs({ items, className = '' }: { items: BreadcrumbItem[]; className?: string }) {
  if (!items || items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={`flex items-center gap-1.5 text-xs text-text-secondary ${className}`}>
      <Link
        to="/dashboard"
        className="flex items-center gap-1 hover:text-accent-blue transition-colors py-1 focus-visible:outline-2 focus-visible:outline-accent-blue rounded"
      >
        <Home className="w-3.5 h-3.5" />
        <span className="sr-only">Bosh sahifa</span>
      </Link>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            <ChevronRight className="w-3 h-3 text-text-secondary/50 shrink-0" />
            {isLast || !item.href ? (
              <span className="font-semibold text-text-primary truncate max-w-[200px] sm:max-w-[320px]">
                {item.label}
              </span>
            ) : (
              <Link
                to={item.href}
                className="hover:text-accent-blue transition-colors truncate max-w-[150px] sm:max-w-[220px] focus-visible:outline-2 focus-visible:outline-accent-blue rounded"
              >
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  hint?: string;
  accent?: Accent;
}

/** Compact KPI tile used in the summary strips at the top of list pages. */
export function MetricCard({ icon, label, value, hint, accent = 'blue' }: MetricCardProps) {
  return (
    <div className="bg-surface border border-border-card rounded-lg p-4 flex items-start gap-3 transition-all hover:border-accent-blue/40 ">
      <div
        className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${ACCENT_SOFT_BG[accent]} ${ACCENT_TEXT[accent]}`}
      >
        {icon}
      </div>
      <div className="min-w-0 space-y-0.5">
        <p className="text-sm font-semibold text-text-secondary truncate">
          {label}
        </p>
        <p className="text-3xl font-display font-bold text-text-primary leading-none">{value}</p>
        {hint && <p className="text-sm text-text-secondary truncate">{hint}</p>}
      </div>
    </div>
  );
}

interface SectionCardProps {
  title?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** Larger page section shell with an optional header row. */
export function SectionCard({ title, icon, action, children, className = '' }: SectionCardProps) {
  return (
    <section className={`bg-surface border border-border-card rounded-lg p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {icon && <span className="shrink-0">{icon}</span>}
            {title && (
              <h2 className="font-display font-bold text-base sm:text-lg text-text-primary truncate">
                {title}
              </h2>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

type StatusVariant = 'completed' | 'open' | 'current' | 'locked' | 'strong' | 'mid' | 'low';

const STATUS_STYLES: Record<StatusVariant, string> = {
  completed: 'tint-emerald-500 text-success-green border-emerald-500/20',
  strong: 'tint-emerald-500 text-success-green border-emerald-500/20',
  open: 'tint-accent-blue text-accent-blue border-accent-blue/20',
  current: 'tint-accent-blue text-accent-blue border-accent-blue/20',
  mid: 'tint-amber-500 text-warning-amber border-amber-500/20',
  low: 'tint-rose-500 text-error-red border-rose-500/20',
  locked: 'bg-surface-muted text-text-secondary border-border-card',
};

interface StatusBadgeProps {
  variant: StatusVariant;
  label: string;
  icon?: React.ReactNode;
}

/** Semantic pill (completed / open / locked / strength level). */
export function StatusBadge({ variant, label, icon }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-sm border text-sm font-bold ${STATUS_STYLES[variant]}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {label}
    </span>
  );
}

interface ProgressBarProps {
  value: number; // 0-100
  accent?: Accent;
  className?: string;
  height?: string;
}

const ACCENT_BAR: Record<Accent, string> = {
  blue: 'bg-accent-blue',
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-rose-500',
  purple: 'bg-purple-500',
  orange: 'bg-orange-500',
};

export function ProgressBar({ value, accent = 'blue', className = '', height = 'h-2' }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={`${height} w-full overflow-hidden bg-progress-track ${className}`}>
      <div
        className={`stitch h-full ${ACCENT_BAR[accent]} transition-[width] duration-500`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  accent?: Accent;
  children?: React.ReactNode;
}

/** Empty/zero-data state for pages like the error notebook. */
export function EmptyState({ icon, title, description, accent = 'blue', children }: EmptyStateProps) {
  return (
    <div className="bg-surface border border-border-card rounded-lg px-6 py-12 sm:py-16 text-center">
      <div
        className={`w-16 h-16 mehrob flex items-center justify-center mx-auto pt-2 ${ACCENT_SOFT_BG[accent]} ${ACCENT_TEXT[accent]}`}
      >
        {icon}
      </div>
      <h3 className="mt-5 font-display font-bold text-2xl text-text-primary">{title}</h3>
      {description && (
        <p className="mt-2 text-sm text-text-secondary max-w-md mx-auto leading-relaxed">{description}</p>
      )}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}

interface AppButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export function AppButton({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  className = '',
  disabled,
  ...props
}: AppButtonProps) {
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-4 py-2.5 text-sm rounded-md gap-2',
    lg: 'px-6 py-3.5 text-base rounded-lg gap-2.5',
  };

  const variantStyles = {
    primary:
      'bg-accent-blue text-accent-ink hover:bg-accent-blue/90 border border-transparent',
    secondary:
      'bg-surface-hover text-text-primary hover:bg-surface-muted border border-border-card ',
    outline:
      'bg-transparent text-text-primary hover:bg-surface-hover border border-border-card hover:border-accent-blue/50 ',
    ghost:
      'bg-transparent text-text-secondary hover:text-text-primary hover:bg-surface-hover border border-transparent',
    danger:
      'bg-rose-500 text-white hover:bg-rose-600 border border-transparent',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </button>
  );
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = 'max-w-lg',
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-baxmal-deep/70 animate-fadeIn">
      <div
        className={`bg-surface border border-border-card rounded-lg ${maxWidth} w-full shadow-[0_24px_60px_-20px_rgba(43,6,20,0.55)] overflow-hidden flex flex-col text-left`}
      >
        {(title || description) && (
          <div className="p-6 border-b border-border-card flex items-start justify-between gap-4">
            <div className="space-y-1 min-w-0">
              {title && <h3 className="font-display font-bold text-xl text-text-primary">{title}</h3>}
              {description && <p className="text-xs text-text-secondary leading-relaxed">{description}</p>}
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-text-secondary hover:text-text-primary rounded-lg hover:bg-surface-hover transition-colors"
              aria-label="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="p-6 overflow-y-auto max-h-[70vh]">{children}</div>
        {footer && <div className="p-5 bg-primary-bg border-t border-border-card flex items-center justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
}
