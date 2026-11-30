import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/hooks/use-auth';
import AdminService, {
  type GiftMarketStatus,
  type MarketCollection,
  type MarketGift,
} from '@/services/Admin';
import { isApiError } from '@/services/ApiError';
import { UserRole } from '@/types';
import {
  appEmptyStateClass,
  appHintTextClass,
  appOutlineButtonClass,
  appSectionClass,
  appStatusSuccessClass,
  appStatusWarningClass,
  appTitleClass,
} from '@/ui/app-styles';

const cardClass = 'flex flex-col gap-2 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-3 text-sm';
// The credit button asks for a second tap within this time.
const CONFIRM_WINDOW_MS = 4000;

// A collection as players see it: market prices, what a deposit is credited
// with and what a withdrawal costs. Not editable: every collection on the
// market is accepted (GIFT_MARKET_ALL_COLLECTIONS).
function CollectionCard({ collection }: { collection: MarketCollection }) {
  const { t } = useTranslation();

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
                <CollectionCard key={collection.gift_id} collection={collection} />
              ))}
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
