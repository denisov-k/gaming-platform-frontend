import {useEffect, useState} from 'react';
import './index.css';

import ServiceTransport from '@/services/Transport'

interface Transaction {
  type: string
  amount: number
  reason: string
  createdAt: string
  executed_at: string
}

interface History {
  data: []
}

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

  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    getHistory().then((history: History) => {
      setTransactions(history.data.reverse());
    })
  }, []);

  return (
    <div className="transactions-list">
      <div className="row header">
        <div>Date</div>
        <div>Amount</div>
        <div>Reason</div>
        <div>Status</div>
      </div>
      {transactions.map((transaction: Transaction, index) => (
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