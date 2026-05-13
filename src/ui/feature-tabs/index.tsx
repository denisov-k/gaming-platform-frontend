import { ReactNode, Suspense } from 'react';

import { Tabs, TabItem } from '@/ui/tabs';

export interface FeatureTabItem extends Omit<TabItem, 'content'> {
  content: ReactNode;
}

interface FeatureTabsProps {
  items: FeatureTabItem[];
  fallback: ReactNode;
  defaultIndex?: number;
  onClick?: (index: number) => void;
}

function withLazyContent(content: ReactNode, fallback: ReactNode) {
  return <Suspense fallback={fallback}>{content}</Suspense>;
}

export function FeatureTabs({
  items,
  fallback,
  defaultIndex = 0,
  onClick,
}: FeatureTabsProps) {
  const tabs: TabItem[] = items.map((item) => ({
    ...item,
    content: withLazyContent(item.content, fallback),
  }));

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col">
      <Tabs items={tabs} defaultIndex={defaultIndex} onClick={onClick} />
    </div>
  );
}
