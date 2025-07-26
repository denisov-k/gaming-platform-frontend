import * as React from 'react';
import { useState, useRef, useEffect } from 'react';
import { Badge } from './badge';
import { ReactSVG } from 'react-svg';
import goldArrow from '@/assets/images/goldArrow.svg';

interface CustomAccordionProps {
  title: string;
  children: React.ReactNode;
  icon?: string;
  className?: string;
}

export const CustomAccordion: React.FC<CustomAccordionProps> = ({ title, children, icon, className }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [height, setHeight] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const toggleAccordion = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    if (contentRef.current) {
      setHeight(isOpen ? contentRef.current.scrollHeight : 0);
    }
  }, [isOpen]);

  return (
    <div className={`w-full ${className}`}>
      <div onClick={toggleAccordion} className='cursor-pointer flex justify-center items-center gap-2'>
        <Badge className='flex text-center justify-center  w-full gap-1'>
          <span className='text-gradient font-bold text-[12px]'>{title}</span>
          <ReactSVG src={icon ?? goldArrow} className={`w-4 h-4 content-center top-1/2 transition-transform duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`} />
        </Badge>
      </div>
      <div ref={contentRef} style={{ height: `${height}px` }} className='overflow-hidden transition-[height] -mt-1 duration-300 ease-in-out w-auto mx-auto'>
        {children}
      </div>
    </div>
  );
};
