// @ts-ignore
import Config from "@/services/Config";
import {useEffect, useState} from 'react';
import './index.css';

import ServiceTransport from '@/services/Transport'

async function getHistory() {

  const transport = new ServiceTransport();

  try {
    return await transport.request('/transactions/history', {}, "get");
  } catch (error) {
    console.error('Failed to get history:', error)
    return [];
  }
}

export function TransactionsHistory() {

  let [transactions, setTransactions] = useState([]);

  useEffect(() => {
    getHistory().then((history: any[]) => {
      setTransactions(history.data.reverse());
    })
  }, []);

  return (
    <div className="transactions-list m-2">
      <div className="row header">
        <div>Date</div>
        <div>Amount</div>
        <div>Type</div>
        <div>Reason</div>
        <div>Executed</div>
      </div>
      {transactions.map((transaction, index) => (
        <div key={index} className="row">
          <div>{transaction.createdAt}</div>
          <div>{transaction.amount}</div>
          <div>{transaction.type}</div>
          <div>{transaction.reason}</div>
          <div>{transaction.executed_at ? 1 : 0 }</div>
        </div>
      ))}
    </div>
  );
}