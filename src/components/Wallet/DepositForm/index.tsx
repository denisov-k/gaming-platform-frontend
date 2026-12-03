import { useEffect, useState } from 'react';
import { beginCell } from '@ton/core';
import { useTonAddress, useTonConnectUI, useTonWallet } from '@tonconnect/ui-react';
import { ChevronDown, Star } from 'lucide-react';
import { track } from '@/utils/analytics';
import AuthService from '@/services/Auth';

import TransactionsService, {
  type ChainDepositAddress,
  type ChainDepositNetwork,
  type DepositQuoteResponse,
  type GiftDepositInfo,
  type PlayerDepositGifts,
  type PlayerGift,
} from '@/services/Transactions';
import Config from '@/services/Config';
import { useTranslation } from "react-i18next";
import { ShadowContainer } from "@/ui/shadow-container";
import { AmountInput } from "@/ui/amount-input";
import { useAuth } from "@/hooks/use-auth";
import { getTelegramWebApp } from "@/utils/telegram";
import { isApiError } from "@/services/ApiError";
import {
  appCompactSegmentButtonClassName,
  appFieldGroupClass,
  appFieldLabelClass,
  appInfoTextClass,
  appInputClassName,
  appInputReadonlyClass,
  appPrimaryButtonClassName,
  appSegmentButtonClassName,
  appSegmentedClass,
  appSectionClass,
  appStatusSuccessClass,
  appStatusWarningClass,
  appTitleClass,
} from "@/ui/app-styles";

// After a payment is started: refresh the balance and history now and a few
// times soon, then keep checking the balance (cheap) every few seconds until
// the money arrives. Paying in another app (Crypto Bot, a wallet) can take
// minutes, and the server credits it only once the provider confirms it.
// What the amount field holds when the form is opened from the wallet.
const DEFAULT_DEPOSIT_AMOUNT = 5;
const WATCH_EVERY_MS = 6000;
const WATCH_FOR_MS = 10 * 60_000;
let walletWatch: ReturnType<typeof setInterval> | null = null;

function scheduleWalletRefresh(checkAuth: () => Promise<void>, startBalance?: number) {
  const refresh = () => {
    void checkAuth();
    window.dispatchEvent(new CustomEvent('wallet:history-updated'));
  };

  refresh();
  window.setTimeout(refresh, 1500);
  window.setTimeout(refresh, 4000);

  if (walletWatch) clearInterval(walletWatch);
  const until = Date.now() + WATCH_FOR_MS;
  walletWatch = setInterval(() => {
    if (Date.now() > until) {
      if (walletWatch) clearInterval(walletWatch);
      walletWatch = null;
      return;
    }
    // While the app is in the background (paying in Crypto Bot) there is no
    // one to show it to; coming back refreshes at once (see App).
    if (document.visibilityState === 'hidden') return;

    AuthService.refreshBalance()
      .then((next) => {
        if (next && startBalance !== undefined && next.balance > startBalance) {
          refresh();
          if (walletWatch) clearInterval(walletWatch);
          walletWatch = null;
        }
      })
      .catch(() => undefined);
  }, WATCH_EVERY_MS);
}

type DepositMethod = 'stars' | 'wallet' | 'cryptobot' | 'gift';
type CryptoAsset = 'TON' | 'USDT' | 'TRX';

// USDT first: a stable price, the most common way to top up.

interface DepositFormProps {
  // What a bet in the game lacks: offered first and filled in.
  suggestedAmount?: number | null;
  // Where the window was opened from, for analytics ("wallet", "game_bet"...).
  entry?: string;
}

export function DepositForm({ suggestedAmount = null, entry = 'wallet' }: DepositFormProps = {}) {
  const { t } = useTranslation();
  const { user, checkAuth } = useAuth();

  // Analytics: where the window was opened from (the wallet, the game).
  useEffect(() => {
    track('deposit_open', { entry, suggested: suggestedAmount ?? undefined });
    // Once per opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const chooseMethod = (next: DepositMethod) => {
    if (next !== method) track('deposit_method', { method: next, entry });
    setMethod(next);
  };

  // Opened from a bet that lacks money: that sum is filled in. Otherwise a
  // small sum, enough for a few bets: with 50 here players made a 50-dollar
  // invoice with one tap and left it unpaid. No one-tap
  // amounts: players took them for fixed prices.
  const [balanceAmount, setBalanceAmount] = useState(suggestedAmount && suggestedAmount > 0 ? suggestedAmount : DEFAULT_DEPOSIT_AMOUNT);
  // Stars are the main way to top up: first in the list and open by default.
  // They are the one way a player with no crypto can pay - Telegram sells the
  // Stars that are missing, by card, in the payment sheet itself. Crypto Bot
  // used to be open by default: every invoice of the first days was made
  // there (a tap on what is open) and none was paid - it takes crypto already
  // lying in Crypto Bot. Outside Telegram there are no Stars invoices: there
  // the form opens on Crypto Bot as before.
  const [startsWithStars] = useState(() => Boolean(getTelegramWebApp()?.openInvoice));
  const [method, setMethod] = useState<DepositMethod>(startsWithStars ? 'stars' : 'cryptobot');
  const [cryptoAsset, setCryptoAsset] = useState<CryptoAsset>('USDT');
  // The wallet tab: TON through TON Connect, or USDT to the player's own
  // address in a network (only the networks the server offers).
  const [walletAsset, setWalletAsset] = useState<'TON' | ChainDepositNetwork['network']>('TON');
  const [chainNetworks, setChainNetworks] = useState<ChainDepositNetwork[]>([]);
  const [chainAddress, setChainAddress] = useState<ChainDepositAddress | null>(null);
  const [chainState, setChainState] = useState<'idle' | 'loading' | 'failed'>('idle');
  const isChainDeposit = method === 'wallet' && walletAsset !== 'TON';
  // The tabs: first the currency the player has, then where it is.
  type Currency = 'USDT' | 'TON' | 'stars' | 'gift';
  type UsdtSource = 'cryptobot' | ChainDepositNetwork['network'];
  const [currency, setCurrency] = useState<Currency>(startsWithStars ? 'stars' : 'USDT');
  const [usdtSource, setUsdtSource] = useState<UsdtSource>('cryptobot');
  const [tonSource, setTonSource] = useState<'cryptobot' | 'wallet'>('cryptobot');

  useEffect(() => {
    TransactionsService.getChainDepositOptions()
      .then((options) => setChainNetworks(options.networks.filter((network) => network.available || network.coming_soon)))
      .catch(() => setChainNetworks([]));
  }, []);

  const chooseWalletAsset = (next: 'TON' | ChainDepositNetwork['network']) => {
    setWalletAsset(next);
    setMessage('');
    if (next === 'TON' || chainAddress?.network === next) return;
    // Not set up yet: the tab says so, no address is asked for.
    if (chainNetworks.find((network) => network.network === next)?.coming_soon) return;
    track('deposit_method', { method: `chain_${next}`, entry });
    setChainState('loading');
    TransactionsService.getChainDepositAddress(next)
      .then((address) => {
        setChainAddress(address);
        setChainState('idle');
      })
      .catch(() => setChainState('failed'));
  };
  const chooseUsdtSource = (next: UsdtSource) => {
    setUsdtSource(next);
    if (next === 'cryptobot') {
      chooseMethod('cryptobot');
      setCryptoAsset('USDT');
    } else {
      chooseMethod('wallet');
      chooseWalletAsset(next);
    }
  };

  const chooseTonSource = (next: 'cryptobot' | 'wallet') => {
    setTonSource(next);
    if (next === 'cryptobot') {
      chooseMethod('cryptobot');
      setCryptoAsset('TON');
    } else {
      chooseMethod('wallet');
      setWalletAsset('TON');
    }
    setMessage('');
  };

  const chooseCurrency = (next: Currency) => {
    setCurrency(next);
    setMessage('');
    if (next === 'stars' || next === 'gift') chooseMethod(next);
    else if (next === 'USDT') chooseUsdtSource(usdtSource);
    else chooseTonSource(tonSource);
  };

  // Where USDT can come from: Crypto Bot, then the networks the server
  // offers (TRON first).
  const usdtSources: Array<{ key: UsdtSource; label: string }> = [
    { key: 'cryptobot', label: 'Crypto Bot' },
    ...chainNetworks.map((network) => ({ key: network.network as UsdtSource, label: network.label })),
  ];
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessageText] = useState('');
  const [messageTone, setMessageTone] = useState<'success' | 'warning'>('warning');
  // Good news (payment received, invoice opened) in the calm style, problems
  // in the warning one - whatever the payment method.
  const setMessage = (text: string, tone: 'success' | 'warning' = 'warning') => {
    setMessageText(text);
    setMessageTone(tone);
  };
  const [quote, setQuote] = useState<DepositQuoteResponse | null>(null);
  const [isBonusTermsOpen, setIsBonusTermsOpen] = useState(false);
  // True until the first price arrives: "rate unavailable" only after a failed request.
  const [isQuoteLoading, setIsQuoteLoading] = useState(true);
  // Deposit by gift: shown only when the gift account is set up and accepts
  // some collection.
  const [giftInfo, setGiftInfo] = useState<GiftDepositInfo | null>(null);
  // The player's own gifts: slower to read, loaded alongside (null: loading).
  const [playerGifts, setPlayerGifts] = useState<PlayerDepositGifts | null>(null);
  const canDepositGift = Boolean(giftInfo?.available && giftInfo.account);

  useEffect(() => {
    let isCurrent = true;

    // Both at once: the tab appears as soon as the quick answer is in, and
    // the gifts are usually there by the time it is opened.
    TransactionsService.getGiftDepositInfo()
      .then((info) => {
        if (isCurrent) setGiftInfo(info);
      })
      .catch((error) => console.error('Failed to load gift deposit info:', error));

    TransactionsService.getPlayerDepositGifts()
      .then((gifts) => {
        if (isCurrent) setPlayerGifts(gifts);
      })
      .catch((error) => {
        console.error('Failed to load player gifts:', error);
        if (isCurrent) setPlayerGifts({ gifts: [], gifts_visible: false });
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const [tonConnectUI] = useTonConnectUI();
  const tonWallet = useTonWallet();
  const tonAddress = useTonAddress();
  const telegramWebApp = getTelegramWebApp();
  const canUseInvoice = Boolean(telegramWebApp?.openInvoice);
  const canUseTonWallet = Boolean(tonWallet);
  const paymentPreview = getPaymentPreview(method, balanceAmount, cryptoAsset, quote, t);
  const infoText = method === 'stars'
    ? t(canUseInvoice ? 'wallet.deposit.info.stars_by_card' : 'wallet.deposit.info.stars_unavailable')
    : method === 'wallet' && walletAsset === 'TON'
      ? (canUseTonWallet
        ? t('wallet.deposit.info.wallet_connected', { address: shortenAddress(tonAddress || user?.wallet?.address || '') })
        : t('wallet.deposit.info.wallet_disconnected'))
      : '';

  useEffect(() => {
    let isCurrent = true;

    // "Loading" from the moment the amount changes (and on first open), so the
    // old price or "rate unavailable" is never shown while a new one is coming.
    setIsQuoteLoading(true);

    const timeoutId = window.setTimeout(() => {
      TransactionsService.getDepositQuote(balanceAmount)
        .then((nextQuote) => {
          if (isCurrent) {
            setQuote(nextQuote);
          }
        })
        .catch((error) => {
          console.error('Failed to load deposit quote:', error);
          if (isCurrent) {
            setQuote(null);
          }
        })
        .finally(() => {
          // A newer amount owns the loading state; an older answer must not end it.
          if (isCurrent) {
            setIsQuoteLoading(false);
          }
        });
    }, 250);

    return () => {
      isCurrent = false;
      window.clearTimeout(timeoutId);
    };
  }, [balanceAmount]);

  // The bonus on a first money deposit (not on gifts): what it is, what
  // this sum brings, and what has to be done before it can be withdrawn.
  const bonus = quote?.first_deposit_bonus?.available && currency !== 'gift' ? quote.first_deposit_bonus : null;
  const formatMoney = (value: number) => Number(value).toFixed(2).replace(/\.00$/, '');
  // With a sum in the form the total is the main line ("10 $ will come to
  // the balance: 5 + 5 bonus"); for a transfer to an address, where the sum
  // is not known beforehand, the offer itself. The rules of wagering open on
  // a tap.
  const bonusTotal = bonus && !isChainDeposit && bonus.amount > 0 ? balanceAmount + bonus.amount : 0;
  const bonusNote = bonus ? (
    <div
      id="deposit-bonus"
      className="flex flex-col gap-1 rounded-[10px] border border-[rgba(87,211,122,0.45)] bg-[rgba(87,211,122,0.08)] px-3 py-2.5"
    >
      {bonusTotal > 0 ? (
        <>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs leading-4 text-[#57d37a]">{t('wallet.deposit.bonus.total_label')}</span>
            {/* What the bonus adds: the percent while the whole deposit is
                matched, the sum once it is over the bonus's ceiling. */}
            <span className="rounded-[6px] bg-[#57d37a] px-1.5 text-xs font-bold leading-5 text-[#052e16]">
              {bonus.amount >= (balanceAmount * bonus.percent) / 100 - 0.005
                ? `+${bonus.percent}%`
                : `+${formatMoney(bonus.amount)} $`}
            </span>
          </div>
          <span className="text-[28px] font-bold leading-8 text-white">{formatMoney(bonusTotal)} $</span>
          <span className="text-sm leading-5 text-[var(--color-text)]">
            {t('wallet.deposit.bonus.split', { amount: formatMoney(balanceAmount), bonus: formatMoney(bonus.amount) })}
          </span>
        </>
      ) : (
        <span className="text-sm font-semibold leading-5 text-[#57d37a]">
          {t('wallet.deposit.bonus.title', { percent: bonus.percent, max: formatMoney(bonus.max) })}
        </span>
      )}
      <button
        type="button"
        className="mt-0.5 inline-flex items-center gap-1 self-start text-xs leading-5 text-[rgba(148,154,162,0.95)]"
        aria-expanded={isBonusTermsOpen}
        onClick={() => setIsBonusTermsOpen((open) => !open)}
      >
        {t('wallet.deposit.bonus.terms_link')}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isBonusTermsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {isBonusTermsOpen ? (
        <span className="text-xs leading-5 text-[rgba(148,154,162,0.95)]">
          {t('wallet.deposit.bonus.title', { percent: bonus.percent, max: formatMoney(bonus.max) })}. {t('wallet.deposit.bonus.terms', { times: bonus.wager_multiplier, min: bonus.min_cashout_multiplier })}
        </span>
      ) : null}
    </div>
  ) : null;

  const openUrl = (url: string) => {
    if (telegramWebApp?.openTelegramLink && url.includes('t.me')) {
      telegramWebApp.openTelegramLink(url);
      return;
    }

    if (telegramWebApp?.openLink) {
      telegramWebApp.openLink(url);
      return;
    }

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleStarsDeposit = async () => {
    if (!user?.telegram_id) {
      setMessage(t('wallet.deposit.messages.telegram_only'));
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage('');

      const invoice = await TransactionsService.createDepositInvoice(paymentPreview.requestAmount);

      // Telegram's own sheet. It refuses (throws) when the app runs without
      // Telegram's launch data - the page was reloaded and lost it, and the
      // script then takes Telegram for a version too old to pay. The invoice
      // link opens the same sheet through Telegram itself, so it is the way
      // out; the refusal is counted, to see how often it happens.
      let sheetOpened = false;
      if (telegramWebApp?.openInvoice) {
        try {
          telegramWebApp.openInvoice(invoice.invoiceUrl, (status) => {
          if (status === 'paid' || status === 'pending') {
            setMessage(t('wallet.deposit.messages.payment_received'), 'success');
            scheduleWalletRefresh(checkAuth, user?.balance);
            return;
          }

          if (status === 'cancelled') {
            setMessage(t('wallet.deposit.messages.payment_cancelled'));
            return;
          }

          if (status === 'failed') {
            setMessage(t('wallet.deposit.messages.payment_failed'));
            return;
          }

          setMessage(t('wallet.deposit.messages.invoice_status', { status }));
          });
          sheetOpened = true;
        } catch (error) {
          track('deposit_error', {
            method: 'stars',
            error: error instanceof Error ? error.message.slice(0, 40) : 'unknown',
            telegram: Boolean(telegramWebApp?.initData),
          });
        }
      }
      if (sheetOpened) return;

      if (telegramWebApp?.openTelegramLink) {
        telegramWebApp.openTelegramLink(invoice.invoiceUrl);
      } else {
        openUrl(invoice.invoiceUrl);
      }

      setMessage(t('wallet.deposit.messages.invoice_opened'), 'success');
    } catch (error) {
      if (isApiError(error)) {
        setMessage(error.message);
      } else {
        setMessage(t('wallet.deposit.messages.invoice_failed'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCryptoBotDeposit = async () => {
    try {
      setIsSubmitting(true);
      setMessage('');

      const result = await TransactionsService.createCryptoBotInvoice(paymentPreview.requestAmount, cryptoAsset);
      const invoiceUrl =
        result.invoice.mini_app_invoice_url ||
        result.invoice.web_app_invoice_url ||
        result.invoice.pay_url ||
        result.invoice.bot_invoice_url;

      if (!invoiceUrl) {
        throw new Error('Crypto Bot invoice URL is missing');
      }

      openUrl(invoiceUrl);
      setMessage(t('wallet.deposit.messages.cryptobot_opened', { asset: cryptoAsset }), 'success');
      scheduleWalletRefresh(checkAuth, user?.balance);
    } catch (error) {
      if (isApiError(error)) {
        setMessage(error.message);
      } else {
        setMessage(t('wallet.deposit.messages.cryptobot_failed'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWalletDeposit = async () => {
    if (!tonWallet) {
      await tonConnectUI.openModal();
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage('');

      // Link the connected wallet if none is saved or another one was saved.
      if (tonWallet.account && user?.wallet?.address !== tonWallet.account.address) {
        await TransactionsService.connectWallet({
          address: tonWallet.account.address,
          chain: Number(tonWallet.account.chain),
          publicKey: tonWallet.account.publicKey || 'unknown',
          walletStateInit: tonWallet.account.walletStateInit || 'unknown',
        });
        await checkAuth();
      }

      const result = await TransactionsService.createWalletDeposit(paymentPreview.requestAmount);
      const payload = buildCommentPayload(result.memo);

      await tonConnectUI.sendTransaction({
        validUntil: Math.floor(Date.now() / 1000) + 600,
        messages: [
          {
            address: result.treasuryAddress,
            amount: toNanoString(result.paymentAmount),
            payload,
          }
        ]
      });

      setMessage(t('wallet.deposit.messages.wallet_sent'), 'success');
      scheduleWalletRefresh(checkAuth, user?.balance);
    } catch (error) {
      if (isApiError(error)) {
        setMessage(error.message);
      } else {
        setMessage(t('wallet.deposit.messages.wallet_failed'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeposit = async () => {
    track('deposit_submit', { method, amount: balanceAmount, entry });

    if (method === 'wallet') {
      await handleWalletDeposit();
      return;
    }

    if (method === 'cryptobot') {
      await handleCryptoBotDeposit();
      return;
    }

    await handleStarsDeposit();
  };

  return (
    <ShadowContainer className="mx-auto">
      <div id="deposit-form" className={appSectionClass}>
        <span className={appTitleClass}>{t('wallet.deposit.title')}</span>
        <div className={`${appSegmentedClass} grid-cols-4`}>
          <button className={appSegmentButtonClassName(currency === 'stars')} type="button" onClick={() => chooseCurrency('stars')}>{t('wallet.deposit.currencies.stars')}</button>
          <button className={appSegmentButtonClassName(currency === 'USDT')} type="button" onClick={() => chooseCurrency('USDT')}>{t('wallet.deposit.currencies.usdt')}</button>
          <button className={appSegmentButtonClassName(currency === 'TON')} type="button" onClick={() => chooseCurrency('TON')}>{t('wallet.deposit.currencies.ton')}</button>
          <button className={appSegmentButtonClassName(currency === 'gift')} type="button" onClick={() => chooseCurrency('gift')}>{t('wallet.deposit.currencies.gift')}</button>
        </div>
        {method === 'gift' && !canDepositGift ? (
          // Always a tab, as the other methods; says so when it cannot be used.
          <span className={appInfoTextClass}>
            {giftInfo === null ? t('wallet.deposit.gift.loading') : t('wallet.deposit.gift.unavailable')}
          </span>
        ) : method === 'gift' && giftInfo?.account ? (
          <div className="flex flex-col gap-4">
            {/* 1. The player's gifts: tap one to open it in Telegram and pass it on. */}
            <div className="flex flex-col gap-1.5">
              <span className={appFieldLabelClass}>{t('wallet.deposit.gift.yours')}</span>
              {playerGifts === null ? (
                <div className="rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-3 text-sm text-[var(--color-muted)]">
                  {t('wallet.deposit.gift.yours_loading')}
                </div>
              ) : !playerGifts.gifts_visible || playerGifts.gifts.length === 0 ? (
                <div className="rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-3 text-sm text-[var(--color-text)]">
                  {playerGifts.gifts_visible ? t('wallet.deposit.gift.yours_empty') : t('wallet.deposit.gift.yours_failed')}
                  <span className="mt-1 block text-xs text-[var(--color-muted)]">{t('wallet.deposit.gift.yours_hint')}</span>
                </div>
              ) : (
                playerGifts.gifts.map((gift) => (
                  <a
                    key={gift.slug}
                    href={`https://t.me/nft/${gift.slug}`}
                    onClick={(event) => {
                      event.preventDefault();
                      openUrl(`https://t.me/nft/${gift.slug}`);
                    }}
                    className="flex items-center justify-between gap-3 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-2.5 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <PlayerGiftPicture gift={gift} />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-white">{gift.title}</span>
                        {gift.model ? <span className="truncate text-xs text-[var(--color-muted)]">{gift.model}</span> : null}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end">
                      {gift.status === 'accepted' && gift.credit !== null ? (
                        <span className="font-semibold text-white">{t('wallet.deposit.gift.credit', { amount: gift.credit.toFixed(2) })}</span>
                      ) : gift.status === 'review' ? (
                        <>
                          {gift.estimate !== null ? (
                            <span className="font-semibold text-white">{t('wallet.deposit.gift.estimate', { amount: gift.estimate.toFixed(2) })}</span>
                          ) : null}
                          <span className="text-xs text-[var(--color-muted)]">{t('wallet.deposit.gift.review')}</span>
                        </>
                      ) : (
                        <span className="text-xs text-[var(--color-muted)]">{t('wallet.deposit.gift.not_accepted')}</span>
                      )}
                    </span>
                  </a>
                ))
              )}
            </div>

            {/* 2. How: three short steps. */}
            <div className="flex flex-col gap-1.5">
              <span className={appFieldLabelClass}>{t('wallet.deposit.gift.how_title')}</span>
              <ol className="flex flex-col gap-2 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-3 text-sm text-[var(--color-text)]">
                {[
                  t('wallet.deposit.gift.step_open'),
                  t('wallet.deposit.gift.step_transfer', { account: giftInfo.account }),
                  t('wallet.deposit.gift.step_credit'),
                ].map((step, index) => (
                  <li key={index} className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[rgba(59,146,187,0.16)] text-xs font-semibold text-[var(--color-primary)]">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ) : (
        <div className="flex flex-col gap-3">
          {currency === 'USDT' && usdtSources.length > 1 ? (
            <div className={`${appSegmentedClass} ${usdtSources.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
              {usdtSources.map((source) => (
                <button
                  key={source.key}
                  className={appCompactSegmentButtonClassName(usdtSource === source.key)}
                  type="button"
                  onClick={() => chooseUsdtSource(source.key)}
                >
                  {source.label}
                </button>
              ))}
            </div>
          ) : null}
          {currency === 'TON' ? (
            <div className={`${appSegmentedClass} grid-cols-2`}>
              <button className={appCompactSegmentButtonClassName(tonSource === 'cryptobot')} type="button" onClick={() => chooseTonSource('cryptobot')}>
                {t('wallet.deposit.sources.cryptobot')}
              </button>
              <button className={appCompactSegmentButtonClassName(tonSource === 'wallet')} type="button" onClick={() => chooseTonSource('wallet')}>
                {t('wallet.deposit.sources.ton_wallet')}
              </button>
            </div>
          ) : null}
          {isChainDeposit ? (
            chainNetworks.find((network) => network.network === walletAsset)?.coming_soon ? (
              <span className={appInfoTextClass}>
                {t('wallet.deposit.chain.coming_soon', { label: chainNetworks.find((network) => network.network === walletAsset)?.label })}
              </span>
            ) : (
              <>
              {bonusNote}
              <ChainAddressPanel state={chainState} address={chainAddress?.network === walletAsset ? chainAddress : null} />
              </>
            )
          ) : (
          <>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            <label className={appFieldGroupClass}>
              <span className={appFieldLabelClass}>{t('wallet.deposit.fields.balance_amount')}</span>
              <div className="relative">
                <AmountInput
                  className={appInputClassName('pr-9')}
                  decimals={2}
                  placeholder={t('wallet.deposit.fields.balance_amount')}
                  value={balanceAmount}
                  onValueChange={(value) => setBalanceAmount(normalizeBalanceAmount(String(value)))}
                />
                {/* Same sign and position as the balance in the header ("100.10 $"). */}
                <span
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[rgba(148,154,162,0.9)]"
                  aria-hidden="true"
                >
                  $
                </span>
              </div>
            </label>
            <label className={appFieldGroupClass}>
              <span className={appFieldLabelClass}>{paymentPreview.label}</span>
              {paymentPreview.isStars && !isQuoteLoading ? (
                // Stars amount: a star icon stands in for the "XTR" code.
                <div className={appInputClassName(`${appInputReadonlyClass} flex items-center gap-1.5`)}>
                  <span>{paymentPreview.displayValue}</span>
                  <Star className="h-4 w-4 shrink-0 fill-[#f5b400] text-[#f5b400]" aria-hidden="true" />
                  <span className="sr-only">Telegram Stars</span>
                </div>
              ) : (
                <input
                  className={appInputClassName(appInputReadonlyClass)}
                  type="text"
                  value={isQuoteLoading ? t('wallet.deposit.fields.loading_quote') : paymentPreview.displayValue}
                  readOnly
                />
              )}
            </label>
          </div>
          {bonusNote}
          <button
            className={appPrimaryButtonClassName()}
            disabled={isSubmitting}
            type="button"
            onClick={() => void handleDeposit()}
          >
            {isSubmitting
              ? t('wallet.shared.processing')
              : method === 'wallet' && !tonWallet
                ? t('wallet.shared.connect_ton')
                : bonusTotal > 0
                  ? t('wallet.deposit.bonus.submit', { total: formatMoney(bonusTotal) })
                  : t('wallet.deposit.deposit')}
          </button>
          </>
          )}
        </div>
        )}
        {/* A note only where the player has something to do or should know:
            Stars outside Telegram, and which TON wallet is connected. */}
        {infoText ? (
          <div className="border-t border-[rgba(43,48,55,0.95)] pt-2">
            <span className={appInfoTextClass}>{infoText}</span>
          </div>
        ) : null}
        {message ? <span className={messageTone === 'success' ? appStatusSuccessClass : appStatusWarningClass}>{message}</span> : null}
      </div>
    </ShadowContainer>
  );
}

// The player's permanent USDT address in a network: copy it, paste it in
// the exchange's withdrawal form. Credited by the server when it arrives.
function ChainAddressPanel({ state, address }: { state: 'idle' | 'loading' | 'failed'; address: ChainDepositAddress | null }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  if (state === 'failed') return <span className={appInfoTextClass}>{t('wallet.deposit.chain.failed')}</span>;
  if (!address) return <span className={appInfoTextClass}>{t('wallet.deposit.chain.loading')}</span>;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address.address);
    } catch {
      // Older webviews: select-and-copy through a hidden field.
      const field = document.createElement('textarea');
      field.value = address.address;
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    track('deposit_chain_copy', { network: address.network });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <span className={appFieldLabelClass}>{t('wallet.deposit.chain.address_title', { title: address.title, label: address.label })}</span>
        <div className="flex items-center gap-2 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-3">
          <span className="min-w-0 flex-1 break-all font-mono text-sm text-white">{address.address}</span>
          <button className={appCompactSegmentButtonClassName(copied)} type="button" onClick={() => void copy()}>
            {copied ? t('wallet.deposit.chain.copied') : t('wallet.deposit.chain.copy')}
          </button>
        </div>
      </div>
      {/* The terms; the network is in the label above the address. */}
      <span className={`text-sm ${address.below_min_lost ? 'text-[#f5b400]' : 'text-[var(--color-muted)]'}`}>
        {t(address.below_min_lost ? 'wallet.deposit.chain.terms_lost' : 'wallet.deposit.chain.terms', { min: address.min_usdt })}
      </span>
    </div>
  );
}

// The gift's model on its backdrop, as Telegram draws it. Falls back to an
// emoji if the picture is missing or fails to load.
function PlayerGiftPicture({ gift }: { gift: PlayerGift }) {
  const [failed, setFailed] = useState(false);
  const center = gift.backdrop_colors?.center;
  const edge = gift.backdrop_colors?.edge;

  return (
    <span
      className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-[rgba(255,255,255,0.04)]"
      style={center && edge ? { background: `radial-gradient(circle, ${center} 0%, ${edge} 100%)` } : undefined}
      aria-hidden="true"
    >
      {gift.image && !failed ? (
        <img
          className="h-9 w-9 object-contain"
          src={`${Config.data.api.http.baseURL.replace(/\/$/, '')}/${gift.image}`}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-xl leading-none">{'\u{1F381}'}</span>
      )}
    </span>
  );
}

// In cents, at least 1 (the server does the same).
function normalizeBalanceAmount(value: string) {
  const amount = Math.round(Number(value) * 100) / 100;

  if (!Number.isFinite(amount) || amount <= 0) {
    return 1;
  }

  return Math.max(1, amount);
}

function getPaymentPreview(
  method: DepositMethod,
  balanceAmount: number,
  cryptoAsset: CryptoAsset,
  quote: DepositQuoteResponse | null,
  t: (key: string, options?: Record<string, unknown>) => string
): { requestAmount: number; displayValue: string; label: string; isStars?: boolean } {
  if (quote) {
    if (method === 'wallet') {
      const walletQuote = quote.methods.wallet;

      return {
        requestAmount: quote.balanceAmount,
        displayValue: walletQuote
          ? `${formatDisplayAmount(walletQuote.amount)} ${walletQuote.currency}`
          : t('wallet.deposit.fields.quote_unavailable'),
        label: t('wallet.deposit.fields.pay_amount'),
      };
    }

    if (method === 'cryptobot') {
      const cryptoQuote = quote.methods.cryptobot?.[cryptoAsset];

      return {
        requestAmount: quote.balanceAmount,
        displayValue: cryptoQuote
          ? `${formatDisplayAmount(cryptoQuote.amount)} ${cryptoQuote.currency}`
          : t('wallet.deposit.fields.quote_unavailable'),
        // The player pays Crypto Pay's fee on top: said where the sum is shown.
        label: quote.cryptobotFeePercent
          ? t('wallet.deposit.fields.pay_amount_fee', { fee: quote.cryptobotFeePercent })
          : t('wallet.deposit.fields.pay_amount'),
      };
    }

    return {
      requestAmount: quote.balanceAmount,
      displayValue: String(quote.methods.stars.amount),
      isStars: true,
      label: t('wallet.deposit.fields.pay_amount'),
    };
  }

  // No quote loaded: the real price is unknown, so none is shown.
  return {
    requestAmount: normalizeBalanceAmount(String(balanceAmount)),
    displayValue: t('wallet.deposit.fields.quote_unavailable'),
    label: t('wallet.deposit.fields.pay_amount'),
  };
}

function toNanoString(value: number) {
  return String(Math.round(Number(value) * 1_000_000_000));
}

function buildCommentPayload(comment: string) {
  const cell = beginCell().storeUint(0, 32).storeStringTail(comment).endCell();
  return toBase64(cell.toBoc());
}

function toBase64(data: Uint8Array) {
  let binary = '';

  data.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return window.btoa(binary);
}

function shortenAddress(value: string) {
  if (!value) {
    return '';
  }

  if (value.length <= 12) {
    return value;
  }

  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}

function formatDisplayAmount(value: number) {
  return Number(value).toFixed(4).replace(/\.?0+$/, '');
}
