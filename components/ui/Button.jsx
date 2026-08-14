'use client';

import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Button Primitive
 * ----------------
 * Apple-inspired button variants: primary, secondary, glass, ghost.
 */
export function Button({
  children,
  className,
  variant = 'primary', // 'primary' | 'secondary' | 'glass' | 'ghost' | 'danger'
  size = 'md', // 'sm' | 'md' | 'lg' | 'icon'
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  icon: Icon,
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 cursor-pointer select-none text-center';

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-1.5 gap-1.5',
    md: 'text-xs sm:text-sm px-3.5 py-2 gap-2',
    lg: 'text-sm px-5 py-2.5 gap-2.5 shadow-xs',
    icon: 'p-2 rounded-lg',
  };

  const variantClasses = {
    primary:
      'bg-[#0071e3] hover:bg-[#0077ed] text-white shadow-xs focus:ring-2 focus:ring-[#0071e3]/30',
    secondary:
      'bg-[#f5f5f7] hover:bg-[#ebebef] text-[#1d1d1f] border border-black/[0.06]',
    glass:
      'bg-white/80 hover:bg-white text-[#1d1d1f] border border-black/[0.08] backdrop-blur-md shadow-xs',
    ghost:
      'hover:bg-black/[0.04] text-[#6e6e73] hover:text-[#1d1d1f]',
    danger:
      'bg-red-50 hover:bg-red-100/80 text-red-600 border border-red-200/60',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        baseClasses,
        sizeClasses[size] || sizeClasses.md,
        variantClasses[variant] || variantClasses.primary,
        className
      )}
      {...props}
    >
      {loading ? (
        <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
    </button>
  );
}
