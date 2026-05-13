import {useEffect, useState} from 'react';

import TransactionsService, { TransactionDto } from '@/services/Transactions'
import {useTranslation} from "react-i18next";
import {ShadowContainer} from "@/ui/shadow-container";
import {
  appEmptyStateClass,
  appSectionClass,
  appStatusWarningClass,
  appTableHeaderClass,
  appTableRowClass,
  appTitleClass,
} from "@/ui/app-styles";

function formatTransactionStatus(status: TransactionDto['status'], t: ReturnType<typeof useTranslation>['t']) {
  switch (status) {
    case 'completed':
      return t('wallet.history.statuses.completed');
    case 'rejected':
      return t('wallet.history.statuses.rejected');
    case 'pending':
    default:
      return t('wallet.history.statuses.pending');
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
        setErrorMessage(t('wallet.history.errors.load_failed'));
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
  }, [t]);

  return (
    <ShadowContainer
      className="mx-auto flex h-full min-h-0 flex-1"
      innerClassName="min-h-0 overflow-hidden"
    >
      <div id="transactions-list" className={`${appSectionClass} min-h-0 flex-1`}>
        <span className={appTitleClass}>{t('wallet.history.title')}</span>

        <div className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden">
          <div className={appTableHeaderClass}>
            <div>{t('wallet.history.date')}</div>
            <div>{t('wallet.history.amount')}</div>
            <div>{t('wallet.history.reason')}</div>
            <div>{t('wallet.history.status')}</div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {errorMessage ? <span className={appStatusWarningClass}>{errorMessage}</span> : null}
            {transactions.map((transaction) => (
              <div key={transaction.id} className={`${appTableRowClass} ${transaction.status === 'completed' ? 'text-[var(--color-primary)]' : ''}`}>
                <div>{(new Date(transaction.createdAt)).toLocaleString()}</div>
                <div>{transaction.type === 'increase' ? '+' : '-'}{transaction.amount}</div>
                <div>{transaction.reason}</div>
                <div>{formatTransactionStatus(transaction.status, t)}</div>
              </div>
            ))}
            {!transactions.length && !errorMessage ? <span className={appEmptyStateClass}>{t('wallet.history.empty')}</span> : null}
          </div>
        </div>
      </div>
    </ShadowContainer>
  );
}
