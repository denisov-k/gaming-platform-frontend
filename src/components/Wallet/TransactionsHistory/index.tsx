import {useEffect, useState} from 'react';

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
      <div id="transactions-list" className="mx-auto flex w-full max-w-[432px] flex-col gap-3 px-4 py-4 text-xs text-[rgb(228,197,153)]">

        <div className="flex flex-row justify-evenly rounded-xl bg-[#06243a] px-3 py-2 [&>div]:w-1/4 [&>div:first-child]:w-[40%] [&>div]:overflow-hidden [&>div]:text-ellipsis [&>div]:whitespace-nowrap [&>div]:font-medium">
          <div>{t('wallet.history.date')}</div>
          <div>{t('wallet.history.amount')}</div>
          <div>{t('wallet.history.reason')}</div>
          <div>{t('wallet.history.status')}</div>
        </div>
        {errorMessage ? <span>{errorMessage}</span> : null}
        {transactions.map((transaction) => (
          <div key={transaction.id} className="flex flex-row justify-evenly rounded-xl bg-[#082032] px-3 py-2 [&>div]:w-1/4 [&>div:first-child]:w-[40%] [&>div]:overflow-hidden [&>div]:text-ellipsis [&>div]:whitespace-nowrap">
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
