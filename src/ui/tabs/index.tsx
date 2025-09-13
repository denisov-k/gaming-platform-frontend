import * as React from 'react';
import {ReactSVG} from "react-svg";

import './index.css';

export interface TabItem {
  title: string;
  content: React.ReactNode;
  icon?: string;
}

interface TabsProps {
  items: TabItem[];
  defaultIndex?: number;
  onClick?: (index: number) => void;
}

const Tabs: React.FC<TabsProps> = ({ items, defaultIndex = 0, onClick }) => {
  const [activeIndex, setActiveIndex] = React.useState(defaultIndex);


  const handleTabClick = (index: number) => {
    // @ts-ignore
    Telegram.WebApp.HapticFeedback.notificationOccurred("success");

    setActiveIndex(index);
    if (onClick) {
      onClick(index);
    }
  };

  return (
    <div className="tabs-with-container">
      <div className="tabs">
        {items.map((item, index) => (
          <div key={index}
               onClick={() => handleTabClick(index)}
               className={activeIndex === index ? 'selected' : ''}>
            {item.icon &&
              <ReactSVG src={item.icon}/>
            }
            <span>{item.title}</span>
          </div>
        ))}
      </div>
      {items[activeIndex]?.content ? <div className='container'>
        <div className="inner">
          {items[activeIndex]?.content}
        </div>
      </div> : null}
    </div>
  );
};

export {Tabs};
