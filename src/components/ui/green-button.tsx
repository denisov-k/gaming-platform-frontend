import * as React from 'react';
import { ReactSVG } from 'react-svg';
import { cn } from '@/lib/utils';

interface GreenButtonProps {
  children: React.ReactNode;
  icon?: string;
  onClick?: () => void;
  className?: string;
}

export const GreenButton: React.FC<GreenButtonProps> = ({ children, icon, onClick, className }) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center justify-center content-center gap-2 px-4 py-2 text-sm font-medium text-white border-2 rounded-md transition-colors duration-300',
        'border-[#86CE50] bg-gradient-to-b from-[#22313A] to-[#100E15] hover:opacity-90',
        className
      )}
    >
      <span>{children}</span>
      {icon && <ReactSVG src={icon} className='w-4 h-4 content-center' />}
    </button>
  );
};
