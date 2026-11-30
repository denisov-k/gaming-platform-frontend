import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/hooks/use-auth';
import AdminService, { type AdminWithdrawal, type PayoutCheck, type WithdrawalStatus } from '@/services/Admin';
import { isApiError } from '@/services/ApiError';
import { UserRole } from '@/types';
import {
  appEmptyStateClass,
  appHintTextClass,
  appSectionClass,
  appSegmentButtonClassName,
  appSegmentedClass,
  appStatusSuccessClass,
  appStatusWarningClass,
  appTitleClass,
} from '@/ui/app-styles';

const STATUSES: WithdrawalStatus[] = ['pending', 'processing', 'completed', 'rejected'];
// A destructive button asks for a second tap within this time.
const CONFIRM_WINDOW_MS = 4000;

function shorten(value: string) {
  return value.length <= 14 ? value : `${value.slice(0, 6)}…${value.slice(-6)}`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

// A button that needs a second tap to act: Telegram's webview does not
// reliably show window.confirm.
function ConfirmButton({ label, confirmLabel, tone, disabled, onConfirm }: {
  label: string;
  confirmLabel: string;
  tone: 'primary' | 'danger' | 'neutral';
  disabled?: boolean;
  onConfirm: () => void;
}) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const tones = {
    primary: 'border-[var(--color-primary)] text-[var(--color-primary)]',
    danger: 'border-[rgba(255,92,116,0.6)] text-[rgb(255,120,140)]',
    neutral: 'border-[rgba(255,255,255,0.18)] text-[var(--color-text)]',
  };

  return (
    <button
      type="button"
      disabled={disabled}
      className={`w-full rounded-[8px] border px-2 py-2 text-sm font-semibold transition disabled:opacity-40 ${tones[tone]} ${armed ? 'bg-[rgba(255,255,255,0.08)]' : ''}`}
      onClick={() => {
        if (!armed) {
          setArmed(true);
          timer.current = window.setTimeout(() => setArmed(false), CONFIRM_WINDOW_MS);
          return;
        }

        window.clearTimeout(timer.current);
        setArmed(false);
        onConfirm();
      }}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}

function Destination({ item }: { item: AdminWithdrawal }) {
  const { t } = useTranslation();

  if (item.method === 'ton') {
    return <span title={item.payout_address ?? ''}>TON → <span className="break-all">{item.payout_address ? shorten(item.payout_address) : '—'}</span></span>;
  }

  if (item.method === 'stars') {
    return <span>{t('admin.withdrawals.stars', { stars: item.stars ?? '—', username: item.stars_username ?? '—' })} · Telegram {item.user?.telegram_id ?? '—'}</span>;
  }

  if (item.method === 'cryptobot') {
    return <span>Crypto Bot ({item.payout_asset ?? 'USDT'}) → Telegram {item.user?.telegram_id ?? '—'}</span>;
  }

  return (
    <span>
      {t('admin.withdrawals.gift')}: {item.gift_emoji ?? ''} {item.gift_name ?? ''} → Telegram {item.user?.telegram_id ?? '—'}
      {item.prize ? (
        <span className="block font-semibold text-[var(--color-warning,#f5b400)]">
          {t('admin.withdrawals.prize')}
        </span>
      ) : null}
      {item.gift_source === 'market' && item.market_max_stars ? (
        <span className="block text-[var(--color-muted)]">
          {t('admin.withdrawals.market', { floor: item.market_floor_stars ?? '—', max: item.market_max_stars })}
        </span>
      ) : null}
      {item.payout_source ? (
        <span className="block text-[var(--color-muted)]">
          {t(`admin.withdrawals.delivered_${item.payout_source}`, { gift: item.payout_gift_name ?? '', stars: item.payout_stars ?? 0 })}
        </span>
      ) : null}
    </span>
  );
}

export default function AdminWithdrawals() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [status, setStatus] = useState<WithdrawalStatus>('pending');
  const [items, setItems] = useState<AdminWithdrawal[]>([]);
  const [counts, setCounts] = useState<Partial<Record<WithdrawalStatus, number>>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [checks, setChecks] = useState<Record<number, PayoutCheck>>({});
  const [message, setMessage] = useState<{ tone: 'success' | 'warning'; text: string } | null>(null);

  const isAdmin = user?.role === UserRole.Admin;

  const load = useCallback(async (nextStatus: WithdrawalStatus) => {
    setIsLoading(true);

    try {
      const response = await AdminService.listWithdrawals(nextStatus);
      setItems(response.items);
      setCounts(response.counts);
    } catch (error) {
      setMessage({ tone: 'warning', text: isApiError(error) ? error.message : t('admin.withdrawals.load_failed') });
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (isAdmin) {
      void load(status);
    }
  }, [isAdmin, load, status]);

  // Runs an action on one request, shows its outcome and reloads the list.
  const act = async (id: number, action: () => Promise<unknown>, successText: string) => {
    setBusyId(id);
    setMessage(null);

    try {
      await action();
      setMessage({ tone: 'success', text: successText });
    } catch (error) {
      setMessage({ tone: 'warning', text: `#${id}: ${isApiError(error) ? error.message : t('admin.withdrawals.action_failed')}` });
    } finally {
      setBusyId(null);
      void load(status);
    }
  };

  const checkPayout = async (id: number) => {
    setBusyId(id);

    try {
      const result = await AdminService.check(id);
      setChecks((current) => ({ ...current, [id]: result }));
    } catch (error) {
      setMessage({ tone: 'warning', text: `#${id}: ${isApiError(error) ? error.message : t('admin.withdrawals.action_failed')}` });
    } finally {
      setBusyId(null);
    }
  };

  if (!isAdmin) {
    return (
      <div className={appSectionClass}>
        <div className={appEmptyStateClass}>{t('admin.forbidden')}</div>
      </div>
    );
  }

  return (
    <div className={appSectionClass}>
      <span className={appTitleClass}>{t('admin.withdrawals.title')}</span>

      <div className={`${appSegmentedClass} grid-cols-2`}>
        {STATUSES.map((item) => (
          <button
            key={item}
            type="button"
            className={appSegmentButtonClassName(status === item)}
            onClick={() => {
              setMessage(null);
              setStatus(item);
            }}
          >
            <span className="whitespace-nowrap">
              {t(`admin.withdrawals.statuses.${item}`)}
              {counts[item] ? <span className="ml-1.5 text-[var(--color-muted)]">{counts[item]}</span> : null}
            </span>
          </button>
        ))}
      </div>

      {status === 'processing' ? (
        <p className={appHintTextClass}>{t('admin.withdrawals.processing_hint')}</p>
      ) : null}

      {message ? (
        <div className={message.tone === 'success' ? appStatusSuccessClass : appStatusWarningClass}>{message.text}</div>
      ) : null}

      {isLoading && items.length === 0 ? (
        <div className={appEmptyStateClass}>{t('admin.withdrawals.loading')}</div>
      ) : items.length === 0 ? (
        <div className={appEmptyStateClass}>{t('admin.withdrawals.empty')}</div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {items.map((item) => {
            const check = checks[item.id];
            const isBusy = busyId === item.id;

            return (
              <div key={item.id} className="flex flex-col gap-2 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-3 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold text-white">#{item.id} · {item.amount.toFixed(2)} $</span>
                  <span className="text-xs text-[var(--color-muted)]">{formatDate(item.created_at)}</span>
                </div>
                <div className="text-[var(--color-text)]">
                  {item.user ? `${item.user.name || item.user.email || '—'} · ID ${item.user.id}` : '—'}
                </div>
                <div className="break-words text-[var(--color-text)]"><Destination item={item} /></div>
                {item.payout_amount !== null ? (
                  <div className="text-[var(--color-muted)]">{t('admin.withdrawals.paid', { amount: item.payout_amount, currency: item.payout_currency ?? '' })}</div>
                ) : null}
                {item.payout_error ? (
                  <div className="text-[rgb(255,120,140)]">{t('admin.withdrawals.error', { error: item.payout_error })}</div>
                ) : null}
                {check ? (
                  <div className="text-[var(--color-text)]">
                    {check.found === null
                      ? t('admin.withdrawals.check_manual')
                      : check.found
                        ? t('admin.withdrawals.check_found')
                        : t('admin.withdrawals.check_not_found')}
                  </div>
                ) : null}

                {item.status === 'pending' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <ConfirmButton
                      tone="primary"
                      disabled={isBusy}
                      label={isBusy ? t('admin.withdrawals.sending') : t('admin.withdrawals.approve')}
                      confirmLabel={t('admin.withdrawals.approve_confirm')}
                      onConfirm={() => void act(item.id, () => AdminService.approve(item.id), t('admin.withdrawals.approved', { id: item.id }))}
                    />
                    <ConfirmButton
                      tone="danger"
                      disabled={isBusy}
                      label={t('admin.withdrawals.reject')}
                      confirmLabel={t('admin.withdrawals.reject_confirm')}
                      onConfirm={() => void act(item.id, () => AdminService.reject(item.id), t('admin.withdrawals.rejected', { id: item.id }))}
                    />
                  </div>
                ) : null}

                {item.status === 'processing' ? (
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      className="w-full rounded-[8px] border border-[rgba(255,255,255,0.18)] px-2 py-2 text-sm font-semibold text-[var(--color-text)] disabled:opacity-40"
                      onClick={() => void checkPayout(item.id)}
                    >
                      {t('admin.withdrawals.check')}
                    </button>
                    <ConfirmButton
                      tone="primary"
                      disabled={isBusy}
                      label={t('admin.withdrawals.mark_sent')}
                      confirmLabel={t('admin.withdrawals.mark_sent_confirm')}
                      onConfirm={() => void act(item.id, () => AdminService.resolve(item.id, 'sent'), t('admin.withdrawals.resolved', { id: item.id }))}
                    />
                    <ConfirmButton
                      tone="neutral"
                      disabled={isBusy}
                      label={t('admin.withdrawals.mark_not_sent')}
                      confirmLabel={t('admin.withdrawals.mark_not_sent_confirm')}
                      onConfirm={() => void act(item.id, () => AdminService.resolve(item.id, 'not_sent'), t('admin.withdrawals.resolved', { id: item.id }))}
                    />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
