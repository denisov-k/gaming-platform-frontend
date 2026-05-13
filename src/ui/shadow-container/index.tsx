import { FC, ReactNode } from 'react';
import { cn } from '@/lib/utils';

  interface ShadowContainerProps {
    children: ReactNode;
    className?: string;
    innerClassName?: string;
  }

export const ShadowContainer: FC<ShadowContainerProps> = ({ children, className, innerClassName }) => {
  return <div className={cn('w-full', className)}>
    <div className={cn('flex h-full w-full flex-col items-center overflow-auto rounded-[var(--radius-shell)] border border-[rgba(0,0,0,0.85)] bg-[rgba(29,32,36,0.98)] px-1.5 py-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.18)]', innerClassName)}>
      {children}
    </div>
  </div>
};
