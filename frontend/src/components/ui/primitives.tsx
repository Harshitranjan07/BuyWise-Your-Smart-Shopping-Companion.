import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary:
        'bg-brand-primary text-white hover:bg-[#1D4ED8] border border-transparent',
      secondary:
        'bg-surface-elevated text-ink-primary hover:bg-surface-border border border-surface-border',
      outline:
        'bg-surface-card text-ink-primary border border-surface-border hover:bg-surface-elevated',
      ghost: 'bg-transparent text-ink-muted hover:text-ink-primary hover:bg-surface-elevated',
      danger: 'bg-red-600 text-white hover:bg-red-700 border border-transparent',
    };
    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'h-8 px-3 text-xs rounded-md',
      md: 'h-9 px-4 text-sm rounded-md',
      lg: 'h-10 px-5 text-sm rounded-lg',
    };
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center gap-1.5 font-medium transition-colors disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-lg border border-surface-border bg-surface-card',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'primary' | 'violet' | 'success' | 'warning' | 'danger' | 'neutral' | 'demo';
}

export function Badge({ tone = 'neutral', className, children, ...props }: BadgeProps) {
  const tones: Record<NonNullable<BadgeProps['tone']>, string> = {
    primary: 'bg-brand-primary/10 text-brand-primary border-brand-primary/25',
    violet: 'bg-brand-violet/10 text-brand-violet border-brand-violet/25',
    success: 'bg-brand-success/10 text-brand-success border-brand-success/25',
    warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25',
    danger: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
    neutral: 'bg-surface-elevated text-ink-muted border-surface-border',
    demo: 'bg-surface-elevated text-ink-muted border-surface-border',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider',
        tones[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'w-full rounded-md border border-surface-border bg-surface-card px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-brand-primary focus:outline-none transition-colors',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';
