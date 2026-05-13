import { FC, ReactNode } from 'react';
import { cn } from '@/lib/utils';

  interface ShadowContainerProps {
    children: ReactNode;
    className?: string;
    innerClassName?: string;
  }

export const ShadowContainer: FC<ShadowContainerProps> = ({ children, className, innerClassName }) => {
  return <div className={cn('w-full', className)}>
    <div className={cn('flex h-full w-full flex-col items-center overflow-auto rounded-[var(--radius-shell)] border border-[rgba(125,184,211,0.16)] bg-[linear-gradient(180deg,rgba(18,37,53,0.96),rgba(10,21,31,0.98))] px-1.5 py-1.5 shadow-[0_22px_44px_rgba(0,0,0,0.24)] backdrop-blur-sm', innerClassName)}>
      {children}
    </div>
  </div>
};
