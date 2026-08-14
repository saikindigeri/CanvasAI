'use client';

import React from 'react';
import { cn } from '@/lib/utils';

// Glass surface card component
export function GlassPanel({
  children,
  className,
  variant = 'default',
  as: Component = 'div',
  ...props
}) {
  const variantClasses = {
    default: 'glass-panel rounded-2xl p-5',
    floating: 'glass-floating rounded-2xl p-2.5',
    pill: 'glass-pill rounded-full px-3.5 py-1.5',
  };

  return (
    <Component
      className={cn(
        'transition-all duration-200',
        variantClasses[variant] || variantClasses.default,
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
