import {useEffect, useState} from 'react';
import './index.css';

import ServiceTransport from '@/services/Transport'

interface Item {
  type: string
  amount: number
  reason: string
  createdAt: string
  executed_at: string
}

interface Items {
  data: []
}

async function getItems() {

  const transport = new ServiceTransport();

  try {
    return await transport.request('/transactions/items', {}, "get");
  } catch (error) {
    console.error('Failed to get history:', error)
    return [];
  }
}

export function ItemsForm() {

  const [items, setItems] = useState([]);

  useEffect(() => {
    getItems().then((history: Items) => {
      setItems(history.data.reverse());
    })
  }, []);

  return (
    <div className="items">
      {items.map((transaction: Item, index) => (
        <div key={index} className="row">
          <div>{(new Date(transaction.createdAt)).toLocaleString()}</div>
          <div>{transaction.type === 'increase' ? '+' : '-'}{transaction.amount}</div>
          <div>{transaction.reason}</div>
          <div>{transaction.executed_at ? "Completed" : "In processing" }</div>
        </div>
      ))}
    </div>
  );
}
