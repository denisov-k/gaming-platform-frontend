import { useEffect, useState } from 'react';
import { beginCell } from '@ton/core';
import { useTonAddress, useTonConnectUI, useTonWallet } from '@tonconnect/ui-react';
import { Star } from 'lucide-react';

import TransactionsService, {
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

function scheduleWalletRefresh(checkAuth: () => Promise<void>) {
  const refresh = () => {
    void checkAuth();
    window.dispatchEvent(new CustomEvent('wallet:history-updated'));
  };

  refresh();
  window.setTimeout(refresh, 1500);
  window.setTimeout(refresh, 4000);
  window.setTimeout(refresh, 9000);
}

type DepositMethod = 'stars' | 'wallet' | 'cryptobot' | 'gift';
type CryptoAsset = 'TON' | 'USDT' | 'TRX';

// USDT first: a stable price, the most common way to top up.
const cryptoAssets: CryptoAsset[] = ['USDT', 'TON', 'TRX'];

export function DepositForm() {
  const { t } = useTranslation();
  const { user, checkAuth } = useAuth();

  const [balanceAmount, setBalanceAmount] = useState(50);
  // Crypto Bot is the main way to top up: first in the list and open by default.
  const [method, setMethod] = useState<DepositMethod>('cryptobot');
  const [cryptoAsset, setCryptoAsset] = useState<CryptoAsset>('USDT');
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
    ? (canUseInvoice ? '' : t('wallet.deposit.info.stars_unavailable'))
    : method === 'wallet'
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

      if (telegramWebApp?.openInvoice) {
        telegramWebApp.openInvoice(invoice.invoiceUrl, (status) => {
          if (status === 'paid' || status === 'pending') {
            setMessage(t('wallet.deposit.messages.payment_received'), 'success');
            scheduleWalletRefresh(checkAuth);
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
        return;
      }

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
      scheduleWalletRefresh(checkAuth);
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
      scheduleWalletRefresh(checkAuth);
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
          <button className={appSegmentButtonClassName(method === 'cryptobot')} type="button" onClick={() => setMethod('cryptobot')}>{t('wallet.deposit.methods.cryptobot')}</button>
          <button className={appSegmentButtonClassName(method === 'stars')} type="button" onClick={() => setMethod('stars')}>{t('wallet.deposit.methods.stars')}</button>
          <button className={appSegmentButtonClassName(method === 'wallet')} type="button" onClick={() => setMethod('wallet')}>{t('wallet.deposit.methods.wallet')}</button>
          <button className={appSegmentButtonClassName(method === 'gift')} type="button" onClick={() => setMethod('gift')}>{t('wallet.deposit.methods.gift')}</button>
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
          {method === 'cryptobot' ? (
            <div className={`${appSegmentedClass} grid-cols-3`}>
              {cryptoAssets.map((asset) => (
                <button
                  key={asset}
                  className={appCompactSegmentButtonClassName(cryptoAsset === asset)}
                  type="button"
                  onClick={() => setCryptoAsset(asset)}
                >
                  {asset}
                </button>
              ))}
            </div>
          ) : null}
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            <label className={appFieldGroupClass}>
              <span className={appFieldLabelClass}>{t('wallet.deposit.fields.balance_amount')}</span>
              <div className="relative">
                <AmountInput
                  className={appInputClassName('pr-9')}
                  decimals={0}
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
                : t('wallet.deposit.deposit')}
          </button>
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

function normalizeBalanceAmount(value: string) {
  const amount = Math.round(Number(value));

  if (!Number.isFinite(amount) || amount <= 0) {
    return 1;
  }

  return amount;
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
        label: t('wallet.deposit.fields.pay_amount'),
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
