import { FC, ReactNode } from 'react';
import { cn } from '@/lib/utils';

  interface ShadowContainerProps {
    children: ReactNode;
    className?: string;
    innerClassName?: string;
  }

export const ShadowContainer: FC<ShadowContainerProps> = ({ children, className, innerClassName }) => {
  return <div className={cn('w-full p-1', className)}>
    <div className={cn('flex h-full w-full flex-col items-center overflow-auto rounded-lg bg-black/40 p-1', innerClassName)}>
      {children}
    </div>
  </div>
};
