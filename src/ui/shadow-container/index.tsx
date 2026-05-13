import { FC, ReactNode } from 'react';
import { cn } from '@/lib/utils';

  interface ShadowContainerProps {
    children: ReactNode;
    className?: string;
    innerClassName?: string;
  }

export const ShadowContainer: FC<ShadowContainerProps> = ({ children, className, innerClassName }) => {
  return <div className={cn('w-full', className)}>
    <div className={cn('flex h-full w-full flex-col items-center overflow-auto rounded-[12px] border border-[rgba(0,0,0,0.82)] bg-[rgba(28,31,35,0.97)] px-1 py-1 shadow-[0_8px_18px_rgba(0,0,0,0.12)]', innerClassName)}>
      {children}
    </div>
  </div>
};
