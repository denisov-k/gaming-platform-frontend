import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTonAddress, useTonConnectUI, useTonWallet } from '@tonconnect/ui-react';
import { useAuth } from "@/hooks/use-auth"

import Config from '@/services/Config';
import TransactionsService, {
  type MarketCollectionOption,
  type WithdrawGift,
  type WithdrawMethod,
  type WithdrawOptionsResponse,
} from '@/services/Transactions'
import {ShadowContainer} from "@/ui/shadow-container";
import { AmountInput } from "@/ui/amount-input";
import { isApiError } from '@/services/ApiError';
import { getTelegramWebApp } from '@/utils/telegram';
import { track } from '@/utils/analytics';
import {
  appFieldGroupClass,
  appFieldLabelClass,
  appFormActionsClass,
  appFormFieldsClass,
  appInfoTextClass,
  appInputClassName,
  appMutedPanelClass,
  appPrimaryButtonClassName,
  appSectionClass,
  appSegmentButtonClassName,
  appSegmentedClass,
  appSubtitleClass,
  appStatusSuccessClass,
  appStatusWarningClass,
  appTitleClass,
} from "@/ui/app-styles";

const methods: WithdrawMethod[] = ['cryptobot', 'ton', 'gift', 'stars'];

// Telegram's own artwork for the gift, served through the platform API. Falls
// back to the gift's emoji if the picture is missing or fails to load.
function GiftPicture({ gift }: { gift: WithdrawGift }) {
  const [failed, setFailed] = useState(false);
  const center = gift.backdrop_colors?.center;
  const edge = gift.backdrop_colors?.edge;
  // Market gifts are drawn on their backdrop, as in Telegram.
  const backdrop = center && edge ? { background: `radial-gradient(circle, ${center} 0%, ${edge} 100%)` } : undefined;

  const picture = !gift.image || failed
    ? <span className="flex h-16 w-16 items-center justify-center text-4xl leading-none" aria-hidden="true">{gift.emoji}</span>
    : (
      <img
        className={backdrop ? 'h-14 w-14 object-contain' : 'h-16 w-16 object-contain'}
        src={`${Config.data.api.http.baseURL.replace(/\/$/, '')}/${gift.image}`}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );

  return backdrop ? (
    <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-[10px]" style={backdrop}>
      {picture}
    </span>
  ) : picture;
}

// A gift the player can pick: picture, name, model and price.
function GiftOption({ gift, selected, onSelect }: { gift: WithdrawGift; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`flex flex-col items-center gap-1 rounded-[10px] border px-2 py-2.5 transition-colors ${
        selected
          ? 'border-[var(--color-primary)] bg-[rgba(59,146,187,0.16)]'
          : 'border-transparent bg-[rgba(24,26,30,0.98)] hover:border-[var(--color-primary)]'
      }`}
      onClick={onSelect}
    >
      <GiftPicture gift={gift} />
      {gift.name ? (
        <span className="w-full truncate text-center text-xs text-[var(--color-muted)]" title={gift.name}>
          {gift.name}
        </span>
      ) : null}
      {gift.model ? (
        <span className="-mt-1 w-full truncate text-center text-[11px] text-[var(--color-muted)] opacity-80" title={gift.model}>
          {gift.model}
        </span>
      ) : null}
      <span className="text-sm font-semibold text-white">{gift.price.toFixed(2)} $</span>
    </button>
  );
}

function shortenAddress(value: string) {
  return value.length <= 12 ? value : `${value.slice(0, 6)}...${value.slice(-4)}`;
}

function getUnavailableReasonKey(method: WithdrawMethod, options: WithdrawOptionsResponse | null) {
  if (!options) {
    return 'wallet.withdraw.loading';
  }

  if (!options.hasTelegram) {
    return 'wallet.withdraw.info.telegram_required';
  }

  // Stars go to a @username, and the player has none.
  if (method === 'stars' && options.methods.stars.configured && !options.methods.stars.username) {
    return 'wallet.withdraw.info.stars_username';
  }

  // Telegram answered, but has nothing sellable on offer at the moment.
  if (method === 'gift' && options.methods.gift.configured && options.methods.gift.gifts.length === 0 && !(options.methods.gift.market_collections?.length)) {
    return 'wallet.withdraw.info.gift_empty';
  }

  return 'wallet.withdraw.info.unavailable';
}

export function WithdrawForm() {
  // Analytics: the withdrawal form was opened.
  useEffect(() => {
    track('withdraw_open');
  }, []);

  const { t } = useTranslation();
  const { user, checkAuth } = useAuth();
  const connectedTonAddress = useTonAddress();
  const tonWallet = useTonWallet();

  const [tonConnectUI] = useTonConnectUI();
  // Null until the options arrive, so the form opens on the right method
  // instead of showing TON first and jumping to USDT.
  // The method the player picked; until then a default is shown at once.
  const [pickedMethod, setMethod] = useState<WithdrawMethod | null>(null);
  const [withdrawValue, setWithdrawValue] = useState(10);
  const [starsValue, setStarsValue] = useState(100);
  const [selectedGiftId, setSelectedGiftId] = useState<string | null>(null);
  const [options, setOptions] = useState<WithdrawOptionsResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageTone, setMessageTone] = useState<'success' | 'warning'>('warning');
  // After a market gift request: the gift account the player has to write to.
  const [chatAccount, setChatAccount] = useState<string | null>(null);
  const hasOptionsRef = useRef(false);

  // Default: USDT for Telegram accounts (no address needed), TON otherwise.
  // Known from the profile right away, so the form opens without waiting for
  // the server; only a disabled Crypto Bot (reported by the options) changes it.
  const defaultMethod: WithdrawMethod | null = user
    ? (user.telegram_id && options?.methods.cryptobot.available !== false ? 'cryptobot' : 'ton')
    : null;
  const method = pickedMethod ?? defaultMethod;

  // TON is paid only to a wallet the player connected (no typed addresses):
  // the one connected now, or the one saved when they deposited.
  const payoutAddress = connectedTonAddress || user?.wallet?.address || '';
  const needsTonWallet = method === 'ton' && !payoutAddress;

  // Methods, minimums, gifts and a payout estimate for the entered amount.
  // The first load runs at once; later ones wait for the player to stop typing.
  useEffect(() => {
    let isCurrent = true;
    const timeoutId = window.setTimeout(() => {
      TransactionsService.getWithdrawOptions(withdrawValue > 0 ? withdrawValue : undefined)
        .then((nextOptions) => {
          if (!isCurrent) {
            return;
          }

          setOptions(nextOptions);
          hasOptionsRef.current = true;
        })
        .catch((error) => {
          console.error('Failed to load withdraw options:', error);
        });
    }, hasOptionsRef.current ? 300 : 0);

    return () => {
      isCurrent = false;
      window.clearTimeout(timeoutId);
    };
  }, [withdrawValue]);

  const gifts = options?.methods.gift.gifts ?? [];
  const marketCollections = options?.methods.gift.market_collections ?? [];
  // A market collection the player opened, and its models (null: loading).
  const [openCollection, setOpenCollection] = useState<MarketCollectionOption | null>(null);
  const [collectionGifts, setCollectionGifts] = useState<WithdrawGift[] | null>(null);
  const selectedGift = [...gifts, ...(collectionGifts ?? [])].find((gift) => gift.id === selectedGiftId) ?? null;

  const openMarketCollection = (collection: MarketCollectionOption) => {
    setOpenCollection(collection);
    setCollectionGifts(null);
    setSelectedGiftId(null);
    setMessage('');

    TransactionsService.getMarketGifts(collection.id)
      .then((models) => setCollectionGifts(models))
      .catch((error) => {
        console.error('Failed to load collection gifts:', error);
        setCollectionGifts([]);
      });
  };

  const closeMarketCollection = () => {
    setOpenCollection(null);
    setCollectionGifts(null);
    setSelectedGiftId(null);
  };
  const amountMethod = method === null || method === 'gift' || method === 'stars' ? null : options?.methods[method] ?? null;
  const starsMethod = options?.methods.stars ?? null;
  // What the Stars cost, in dollars (rounded up to a cent, as the server does).
  const starsCost = starsMethod ? Math.ceil(starsValue * starsMethod.usd_per_star * 100 - 1e-9) / 100 : 0;
  const minAmount = amountMethod?.min ?? 0.01;
  // Before the options arrive, TON and (for Telegram accounts) USDT are
  // assumed available so the form is usable at once; gifts need the list.
  const isMethodAvailable = method !== null && (
    options
      ? options.methods[method].available
      : method === 'ton' || (method === 'cryptobot' && Boolean(user?.telegram_id))
  );

  const pickMethod = (nextMethod: WithdrawMethod) => {
    setMethod(nextMethod);
    setMessage('');
  };

  const showWarning = (text: string) => {
    setMessage(text);
    setMessageTone('warning');
  };

  const onWithdrawClick = async () => {
    setMessage('');
    setChatAccount(null);

    if (method === 'stars') {
      if (!starsMethod || !Number.isInteger(starsValue) || starsValue < starsMethod.min || starsValue > starsMethod.max) {
        showWarning(t('wallet.withdraw.errors.stars_range', { min: starsMethod?.min ?? 50, max: starsMethod?.max ?? 5000 }));
        return;
      }

      if (user && starsCost > user.balance) {
        showWarning(t('wallet.withdraw.errors.exceeds_balance'));
        return;
      }

      if ((wagerRemaining > 0 || starsHold > 0) && starsCost > withdrawable) {
        showWarning(holdWarning());
        return;
      }
    } else if (method === 'gift') {
      if (!selectedGift) {
        showWarning(t('wallet.withdraw.errors.select_gift'));
        return;
      }

      if (user && selectedGift.price > user.balance) {
        showWarning(t('wallet.withdraw.errors.exceeds_balance'));
        return;
      }

      if ((wagerRemaining > 0 || starsHold > 0) && selectedGift.price > withdrawable) {
        showWarning(holdWarning());
        return;
      }
    } else {
      if (method === 'ton' && !payoutAddress) {
        await tonConnectUI.openModal();
        return;
      }

      if (!Number.isFinite(withdrawValue) || withdrawValue < minAmount) {
        showWarning(t('wallet.withdraw.errors.min_amount', { min: minAmount }));
        return;
      }

      if (user && withdrawValue > user.balance) {
        showWarning(t('wallet.withdraw.errors.exceeds_balance'));
        return;
      }

      if ((wagerRemaining > 0 || starsHold > 0) && withdrawValue > withdrawable) {
        showWarning(holdWarning());
        return;
      }
    }

    try {
      setIsSubmitting(true);

      if (method === 'stars') {
        await TransactionsService.withdraw({ method: 'stars', stars: starsValue });
      } else if (method === 'gift' && selectedGift) {
        await TransactionsService.withdraw({ method: 'gift', giftId: selectedGift.id });
      } else if (method === 'cryptobot') {
        await TransactionsService.withdraw({ method: 'cryptobot', value: withdrawValue });
      } else {
        // TON is paid only to the wallet linked to the account: link the one
        // connected now first (it may differ from the one saved earlier).
        if (tonWallet?.account) {
          await TransactionsService.connectWallet({
            address: tonWallet.account.address,
            chain: Number(tonWallet.account.chain),
            publicKey: tonWallet.account.publicKey || 'unknown',
            walletStateInit: tonWallet.account.walletStateInit || 'unknown',
          });
        }

        await TransactionsService.withdraw({ method: 'ton', value: withdrawValue, address: payoutAddress.trim() });
      }

      await checkAuth();
      window.dispatchEvent(new CustomEvent('wallet:history-updated'));

      if (method === 'gift' && selectedGift?.id.startsWith('market-') && marketAccount) {
        setMessage(t('wallet.withdraw.messages.sent_market', { account: marketAccount }));
        setChatAccount(marketAccount);
      } else {
        setMessage(t('wallet.withdraw.messages.sent'));
      }
      setMessageTone('success');
    } catch (error) {
      console.error('Failed to withdraw:', error);
      showWarning(isApiError(error) ? error.message : t('wallet.withdraw.errors.generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const isGiftLayout = method === 'gift' && isMethodAvailable;

  // A market gift reaches only a player who wrote to the gift account: said
  // once the request is sent, with a button to that chat.
  const marketAccount = options?.methods.gift.market_account ?? null;

  // A deposit by gift is bet once before it can be withdrawn.
  const wagerRemaining = options?.wager_remaining ?? 0;
  // Deposited in Stars recently: can be bet, not yet withdrawn.
  const starsHold = options?.stars_hold?.amount ?? 0;
  const starsHoldUntil = options?.stars_hold?.until ? new Date(options.stars_hold.until) : null;
  const withdrawable = Math.max((user?.balance ?? 0) - wagerRemaining - starsHold, 0);
  // Over what can leave now: the reason the player will see.
  const holdWarning = () => (starsHold > 0
    ? t('wallet.withdraw.errors.stars_hold', { available: withdrawable.toFixed(2) })
    : t('wallet.withdraw.errors.wager', { amount: wagerRemaining.toFixed(2) }));

  // The gift grid speaks for itself; it only needs a note when it is unavailable.
  const infoText = method === null
    ? ''
    : !isMethodAvailable
    ? t(getUnavailableReasonKey(method, options))
    : method === 'gift'
      ? ''
      : method === 'stars'
        ? t('wallet.withdraw.info.stars', { username: starsMethod?.username ?? '' })
        : t(`wallet.withdraw.info.${method}`);

  const estimateText = amountMethod
    ? amountMethod.estimate !== null && amountMethod.estimate > 0
      ? t('wallet.withdraw.estimate', { amount: amountMethod.estimate, currency: amountMethod.currency })
      : t('wallet.withdraw.estimate_unavailable')
    : '';

  return (
    // With gifts the form fills the whole tab: the grid takes the space left
    // between the method switch and the submit button and scrolls inside it,
    // so the button stays visible on any screen height. Other methods keep
    // their natural height.
    <ShadowContainer
      className={isGiftLayout ? 'mx-auto flex min-h-0 flex-1 flex-col' : 'mx-auto'}
      innerClassName={isGiftLayout ? 'min-h-0 flex-1' : undefined}
    >
      <div id="withdraw-form" className={isGiftLayout ? `${appSectionClass} min-h-0 flex-1` : appSectionClass}>
        <span className={appTitleClass}>{t('wallet.withdraw.title')}</span>
        {method === null ? (
          <span className={appInfoTextClass}>{t('wallet.withdraw.loading')}</span>
        ) : (
        <>
        <div className={`${appSegmentedClass} grid-cols-4`}>
          {methods.map((item) => (
            <button
              key={item}
              className={appSegmentButtonClassName(method === item)}
              type="button"
              onClick={() => pickMethod(item)}
            >
              {t(`wallet.withdraw.methods.${item}`)}
            </button>
          ))}
        </div>
        {starsHold > 0 && starsHoldUntil ? (
          <div className={appMutedPanelClass}>
            <span className={appSubtitleClass}>
              {t('wallet.withdraw.info.stars_hold', { amount: starsHold.toFixed(2), date: starsHoldUntil.toLocaleDateString(), available: withdrawable.toFixed(2) })}
            </span>
          </div>
        ) : null}
        {wagerRemaining > 0 ? (
          <div className={appMutedPanelClass}>
            <span className={appSubtitleClass}>
              {t('wallet.withdraw.info.wager', { amount: wagerRemaining.toFixed(2), available: withdrawable.toFixed(2) })}
            </span>
          </div>
        ) : null}
        {infoText ? (
          <div className={appMutedPanelClass}>
            <span className={appSubtitleClass}>{infoText}</span>
          </div>
        ) : null}
        {isMethodAvailable ? (
          <div className={isGiftLayout ? `${appFormFieldsClass} min-h-0 flex-1` : appFormFieldsClass}>
            {method === 'ton' && payoutAddress ? (
              <span className={appInfoTextClass}>
                {t('wallet.withdraw.payout_to', { address: shortenAddress(payoutAddress) })}
              </span>
            ) : null}
            {method === 'gift' ? (
              // Fills the free height and scrolls inside it. At least one row
              // stays visible; on a very low screen the page scrolls instead.
              <div className="flex min-h-[11rem] flex-1 flex-col gap-2">
                {openCollection ? (
                  // Step two: the models of the opened collection.
                  <button
                    type="button"
                    className="flex items-center gap-2 self-start text-sm text-[var(--color-primary)]"
                    onClick={closeMarketCollection}
                  >
                    <span aria-hidden="true">←</span>
                    <span>{t('wallet.withdraw.gift.back')}</span>
                    <span className="text-[var(--color-muted)]">· {openCollection.name}</span>
                  </button>
                ) : null}
                <div className="grid min-h-0 flex-1 grid-cols-3 content-start gap-1.5 overflow-y-auto overscroll-contain pr-1">
                  {openCollection ? (
                    collectionGifts === null ? (
                      <span className={`col-span-3 ${appInfoTextClass}`}>{t('wallet.withdraw.gift.loading')}</span>
                    ) : collectionGifts.length === 0 ? (
                      <span className={`col-span-3 ${appInfoTextClass}`}>{t('wallet.withdraw.gift.empty_collection')}</span>
                    ) : (
                      collectionGifts.map((gift) => (
                        <GiftOption key={gift.id} gift={gift} selected={selectedGiftId === gift.id} onSelect={() => setSelectedGiftId(gift.id)} />
                      ))
                    )
                  ) : (
                    <>
                      {/* Step one: market collections, then the other gifts. */}
                      {marketCollections.map((collection) => (
                        <button
                          key={collection.id}
                          type="button"
                          className="flex flex-col items-center gap-1 rounded-[10px] border border-transparent bg-[rgba(24,26,30,0.98)] px-2 py-2.5 transition-colors hover:border-[var(--color-primary)]"
                          onClick={() => openMarketCollection(collection)}
                        >
                          <GiftPicture gift={{ id: collection.id, emoji: '\u{1F381}', image: collection.image, price: collection.price_from }} />
                          <span className="w-full truncate text-center text-xs text-[var(--color-muted)]" title={collection.name}>
                            {collection.name}
                          </span>
                          <span className="text-sm font-semibold text-white">
                            {t('wallet.withdraw.gift.from', { amount: collection.price_from.toFixed(2) })}
                          </span>
                        </button>
                      ))}
                      {gifts.map((gift) => (
                        <GiftOption key={gift.id} gift={gift} selected={selectedGiftId === gift.id} onSelect={() => setSelectedGiftId(gift.id)} />
                      ))}
                    </>
                  )}
                </div>
              </div>
            ) : method === 'stars' ? (
              <label className={appFieldGroupClass}>
                <span className={appFieldLabelClass}>{t('wallet.withdraw.fields.stars')}</span>
                <div className="relative">
                  <AmountInput
                    className={appInputClassName('pr-9')}
                    decimals={0}
                    placeholder={t('wallet.withdraw.fields.stars')}
                    value={starsValue}
                    onValueChange={setStarsValue}
                  />
                  <span
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm"
                    aria-hidden="true"
                  >
                    ⭐
                  </span>
                </div>
                <span className={appInfoTextClass}>
                  {starsMethod ? t('wallet.withdraw.stars_cost', { amount: starsCost.toFixed(2), per: starsMethod.usd_per_star }) : ''}
                </span>
              </label>
            ) : (
              <label className={appFieldGroupClass}>
                <span className={appFieldLabelClass}>{t('wallet.withdraw.fields.amount')}</span>
                <div className="relative">
                  <AmountInput
                    className={appInputClassName('pr-9')}
                    decimals={2}
                    placeholder={t('wallet.withdraw.fields.amount')}
                    value={withdrawValue}
                    onValueChange={setWithdrawValue}
                  />
                  <span
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[rgba(148,154,162,0.9)]"
                    aria-hidden="true"
                  >
                    $
                  </span>
                </div>
                <span className={appInfoTextClass}>{estimateText}</span>
              </label>
            )}
          </div>
        ) : null}
        <div className={appFormActionsClass}>
          {/* One main button, as in the deposit form: without a TON wallet it connects one. */}
          <button
            className={appPrimaryButtonClassName()}
            disabled={isSubmitting || !isMethodAvailable}
            type="button"
            onClick={() => void onWithdrawClick()}
          >
            {isSubmitting
              ? t('wallet.shared.processing')
              : needsTonWallet
                ? t('wallet.shared.connect_ton')
                : t('wallet.withdraw.actions.submit')}
          </button>
          {message ? <span className={messageTone === 'success' ? appStatusSuccessClass : appStatusWarningClass}>{message}</span> : null}
          {chatAccount ? (
            <button
              className={appPrimaryButtonClassName()}
              type="button"
              onClick={() => {
                const url = `https://t.me/${chatAccount}`;
                const webApp = getTelegramWebApp();
                if (webApp?.openTelegramLink) {
                  webApp.openTelegramLink(url);
                } else {
                  window.open(url, '_blank', 'noopener,noreferrer');
                }
              }}
            >
              {t('wallet.withdraw.actions.write_to', { account: chatAccount })}
            </button>
          ) : null}
        </div>
        </>
        )}
      </div>
    </ShadowContainer>
  );
}
