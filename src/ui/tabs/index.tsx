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
    <div className="flex h-full min-h-0 w-full flex-1 flex-col items-stretch">
      <div className={`flex w-full justify-around gap-2 pb-1 text-[var(--color-primary)] ${appMetaCapsClass}`}>
        {tabs.map((tab, index) => (
          <button key={`${tab.title}-${index}`}
               type="button"
               onClick={() => handleTabClick(index)}
               className={cn(
                 appShellButtonClass,
                 appShellButtonIdleClass,
                 // For a mark on a tab (the promo section's box).
                 'relative',
                 '[&>svg]:h-4 [&>svg]:w-4 [&>svg]:shrink-0',
                 activeIndex === index && appShellButtonActiveClass
               )}>
            {tab.icon ?? null}
            <span>{tab.title}</span>
          </button>
        ))}
      </div>
      {/* Every tab is mounted at once and stays mounted; inactive ones are
          only hidden. Their code and data load in the background as soon as
          the page opens, so switching is instant even over a slow network,
          and a tab keeps its state (entered amount, scroll) when you return. */}
      {tabs.map((tab, index) => (
        tab.content ? (
          <div
            key={`${tab.title}-${index}`}
            className={cn('flex min-h-0 w-full flex-1 flex-col gap-2 overflow-auto pt-1', activeIndex !== index && 'hidden')}
          >
            {tab.content}
          </div>
        ) : null
      ))}
    </div>
  );
};

export {Tabs};
