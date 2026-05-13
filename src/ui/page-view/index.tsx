import { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';
import {
  appContentWidthClass,
  appPageInsetClass,
  appSectionClass,
} from '@/ui/app-styles';

interface PageViewProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  fullHeight?: boolean;
}

interface PageSectionProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: 'default' | 'plain';
}

export function PageView({
  children,
  className,
  fullHeight = false,
  ...props
}: PageViewProps) {
  return (
    <div
      className={cn(appPageInsetClass, fullHeight && 'flex min-h-0 flex-1 flex-col', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function PageSection({
  children,
  className,
  variant = 'default',
  ...props
}: PageSectionProps) {
  return (
    <div
      className={cn(
        variant === 'default'
          ? appSectionClass
          : `${appContentWidthClass} flex flex-col gap-4 py-4 text-white`,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
