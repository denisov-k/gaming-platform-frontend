import {useEffect, useState} from 'react';
import './index.css';

import ItemsService, { ItemDto } from '@/services/Items'
import {ReactSVG} from "react-svg";

import arrowLeftIcon from "@/assets/images/items/arrow-left.svg";
import arrowRightIcon from "@/assets/images/items/arrow-right.svg";

export function Items() {

  const [items, setItems] = useState<ItemDto[]>([]);

  useEffect(() => {
    ItemsService.getList().then((list) => {
      setItems(list);
    }).catch((error) => {
      console.error('Failed to get items:', error)
      setItems([]);
    })
  }, []);

  return (
    <div className="items">
      <div className="grid">
       {[...Array(9)].map((_item, index) =>
          (
            <div key={index} className="cell">
              {
                items[index] && (
                  <div className="item">
                    <div>{items[index].name}</div>
                    <div>{items[index].rarity}</div>
                    <div>{(new Date(items[index].createdAt)).toLocaleString()}</div>
                  </div>
                )
              }
            </div>
          )
        )}
      </div>
      <div className="navigator">
        <ReactSVG src={arrowLeftIcon} className="button" title="Предыдущая страница" />
        <ReactSVG src={arrowRightIcon} className="button" title="Следующая страница" />
      </div>
    </div>
  );
}
