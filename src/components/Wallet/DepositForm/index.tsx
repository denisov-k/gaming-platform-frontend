import { useEffect, useState } from 'react';
import { beginCell } from '@ton/core';
import { useTonAddress, useTonConnectUI, useTonWallet } from '@tonconnect/ui-react';
import { Coins } from 'lucide-react';

import TransactionsService, { type DepositQuoteResponse } from '@/services/Transactions';
import { useTranslation } from "react-i18next";
import { ShadowContainer } from "@/ui/shadow-container";
import { useAuth } from "@/hooks/use-auth";
import { getTelegramWebApp } from "@/utils/telegram";
import { isApiError } from "@/services/ApiError";
import {
  appAltSegmentButtonClassName,
  appFieldGroupClass,
  appFieldLabelClass,
  appInfoTextClass,
  appInputClassName,
  appInputReadonlyClass,
  appKickerClass,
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

type DepositMethod = 'stars' | 'wallet' | 'cryptobot';
type CryptoAsset = 'TON' | 'USDT' | 'TRX';

const cryptoAssets: CryptoAsset[] = ['TON', 'USDT', 'TRX'];

export function DepositForm() {
  const { t } = useTranslation();
  const { user, checkAuth } = useAuth();

  const [balanceAmount, setBalanceAmount] = useState(50);
  const [method, setMethod] = useState<DepositMethod>('stars');
  const [cryptoAsset, setCryptoAsset] = useState<CryptoAsset>('TON');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [quote, setQuote] = useState<DepositQuoteResponse | null>(null);
  const [isQuoteLoading, setIsQuoteLoading] = useState(false);

  const [tonConnectUI] = useTonConnectUI();
  const tonWallet = useTonWallet();
  const tonAddress = useTonAddress();
  const telegramWebApp = getTelegramWebApp();
  const canUseInvoice = Boolean(telegramWebApp?.openInvoice);
  const canUseTonWallet = Boolean(tonWallet);
  const paymentPreview = getPaymentPreview(method, balanceAmount, cryptoAsset, quote, t);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setIsQuoteLoading(true);
      TransactionsService.getDepositQuote(balanceAmount)
        .then((nextQuote) => {
          setQuote(nextQuote);
        })
        .catch((error) => {
          console.error('Failed to load deposit quote:', error);
          setQuote(null);
        })
        .finally(() => {
          setIsQuoteLoading(false);
        });
    }, 250);

    return () => {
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
            setMessage(t('wallet.deposit.messages.payment_received'));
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

      setMessage(t('wallet.deposit.messages.invoice_opened'));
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
      setMessage(t('wallet.deposit.messages.cryptobot_opened', { asset: cryptoAsset }));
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

      if (!user?.wallet && tonWallet.account) {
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

      setMessage(t('wallet.deposit.messages.wallet_sent'));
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
        <div className="flex items-center gap-3">
          <Coins className="h-6 w-6 shrink-0 text-[var(--color-primary)]" />
          <div className="flex flex-col gap-1">
            <span className={appKickerClass}>{t('wallet.shared.kicker')}</span>
            <span className={appTitleClass}>{t('wallet.deposit.title')}</span>
          </div>
        </div>
        <div className={`${appSegmentedClass} grid-cols-3`}>
          <button className={appSegmentButtonClassName(method === 'stars')} type="button" onClick={() => setMethod('stars')}>{t('wallet.deposit.methods.stars')}</button>
          <button className={appSegmentButtonClassName(method === 'wallet')} type="button" onClick={() => setMethod('wallet')}>{t('wallet.deposit.methods.wallet')}</button>
          <button className={appSegmentButtonClassName(method === 'cryptobot')} type="button" onClick={() => setMethod('cryptobot')}>{t('wallet.deposit.methods.cryptobot')}</button>
        </div>
        <div className="flex flex-col gap-3">
          {method === 'cryptobot' ? (
            <div className="grid grid-cols-3 gap-1.5">
              {cryptoAssets.map((asset) => (
                <button
                  key={asset}
                  className={appAltSegmentButtonClassName(cryptoAsset === asset)}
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
              <input
                className={appInputClassName()}
                type="number"
                min="1"
                max="100000"
                step="1"
                placeholder={t('wallet.deposit.fields.balance_amount')}
                value={balanceAmount}
                onChange={(e) => setBalanceAmount(normalizeBalanceAmount(e.target.value))}
              />
            </label>
            <label className={appFieldGroupClass}>
              <span className={appFieldLabelClass}>{paymentPreview.label}</span>
              <input
                className={appInputClassName(appInputReadonlyClass)}
                type="text"
                value={isQuoteLoading ? t('wallet.deposit.fields.loading_quote') : paymentPreview.displayValue}
                readOnly
              />
            </label>
          </div>
          <button
            className={appPrimaryButtonClassName()}
            disabled={isSubmitting}
            type="button"
            onClick={() => void handleDeposit()}
          >
            {isSubmitting ? t('wallet.shared.processing') : t('wallet.deposit.deposit')}
          </button>
        </div>
        <div className="border-t border-[rgba(43,48,55,0.95)] pt-2">
        <span className={appInfoTextClass}>
            {method === 'stars' && canUseInvoice
              ? t('wallet.deposit.info.stars_available')
              : null}
          {method === 'stars' && !canUseInvoice
            ? t('wallet.deposit.info.stars_unavailable')
            : null}
          {method === 'wallet'
            ? canUseTonWallet
              ? t('wallet.deposit.info.wallet_connected', { address: shortenAddress(tonAddress || user?.wallet?.address || '') })
              : t('wallet.deposit.info.wallet_disconnected')
            : null}
          {method === 'cryptobot'
            ? t('wallet.deposit.info.cryptobot')
            : null}
          </span>
        </div>
        {message ? <span className={method === 'stars' ? appStatusSuccessClass : appStatusWarningClass}>{message}</span> : null}
      </div>
    </ShadowContainer>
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
) {
  if (quote) {
    if (method === 'wallet') {
      return {
        requestAmount: quote.balanceAmount,
        displayValue: `${formatDisplayAmount(quote.methods.wallet.amount)} ${quote.methods.wallet.currency}`,
        label: t('wallet.deposit.fields.pay_amount'),
      };
    }

    if (method === 'cryptobot') {
      const cryptoQuote = quote.methods.cryptobot[cryptoAsset];

      return {
        requestAmount: quote.balanceAmount,
        displayValue: `${formatDisplayAmount(cryptoQuote.amount)} ${cryptoQuote.currency}`,
        label: t('wallet.deposit.fields.pay_amount'),
      };
    }

    return {
      requestAmount: quote.balanceAmount,
      displayValue: `${quote.methods.stars.amount} ${quote.methods.stars.currency}`,
      label: t('wallet.deposit.fields.pay_amount'),
    };
  }

  const normalizedAmount = normalizeBalanceAmount(String(balanceAmount));

  if (method === 'wallet') {
    return {
      requestAmount: normalizedAmount,
      displayValue: `${formatDisplayAmount(normalizedAmount)} TON`,
      label: t('wallet.deposit.fields.pay_amount'),
    };
  }

  if (method === 'cryptobot') {
    return {
      requestAmount: normalizedAmount,
      displayValue: `${formatDisplayAmount(normalizedAmount)} ${cryptoAsset}`,
      label: t('wallet.deposit.fields.pay_amount'),
    };
  }

  return {
    requestAmount: normalizedAmount,
    displayValue: `${normalizedAmount} XTR`,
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
