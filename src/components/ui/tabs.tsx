import * as React from 'react';
import { cn } from '@/lib/utils';

export interface TabItem {
  title: string;
  content: React.ReactNode;
}

interface TabsProps {
  items: TabItem[];
  defaultIndex?: number;
  onClick?: (index: number) => void;
  className?: string;
}

const Tabs: React.FC<TabsProps> = ({ items, defaultIndex = 0, className, onClick }) => {
  const [activeIndex, setActiveIndex] = React.useState(defaultIndex);

  const handleTabClick = (index: number) => {
    setActiveIndex(index);
    if (onClick) {
      onClick(index);
    }
  };

  return (
    <div className={cn('w-full', className)}>
      <div className='flex w-full'>
        {items.map((item, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={index}
              onClick={() => handleTabClick(index)}
              className={cn(
                'flex-1 px-4 py-0.5 text-sm font-medium border-2 border-[#9C968A] cursor-pointer transition-colors duration-300',
                isActive ? 'bg-gradient-to-b from-[#FFDE97] to-[#E7A343] border-none' : 'bg-gradient-to-b from-[#22313A] to-[#101415]',
                index === 0 && 'rounded-tl-md rounded-bl-md border-r-0',
                index === items.length - 1 && 'rounded-tr-md rounded-br-md border-l-0',
                'focus:outline-none focus:border-none'
              )}
            >
              <span
                className={cn('block bg-clip-text text-transparent', isActive ? 'bg-gradient-to-b from-[#22313A] to-[#101415]' : 'bg-gradient-to-b from-[#FFDE97] to-[#E7A343]')}
              >
                {item.title}
              </span>
            </button>
          );
        })}
      </div>
      {items[activeIndex]?.content ? <div className='mt-2 p-4 rounded-md'>{items[activeIndex]?.content}</div> : null}
    </div>
  );
};

export { Tabs };
