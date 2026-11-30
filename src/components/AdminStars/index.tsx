import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/hooks/use-auth';
import AdminService, { type StarsTopup, type StarsTreasuryStatus } from '@/services/Admin';
import { isApiError } from '@/services/ApiError';
import { UserRole } from '@/types';
import {
  appHintTextClass,
  appInputBaseClass,
  appOutlineButtonClassName,
  appPrimaryButtonClassName,
  appSectionClass,
  appStatusSuccessClass,
  appStatusWarningClass,
  appTitleClass,
} from '@/ui/app-styles';

const ton = (value: number | null | undefined, digits = 3) => (value === null || value === undefined ? '—' : `${value.toFixed(digits)} GRAM`);
const usdt = (value: number | null | undefined) => (value === null || value === undefined ? '—' : `${value.toFixed(2)} USDT`);
// What a top-up costs: in USDT (+ the fee in GRAM) or in GRAM.
const cost = (item: StarsTopup) => (item.usdt_cost !== null ? `${usdt(item.usdt_cost)} + ${ton(item.commission_ton, 4)}` : ton(item.ton_cost, 4));
const shortAddress = (value: string | null) => (value ? `${value.slice(0, 6)}…${value.slice(-6)}` : '—');

function Metric({ label, value, tone }: { label: string; value: string; tone?: 'warning' }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3 py-2.5">
      <span className="text-xs text-[var(--color-muted)]">{label}</span>
      <span className={`text-base font-semibold tabular-nums ${tone === 'warning' ? 'text-[#f5b400]' : 'text-white'}`}>{value}</span>
    </div>
  );
}

// Stars for the gift market account, bought through Fragment API with TON
// from the treasury. Two steps: get a price, then pay it. Admins only.
export default function AdminStars() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.Admin;

  const [status, setStatus] = useState<StarsTreasuryStatus | null>(null);
  const [stars, setStars] = useState('500');
  const [quote, setQuote] = useState<StarsTopup | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'warning'; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      setStatus(await AdminService.starsStatus());
    } catch (error) {
      setMessage({ tone: 'warning', text: isApiError(error) ? error.message : t('admin.stars.load_failed') });
    }
  }, [t]);

  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin, load]);

  if (!isAdmin) return null;

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try {
      await action();
    } catch (error) {
      setMessage({ tone: 'warning', text: isApiError(error) ? error.message : t('admin.stars.failed') });
    } finally {
      setBusy(false);
      void load();
    }
  };

  const getQuote = () => run(async () => {
    setQuote(await AdminService.starsQuote(Number(stars)));
  });

  const pay = () => {
    if (!quote) return;
    // The money leaves the treasury: asked once more, with the sum.
    if (!window.confirm(t('admin.stars.confirm', { stars: quote.stars, ton: cost(quote), recipient: quote.recipient }))) return;
    // Whatever the outcome, this price is used up: the result is in the
    // history, and a new attempt starts with a new price.
    const id = quote.id;
    setQuote(null);
    void run(async () => {
      const paid = await AdminService.starsPay(id);
      setMessage({ tone: 'success', text: t('admin.stars.paid', { stars: paid.stars }) });
    });
  };

  const short = status && status.stars !== null && status.stars < status.needed.stars;

  return (
    <div className={appSectionClass}>
      <span className={appTitleClass}>{t('admin.stars.title')}</span>
      <p className={appHintTextClass}>{t(status?.provider === 'fragment-stars-api' ? 'admin.stars.hint_stars_api' : 'admin.stars.hint')}</p>

      {status ? (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Metric label={t('admin.stars.balance')} value={status.stars === null ? '—' : `${status.stars} ⭐`} tone={short ? 'warning' : undefined} />
            <Metric label={t('admin.stars.needed', { count: status.needed.requests })} value={`${status.needed.stars} ⭐`} />
            <Metric label={t('admin.stars.treasury', { version: status.wallet.version.toUpperCase() })} value={ton(status.wallet.balance_ton)} />
            <Metric label={t('admin.stars.spent_today')} value={`${status.spent_today_ton} / ${status.limits.maxTonPerDay} GRAM`} />
            {status.wallet.balance_usdt !== null && status.wallet.balance_usdt !== undefined ? (
              <Metric label={t('admin.stars.treasury_usdt')} value={usdt(status.wallet.balance_usdt)} />
            ) : null}
          </div>
          <p className={appHintTextClass}>
            {t('admin.stars.wallet', { address: shortAddress(status.wallet.address), recipient: status.recipient ? `@${status.recipient.replace(/^@/, '')}` : '—' })}
          </p>
          {status.payer ? (
            <p className={appHintTextClass}>
              {t('admin.stars.payer', { version: status.payer.version.toUpperCase(), address: shortAddress(status.payer.address), gram: ton(status.payer.balance_ton), usdt: usdt(status.payer.balance_usdt) })}
            </p>
          ) : null}
          {status.wallet.watched.length > 1 ? (
            <p className={appHintTextClass}>
              {t('admin.stars.watched', { list: status.wallet.watched.map((item) => `${item.version.toUpperCase()} ${shortAddress(item.address)}`).join(', ') })}
            </p>
          ) : null}
          {status.blocker ? <div className={appStatusWarningClass}>{status.blocker}</div> : null}
        </>
      ) : null}

      {message ? <div className={message.tone === 'success' ? appStatusSuccessClass : appStatusWarningClass}>{message.text}</div> : null}

      {status && !status.blocker ? (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <input
              className={appInputBaseClass}
              inputMode="numeric"
              value={stars}
              onChange={(event) => {
                setQuote(null);
                setStars(event.target.value.replace(/\D/g, ''));
              }}
              aria-label={t('admin.stars.amount')}
            />
            <button type="button" className={appOutlineButtonClassName('shrink-0 px-4')} disabled={busy || !stars} onClick={getQuote}>
              {t('admin.stars.get_quote')}
            </button>
          </div>
          <p className={appHintTextClass}>
            {t('admin.stars.limits', { min: status.limits.minStars, order: status.limits.maxTonPerOrder, fee: status.limits.maxFeePercent })}
          </p>

          {quote ? (
            <div className="flex flex-col gap-2 rounded-[10px] border border-[rgba(59,146,187,0.34)] bg-[rgba(59,146,187,0.08)] px-3.5 py-3 text-sm text-[var(--color-text)]">
              <span>
                {quote.usdt_cost !== null
                  ? t('admin.stars.quote_usdt', { stars: quote.stars, usdt: quote.usdt_cost.toFixed(2), fee_gram: quote.commission_ton?.toFixed(4) ?? '—', per: quote.usdt_per_star?.toFixed(5) ?? '—', fee: quote.fee_percent ?? '—' })
                  : t('admin.stars.quote', { stars: quote.stars, ton: ton(quote.ton_cost, 4), per: quote.ton_per_star?.toFixed(5) ?? '—', fee: quote.fee_percent ?? '—' })}
              </span>
              <span className={appHintTextClass}>
                {t('admin.stars.valid_until', { time: quote.valid_until ? new Date(quote.valid_until).toLocaleTimeString() : '—' })}
              </span>
              <button type="button" className={appPrimaryButtonClassName()} disabled={busy} onClick={pay}>
                {t('admin.stars.pay', { ton: cost(quote) })}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {status?.topups.length ? (
        <div className="flex flex-col gap-1.5">
          {status.topups.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-2 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3 py-2 text-xs">
              <div className="flex min-w-0 flex-col">
                <span className="text-white">{item.stars} ⭐ · {cost(item)}</span>
                <span className="truncate text-[var(--color-muted)]">
                  {new Date(item.created_at).toLocaleString()} · {t(`admin.stars.statuses.${item.status}`)}
                  {item.error ? ` · ${item.error}` : ''}
                </span>
              </div>
              {item.status === 'unknown' || item.status === 'paying' ? (
                <button type="button" className={appOutlineButtonClassName('h-8 shrink-0 px-3 text-xs')} disabled={busy} onClick={() => run(async () => { await AdminService.starsRefresh(item.id); })}>
                  {t('admin.stars.check')}
                </button>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
