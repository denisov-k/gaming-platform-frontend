import { useEffect, useState } from 'react';
import { ReactSVG } from 'react-svg';

import ItemsService, { ItemDto } from '@/services/Items';

import arrowLeftIcon from '@/assets/images/items/arrow-left.svg';
import arrowRightIcon from '@/assets/images/items/arrow-right.svg';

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
      <div className="grid grid-cols-3 gap-3">
        {[...Array(9)].map((_item, index) => (
          <div key={index} className="min-h-[120px] rounded-2xl border border-dashed border-[#1f536f] bg-[#082032] px-4 py-3">
            {items[index] ? (
              <div className="flex h-full flex-col gap-2 text-sm">
                <div>{items[index].name}</div>
                <div className="text-[#ffd166]">{items[index].rarity}</div>
                <div className="text-xs text-[#9cc8de]">{(new Date(items[index].createdAt)).toLocaleString()}</div>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-4 px-4">
        <ReactSVG src={arrowLeftIcon} className="h-10 w-10 rounded-full bg-[#082032] p-2" title="Previous page" />
        <ReactSVG src={arrowRightIcon} className="h-10 w-10 rounded-full bg-[#082032] p-2" title="Next page" />
      </div>
    </div>
  );
}
