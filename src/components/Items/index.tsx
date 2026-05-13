import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import ItemsService, { ItemDto } from '@/services/Items';
import {
  appActionIconButtonClass,
  appKickerClass,
  appMutedPanelClass,
  appSubtitleClass,
} from '@/ui/app-styles';

export function Items() {
  const [items, setItems] = useState<ItemDto[]>([]);

  useEffect(() => {
    ItemsService.getList().then((list) => {
      setItems(list);
    }).catch((error) => {
      console.error('Failed to get items:', error);
      setItems([]);
    });
  }, []);

  return (
    <div className="flex flex-col gap-4 text-white">
      <div className="grid grid-cols-3 gap-2.5">
        {[...Array(9)].map((_item, index) => (
          <div key={index} className="min-h-[116px] rounded-[10px] border border-[rgba(0,0,0,0.82)] bg-[rgba(24,26,30,0.98)] px-3 py-2.5">
            {items[index] ? (
              <div className="flex h-full flex-col gap-2 text-sm">
                <div className="font-semibold text-white">{items[index].name}</div>
                <div className={appKickerClass}>{items[index].rarity}</div>
                <div className={`${appSubtitleClass} mt-auto text-xs`}>{(new Date(items[index].createdAt)).toLocaleString()}</div>
              </div>
            ) : <div className={appMutedPanelClass} />}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-3 px-2">
        <button className={appActionIconButtonClass} type="button" aria-label="Previous page">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button className={appActionIconButtonClass} type="button" aria-label="Next page">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
