import { FC, ReactNode, useState } from 'react';
import { cn } from '@/lib/utils';
import { appMetaCapsClass, appShellButtonActiveClass, appShellButtonClass, appShellButtonIdleClass } from "@/ui/app-styles";

export interface TabItem {
  title: string;
  content: ReactNode;
  icon?: ReactNode;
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
    <div className="flex h-full w-full flex-col items-stretch">
      <div className={`flex w-full justify-around gap-2 pb-1 text-[var(--color-primary)] ${appMetaCapsClass}`}>
        {tabs.map((tab, index) => (
          <button key={`${tab.title}-${index}`}
               type="button"
               onClick={() => handleTabClick(index)}
               className={cn(
                 appShellButtonClass,
                 appShellButtonIdleClass,
                 '[&>svg]:h-4 [&>svg]:w-4 [&>svg]:shrink-0',
                 activeIndex === index && appShellButtonActiveClass
               )}>
            {tab.icon ?? null}
            <span>{tab.title}</span>
          </button>
        ))}
      </div>
      {tabs[activeIndex]?.content ? <div className='flex-1 w-full overflow-auto pt-1'>
        <div className="h-full w-full">
          {tabs[activeIndex]?.content}
        </div>
      </div> : null}
    </div>
  );
};

export {Tabs};
