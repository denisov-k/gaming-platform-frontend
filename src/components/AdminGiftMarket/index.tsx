import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/hooks/use-auth';
import AdminService, {
  type GiftMarketStatus,
  type MarketCatalogEntry,
  type MarketCollection,
  type MarketGift,
} from '@/services/Admin';
import { isApiError } from '@/services/ApiError';
import { UserRole } from '@/types';
import {
  appEmptyStateClass,
  appFieldLabelClass,
  appHintTextClass,
  appInputBaseClass,
  appOutlineButtonClass,
  appPrimaryButtonClassName,
  appSectionClass,
  appSegmentButtonClassName,
  appStatusSuccessClass,
  appStatusWarningClass,
  appTitleClass,
} from '@/ui/app-styles';

const cardClass = 'flex flex-col gap-2 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-3 text-sm';
// The credit button asks for a second tap within this time.
const CONFIRM_WINDOW_MS = 4000;

function CollectionCard({ collection, busy, onSave }: {
  collection: MarketCollection;
  busy: boolean;
  onSave: (patch: { enabled?: boolean; max_stars?: number | null }) => void;
}) {
  const { t } = useTranslation();
  const [maxStars, setMaxStars] = useState(collection.max_stars ? String(collection.max_stars) : '');

  useEffect(() => {
    setMaxStars(collection.max_stars ? String(collection.max_stars) : '');
  }, [collection.max_stars]);

  const parsedMax = maxStars.trim() ? Math.floor(Number(maxStars)) : null;
  const isMaxValid = parsedMax === null || (Number.isFinite(parsedMax) && parsedMax > 0);
  const isMaxChanged = parsedMax !== (collection.max_stars ?? null);

  return (
    <div className={cardClass}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-semibold text-white">{collection.title}</span>
        <span className="shrink-0 text-xs text-[var(--color-muted)]">
          {collection.floor_stars
            ? t('admin.gift_market.floor', {
              stars: collection.floor_stars,
              buy: collection.buy_stars ?? '—',
              listings: collection.listings ?? '—',
            })
            : t('admin.gift_market.no_floor')}
        </span>
      </div>
      {collection.floor_stars ? (
        <span className="text-xs text-[var(--color-muted)]">
          {t('admin.gift_market.deposit_credit', { amount: collection.deposit_credit?.toFixed(2) ?? '—' })}
          {' · '}
          {t('admin.gift_market.withdraw_price', { amount: collection.withdraw_price?.toFixed(2) ?? '—' })}
        </span>
      ) : null}
      {/* One switch: a collection is both accepted and given out, so
          deposited gifts serve withdrawals. */}
      <button
        type="button"
        disabled={busy}
        aria-pressed={collection.enabled}
        className={appSegmentButtonClassName(collection.enabled)}
        onClick={() => onSave({ enabled: !collection.enabled })}
      >
        {collection.enabled ? t('admin.gift_market.enabled') : t('admin.gift_market.disabled')}
      </button>
      <div className="flex items-end gap-2">
        <label className="flex flex-1 flex-col gap-1">
          <span className={appFieldLabelClass}>{t('admin.gift_market.max_stars')}</span>
          <input
            className={appInputBaseClass}
            inputMode="numeric"
            value={maxStars}
            placeholder="—"
            onChange={(event) => setMaxStars(event.target.value.replace(/[^\d]/g, ''))}
          />
        </label>
        <button
          type="button"
          className={appOutlineButtonClass}
          disabled={busy || !isMaxValid || !isMaxChanged}
          onClick={() => onSave({ max_stars: parsedMax })}
        >
          {t('admin.gift_market.save')}
        </button>
      </div>
    </div>
  );
}

function GiftRow({ gift, busy, onCredit }: { gift: MarketGift; busy: boolean; onCredit: () => void }) {
  const { t } = useTranslation();
  const [armed, setArmed] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div className={cardClass}>
      <div className="flex items-baseline justify-between gap-3">
        <a className="truncate font-semibold text-[var(--color-primary)]" href={gift.link} target="_blank" rel="noreferrer">
          {gift.title}
        </a>
        <span className="shrink-0 text-xs text-[var(--color-muted)]">{t(`admin.gift_market.status.${gift.status}`)}</span>
      </div>
      <span className="text-xs text-[var(--color-muted)]">
        {gift.from_telegram_id ? t('admin.gift_market.from', { id: gift.from_telegram_id }) : ''}
        {gift.hold_reason ? ` · ${t(`admin.gift_market.hold.${gift.hold_reason}`)}` : ''}
        {gift.credit_amount !== null ? ` · ${t('admin.gift_market.credited', { amount: gift.credit_amount.toFixed(2) })}` : ''}
      </span>
      {gift.status === 'held' && gift.hold_reason !== 'unknown_sender' ? (
        <button
          type="button"
          disabled={busy}
          className={appOutlineButtonClass}
          onClick={() => {
            if (!armed) {
              setArmed(true);
              timer.current = window.setTimeout(() => setArmed(false), CONFIRM_WINDOW_MS);
              return;
            }

            window.clearTimeout(timer.current);
            setArmed(false);
            onCredit();
          }}
        >
          {armed ? t('admin.gift_market.credit_confirm') : t('admin.gift_market.credit')}
        </button>
      ) : null}
    </div>
  );
}

// Admin only: the market account, accepted collections and gifts received.
export default function AdminGiftMarket() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.Admin;

  const [status, setStatus] = useState<GiftMarketStatus | null>(null);
  const [catalog, setCatalog] = useState<MarketCatalogEntry[] | null>(null);
  const [picked, setPicked] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'warning'; text: string } | null>(null);

  const run = useCallback(async (action: () => Promise<GiftMarketStatus>, successText?: string) => {
    setBusy(true);
    setMessage(null);

    try {
      setStatus(await action());
      if (successText) setMessage({ tone: 'success', text: successText });
    } catch (error) {
      setMessage({ tone: 'warning', text: isApiError(error) ? error.message : t('admin.gift_market.load_failed') });
    } finally {
      setBusy(false);
    }
  }, [t]);

  useEffect(() => {
    if (isAdmin) {
      void run(() => AdminService.giftMarketStatus());
    }
  }, [isAdmin, run]);

  if (!isAdmin) {
    return null;
  }

  const loadCatalog = async () => {
    setBusy(true);
    setMessage(null);

    try {
      setCatalog(await AdminService.giftMarketCatalog());
    } catch (error) {
      setMessage({ tone: 'warning', text: isApiError(error) ? error.message : t('admin.gift_market.load_failed') });
    } finally {
      setBusy(false);
    }
  };

  const known = new Set(status?.collections.map((collection) => collection.gift_id));
  const addable = (catalog ?? []).filter((entry) => !known.has(entry.giftId));
  const heldFirst = [...(status?.gifts ?? [])].sort((a, b) => Number(b.status === 'held') - Number(a.status === 'held'));

  return (
    <div className={appSectionClass}>
      <span className={appTitleClass}>{t('admin.gift_market.title')}</span>

      {!status ? (
        <div className={appEmptyStateClass}>{busy ? '…' : t('admin.gift_market.load_failed')}</div>
      ) : !status.enabled ? (
        <div className={appEmptyStateClass}>{t('admin.gift_market.not_set_up')}</div>
      ) : (
        <>
          {status.error ? <div className={appStatusWarningClass}>{status.error}</div> : null}
          {status.account ? (
            <span className="text-sm text-white">
              {status.account.username
                ? t('admin.gift_market.account', { username: status.account.username, stars: status.stars ?? '—' })
                : t('admin.gift_market.no_username')}
            </span>
          ) : null}
          <p className={appHintTextClass}>
            {t('admin.gift_market.rates', {
              buy: status.rates.stars_buy_usd,
              sell: status.rates.stars_sell_usd,
              markup: status.rates.withdraw_markup_percent,
              discount: status.rates.deposit_discount_percent,
              tolerance: status.rates.price_tolerance_percent,
            })}
          </p>

          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold text-white">{t('admin.gift_market.collections')}</span>
            <button
              type="button"
              className={appOutlineButtonClass}
              disabled={busy || status.collections.length === 0}
              onClick={() => void run(() => AdminService.refreshMarketFloors())}
            >
              {t('admin.gift_market.refresh')}
            </button>
          </div>

          {status.collections.length === 0 ? (
            <div className={appEmptyStateClass}>{t('admin.gift_market.no_collections')}</div>
          ) : (
            <div className="flex flex-col gap-2">
              {status.collections.map((collection) => (
                <CollectionCard
                  key={collection.gift_id}
                  collection={collection}
                  busy={busy}
                  onSave={(patch) => void run(
                    () => AdminService.saveMarketCollection({ gift_id: collection.gift_id, ...patch }),
                    t('admin.gift_market.saved')
                  )}
                />
              ))}
            </div>
          )}

          {catalog === null ? (
            <button type="button" className={appPrimaryButtonClassName()} disabled={busy} onClick={() => void loadCatalog()}>
              {t('admin.gift_market.add')}
            </button>
          ) : (
            <div className="flex flex-col gap-2">
              <select
                className={appInputBaseClass}
                value={picked}
                onChange={(event) => setPicked(event.target.value)}
              >
                <option value="">{t('admin.gift_market.add_pick')}</option>
                {addable.map((entry) => (
                  <option key={entry.giftId} value={entry.giftId}>
                    {t('admin.gift_market.add_option', { title: entry.title, count: entry.onResale, stars: entry.fromStars ?? '—' })}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className={appPrimaryButtonClassName()}
                disabled={busy || !picked}
                onClick={() => {
                  const giftId = picked;
                  setPicked('');
                  void run(() => AdminService.saveMarketCollection({ gift_id: giftId }), t('admin.gift_market.saved'));
                }}
              >
                {t('admin.gift_market.add_confirm')}
              </button>
            </div>
          )}

          {message ? (
            <div className={message.tone === 'success' ? appStatusSuccessClass : appStatusWarningClass}>{message.text}</div>
          ) : null}

          <span className="font-semibold text-white">{t('admin.gift_market.gifts')}</span>
          {heldFirst.length === 0 ? (
            <div className={appEmptyStateClass}>{t('admin.gift_market.no_gifts')}</div>
          ) : (
            <div className="flex flex-col gap-2">
              {heldFirst.map((gift) => (
                <GiftRow
                  key={gift.id}
                  gift={gift}
                  busy={busy}
                  onCredit={() => void run(() => AdminService.creditMarketGift(gift.id))}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
