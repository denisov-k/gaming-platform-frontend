import {useEffect, useState} from 'react';

import TransactionsService, { TransactionDto } from '@/services/Transactions'
import {useTranslation} from "react-i18next";
import {ShadowContainer} from "@/ui/shadow-container";
import { cn } from "@/lib/utils";
import {
  appEmptyStateClass,
  appSectionClass,
  appStatusWarningClass,
  appTitleClass,
} from "@/ui/app-styles";

// Reason codes written by the backend and the games. Unknown codes (for
// example ones an admin typed by hand) are shown as they are.
const KNOWN_REASONS = new Set([
  'registration', 'purchase', 'win', 'return', 'rake', 'rakeback', 'agency',
  'transfer', 'task', 'daily_box', 'deposit', 'deposit_wallet', 'deposit_cryptobot', 'deposit_gift', 'deposit_chain',
  'withdraw', 'withdraw_refund', 'deposit_refund',
]);

function formatTransactionReason(transaction: TransactionDto, t: ReturnType<typeof useTranslation>['t']) {
  const { reason } = transaction;

  if (reason === 'transfer') {
    return t(transaction.type === 'increase' ? 'wallet.history.reasons.transfer_in' : 'wallet.history.reasons.transfer_out');
  }

  if (reason === 'withdraw') {
    const method = transaction.reason_data?.method;
    return t(`wallet.history.reasons.withdraw_${method === 'cryptobot' || method === 'gift' || method === 'stars' ? method : 'ton'}`);
  }

  return KNOWN_REASONS.has(reason) ? t(`wallet.history.reasons.${reason}`) : reason;
}

function formatTransactionStatus(status: TransactionDto['status'], t: ReturnType<typeof useTranslation>['t']) {
  switch (status) {
    case 'completed':
      return t('wallet.history.statuses.completed');
    case 'rejected':
      return t('wallet.history.statuses.rejected');
    case 'expired':
      return t('wallet.history.statuses.expired');
    case 'pending':
    default:
      return t('wallet.history.statuses.pending');
  }
}

const STATUS_COLOR_CLASS: Record<TransactionDto['status'], string> = {
  completed: 'text-[var(--color-muted)]',
  pending: 'text-[#f5b400]',
  rejected: 'text-[var(--color-danger)]',
  expired: 'text-[var(--color-danger)]',
};

function formatAmount(transaction: TransactionDto) {
  const amount = Number(transaction.amount).toFixed(2).replace(/\.?0+$/, '');
  return `${transaction.type === 'increase' ? '+' : '−'}${amount} $`;
}

// "21.11, 22:19" this year, "21.11.25, 22:19" for older entries.
function formatTransactionDate(value: string, locale: string) {
  const date = new Date(value);
  const isThisYear = date.getFullYear() === new Date().getFullYear();

  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    ...(isThisYear ? {} : { year: '2-digit' as const }),
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function TransactionsHistory() {
  const { t, i18n } = useTranslation();

  const [transactions, setTransactions] = useState<TransactionDto[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const loadHistory = () => {
      TransactionsService.getHistory().then((history) => {
        // Newest first. The API returns rows in no particular order.
        setTransactions([...history].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() || b.id - a.id));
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
    // As tall as its rows, up to the space available; beyond that the rows
    // scroll inside the card and the column headers stay in place.
    <ShadowContainer
      className="mx-auto flex min-h-0 flex-col"
      innerClassName="min-h-0 flex-1 overflow-hidden"
    >
      <div id="transactions-list" className={`${appSectionClass} min-h-0 flex-1`}>
        <span className={appTitleClass}>{t('wallet.history.title')}</span>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {/* Two lines per entry, as in banking apps: what and how much on
              top, when and status below. Nothing has to be cut off on a
              narrow phone, unlike a four-column table. */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            {errorMessage ? <span className={appStatusWarningClass}>{errorMessage}</span> : null}
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex flex-col gap-0.5 border-b border-[rgba(36,40,46,0.95)] px-1 py-2 last:border-b-0"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 text-sm text-white">{formatTransactionReason(transaction, t)}</span>
                  <span
                    className={cn(
                      'shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums',
                      transaction.type === 'increase' ? 'text-[var(--color-primary)]' : 'text-white'
                    )}
                  >
                    {formatAmount(transaction)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3 text-xs">
                  <span className="text-[var(--color-muted)]">{formatTransactionDate(transaction.createdAt, i18n.language)}</span>
                  <span className={cn('shrink-0 whitespace-nowrap', STATUS_COLOR_CLASS[transaction.status] ?? STATUS_COLOR_CLASS.pending)}>
                    {formatTransactionStatus(transaction.status, t)}
                  </span>
                </div>
              </div>
            ))}
            {!transactions.length && !errorMessage ? <span className={appEmptyStateClass}>{t('wallet.history.empty')}</span> : null}
          </div>
        </div>
      </div>
    </ShadowContainer>
  );
}
