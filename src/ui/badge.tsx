import * as React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, className }) => {
  return <span className={cn('bg-[#3A3331] text-[10px] font-bold w-[60px] text-center py-1.5 border-[1px] border-[#605A54] rounded-md mt-2', className)}>{children}</span>;
};
