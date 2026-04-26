import { FC, ReactNode, useState } from 'react';
import {ReactSVG} from "react-svg";
import { cn } from '@/lib/utils';

export interface TabItem {
  title: string;
  content: ReactNode;
  icon?: string;
  isAvailable?: boolean;
}

interface TabsProps {
  items: TabItem[];
  defaultIndex?: number;
  onClick?: (index: number) => void;
}

const Tabs: FC<TabsProps> = ({ items, defaultIndex = 0, onClick }) => {
  const [activeIndex, setActiveIndex] = useState(defaultIndex);


  const handleTabClick = (index: number) => {
    // Telegram.WebApp.hapticFeedback.impactOccurred('light');

    setActiveIndex(index);
    if (onClick) {
      onClick(index);
    }
  };

  const tabs = items.filter(item => item.isAvailable === true);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <div className="my-1 flex w-full justify-around gap-2 text-[9px] font-bold uppercase tracking-[0.08em] text-[#3b92bb]">
        {tabs.map((tab, index) => (
          <button key={index}
               type="button"
               onClick={() => handleTabClick(index)}
               className={cn(
                 'flex min-h-[60px] flex-1 cursor-pointer flex-col items-center justify-center rounded-[20px] border border-[#3b92bb] bg-[#082032] px-2 py-2 text-center transition-colors [&_div]:grid [&_div]:h-4 [&_div]:w-4 [&_div]:place-items-center [&_g]:fill-[#3b92bb] [&_path]:fill-[#3b92bb] [&>*]:m-px',
                 activeIndex === index && 'bg-[#3b92bb] text-[#22313A] [&_g]:fill-[#22313A] [&_path]:fill-[#22313A]'
               )}>
            {tab.icon &&
              <ReactSVG src={tab.icon}/>
            }
            <span>{tab.title}</span>
          </button>
        ))}
      </div>
      {tabs[activeIndex]?.content ? <div className='flex-1 overflow-auto'>
        <div className="h-full">
          {tabs[activeIndex]?.content}
        </div>
      </div> : null}
    </div>
  );
};

export {Tabs};
