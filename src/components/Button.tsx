import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

type Variant = 'primary' | 'secondary' | 'dark' | 'light' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-[#586BB0] text-white hover:bg-[#435494] border border-transparent shadow-xs',
  secondary:
    'bg-transparent text-[#111418] border border-[#111418]/35 hover:border-[#111418] hover:bg-[#111418]/5',
  dark:
    'bg-[#111418] text-[#FAFAF8] hover:bg-[#1B1F26] border border-transparent shadow-xs',
  light:
    'bg-[#FAFAF8] text-[#111418] hover:bg-white border border-transparent shadow-xs',
  ghost:
    'bg-transparent text-[#586BB0] hover:text-[#435494] hover:bg-[#EEF0F7] border border-transparent',
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'min-h-[40px] px-4 py-2 text-sm',
  md: 'min-h-[44px] px-5 py-2.5 text-sm sm:text-[15px]',
  lg: 'min-h-[48px] px-6 py-3 text-[15px] sm:text-base',
};

function getButtonClasses(variant: Variant, size: Size, className: string) {
  return [
    'inline-flex items-center justify-center gap-2 font-semibold rounded-full transition-all duration-200 cursor-pointer hover:-translate-y-0.5',
    'active:translate-y-[1px] disabled:opacity-60 disabled:cursor-not-allowed',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...props
}: BaseProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={getButtonClasses(variant, size, className)} {...props}>
      {children}
    </button>
  );
}

export function LinkButton({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: BaseProps & LinkProps) {
  return (
    <Link className={getButtonClasses(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}

export function ExternalLinkButton({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: BaseProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={getButtonClasses(variant, size, className)} {...props}>
      {children}
    </a>
  );
}
