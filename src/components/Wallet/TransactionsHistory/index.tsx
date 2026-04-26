import {useEffect, useState} from 'react';
import './index.css';

import TransactionsService, { TransactionDto } from '@/services/Transactions'
import {useTranslation} from "react-i18next";
import {ShadowContainer} from "@/ui/shadow-container";

function formatTransactionStatus(status: TransactionDto['status']) {
  switch (status) {
    case 'completed':
      return 'Completed';
    case 'rejected':
      return 'Rejected';
    case 'pending':
    default:
      return 'Pending moderation';
  }
}

export function TransactionsHistory() {
  const { t } = useTranslation();

  const [transactions, setTransactions] = useState<TransactionDto[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const loadHistory = () => {
      TransactionsService.getHistory().then((history) => {
        setTransactions([...history].reverse());
        setErrorMessage('');
      }).catch((error) => {
        console.error('Failed to get history:', error)
        setTransactions([]);
        setErrorMessage('Failed to load transaction history.');
      });
    };

    loadHistory();

    const handleRefresh = () => {
      loadHistory();
    };

    window.addEventListener('wallet:history-updated', handleRefresh);

    return () => {
      window.removeEventListener('wallet:history-updated', handleRefresh);
    };
  }, []);

  return (
    <ShadowContainer>
      <div id="transactions-list">

        <div className="row header">
          <div>{t('wallet.history.date')}</div>
          <div>{t('wallet.history.amount')}</div>
          <div>{t('wallet.history.reason')}</div>
          <div>{t('wallet.history.status')}</div>
        </div>
        {errorMessage ? <span>{errorMessage}</span> : null}
        {transactions.map((transaction) => (
          <div key={transaction.id} className="row">
            <div>{(new Date(transaction.createdAt)).toLocaleString()}</div>
            <div>{transaction.type === 'increase' ? '+' : '-'}{transaction.amount}</div>
            <div>{transaction.reason}</div>
            <div>{formatTransactionStatus(transaction.status)}</div>
          </div>
        ))}
        {!transactions.length && !errorMessage ? <span>No transactions yet.</span> : null}
      </div>
    </ShadowContainer>
  );
}
