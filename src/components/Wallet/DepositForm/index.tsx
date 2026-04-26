import { useEffect, useState } from 'react';
import { ReactSVG } from "react-svg";
import { beginCell } from '@ton/core';
import { useTonAddress, useTonConnectUI, useTonWallet } from '@tonconnect/ui-react';

import TransactionsService, { type DepositQuoteResponse } from '@/services/Transactions';
import TonIcon from "@/assets/images/wallet/ton.svg";
import { useTranslation } from "react-i18next";
import { ShadowContainer } from "@/ui/shadow-container";
import { useAuth } from "@/hooks/use-auth";
import { getTelegramWebApp } from "@/utils/telegram";
import { isApiError } from "@/services/ApiError";
import {
  appFieldGroupClass,
  appFieldLabelClass,
  appHintTextClass,
  appInfoTextClass,
  appInputClassName,
  appInputReadonlyClass,
  appPrimaryButtonClassName,
  appSectionClass,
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
  const paymentPreview = getPaymentPreview(method, balanceAmount, cryptoAsset, quote);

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
      setMessage('Invoice payments are available only for Telegram accounts.');
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage('');

      const invoice = await TransactionsService.createDepositInvoice(paymentPreview.requestAmount);

      if (telegramWebApp?.openInvoice) {
        telegramWebApp.openInvoice(invoice.invoiceUrl, (status) => {
          if (status === 'paid' || status === 'pending') {
            setMessage('Payment received. Balance will refresh in a few seconds.');
            scheduleWalletRefresh(checkAuth);
            return;
          }

          if (status === 'cancelled') {
            setMessage('Payment was cancelled.');
            return;
          }

          if (status === 'failed') {
            setMessage('Payment failed. Please try again.');
            return;
          }

          setMessage(`Invoice status: ${status}`);
        });
        return;
      }

      if (telegramWebApp?.openTelegramLink) {
        telegramWebApp.openTelegramLink(invoice.invoiceUrl);
      } else {
        openUrl(invoice.invoiceUrl);
      }

      setMessage('Invoice opened. Complete the payment in Telegram, then return here.');
    } catch (error) {
      if (isApiError(error)) {
        setMessage(error.message);
      } else {
        setMessage('Failed to create invoice. Please try again.');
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
      setMessage(`Crypto Bot invoice opened for ${cryptoAsset}. Balance will refresh after payment confirmation.`);
      scheduleWalletRefresh(checkAuth);
    } catch (error) {
      if (isApiError(error)) {
        setMessage(error.message);
      } else {
        setMessage('Failed to create Crypto Bot invoice. Please try again.');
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

      setMessage('Transfer sent. Balance will refresh after TON confirmation.');
      scheduleWalletRefresh(checkAuth);
    } catch (error) {
      if (isApiError(error)) {
        setMessage(error.message);
      } else {
        setMessage('Failed to create wallet payment. Please try again.');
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
    <ShadowContainer>
      <div id="deposit-form" className={appSectionClass}>
        <div className="flex items-center gap-3">
          <ReactSVG src={TonIcon} className="h-8 w-8 shrink-0" />
          <span className={appTitleClass}>Top up balance</span>
        </div>
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#06243a] p-1">
          <button className={`min-h-[48px] rounded-[18px] px-3 py-2 text-sm font-semibold transition-colors ${method === 'stars' ? 'bg-[#3b92bb] text-white' : 'text-[#9cc8de] hover:bg-[#0d3553]'}`} type="button" onClick={() => setMethod('stars')}>Stars</button>
          <button className={`min-h-[48px] rounded-[18px] px-3 py-2 text-sm font-semibold transition-colors ${method === 'wallet' ? 'bg-[#3b92bb] text-white' : 'text-[#9cc8de] hover:bg-[#0d3553]'}`} type="button" onClick={() => setMethod('wallet')}>Wallet</button>
          <button className={`min-h-[48px] rounded-[18px] px-3 py-2 text-sm font-semibold transition-colors ${method === 'cryptobot' ? 'bg-[#3b92bb] text-white' : 'text-[#9cc8de] hover:bg-[#0d3553]'}`} type="button" onClick={() => setMethod('cryptobot')}>Crypto Bot</button>
        </div>
        <div className="flex flex-col gap-4">
          {method === 'cryptobot' ? (
            <div className="grid grid-cols-3 gap-2">
              {cryptoAssets.map((asset) => (
                <button
                  key={asset}
                  className={`min-h-[48px] rounded-[18px] px-3 py-2 text-sm font-semibold transition-colors ${cryptoAsset === asset ? 'bg-[#ffd166] text-[#082032]' : 'bg-[#0d3553] text-[#d8eff9] hover:bg-[#13466c]'}`}
                  type="button"
                  onClick={() => setCryptoAsset(asset)}
                >
                  {asset}
                </button>
              ))}
            </div>
          ) : null}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label className={appFieldGroupClass}>
              <span className={appFieldLabelClass}>Balance top-up</span>
              <input
                className={appInputClassName()}
                type="number"
                min="1"
                max="100000"
                step="1"
                placeholder="Balance amount"
                value={balanceAmount}
                onChange={(e) => setBalanceAmount(normalizeBalanceAmount(e.target.value))}
              />
            </label>
            <label className={appFieldGroupClass}>
              <span className={appFieldLabelClass}>{paymentPreview.label}</span>
              <input
                className={appInputClassName(appInputReadonlyClass)}
                type="text"
                value={isQuoteLoading ? 'Loading quote...' : paymentPreview.displayValue}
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
            {isSubmitting ? 'Processing...' : t('wallet.deposit.deposit')}
          </button>
        </div>
        <span className={appInfoTextClass}>
          {method === 'stars' && canUseInvoice
            ? 'Pay with Telegram Stars and top up your internal balance 1:1.'
            : null}
          {method === 'stars' && !canUseInvoice
            ? 'Open this screen inside Telegram to pay with Stars.'
            : null}
          {method === 'wallet'
            ? canUseTonWallet
              ? `Connected wallet: ${shortenAddress(tonAddress || user?.wallet?.address || '')}`
              : 'Connect a TON wallet and send a transfer to the platform treasury.'
            : null}
          {method === 'cryptobot'
            ? 'Enter the balance amount once, then pay the converted amount in Crypto Bot.'
            : null}
        </span>
        <span className={appHintTextClass}>
          {method === 'stars'
            ? 'Stars invoices use whole XTR values.'
            : 'The preview field shows how much will be charged in the selected payment method.'}
        </span>
        {message ? <span className="text-sm leading-6 text-[#ffd166]">{message}</span> : null}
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
  quote: DepositQuoteResponse | null
) {
  if (quote) {
    if (method === 'wallet') {
      return {
        requestAmount: quote.balanceAmount,
        displayValue: `${formatDisplayAmount(quote.methods.wallet.amount)} ${quote.methods.wallet.currency}`,
        label: 'You will pay',
      };
    }

    if (method === 'cryptobot') {
      const cryptoQuote = quote.methods.cryptobot[cryptoAsset];

      return {
        requestAmount: quote.balanceAmount,
        displayValue: `${formatDisplayAmount(cryptoQuote.amount)} ${cryptoQuote.currency}`,
        label: 'You will pay',
      };
    }

    return {
      requestAmount: quote.balanceAmount,
      displayValue: `${quote.methods.stars.amount} ${quote.methods.stars.currency}`,
      label: 'You will pay',
    };
  }

  const normalizedAmount = normalizeBalanceAmount(String(balanceAmount));

  if (method === 'wallet') {
    return {
      requestAmount: normalizedAmount,
      displayValue: `${formatDisplayAmount(normalizedAmount)} TON`,
      label: 'You will pay',
    };
  }

  if (method === 'cryptobot') {
    return {
      requestAmount: normalizedAmount,
      displayValue: `${formatDisplayAmount(normalizedAmount)} ${cryptoAsset}`,
      label: 'You will pay',
    };
  }

  return {
    requestAmount: normalizedAmount,
    displayValue: `${normalizedAmount} XTR`,
    label: 'You will pay',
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
    return 'not connected';
  }

  if (value.length <= 12) {
    return value;
  }

  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}

function formatDisplayAmount(value: number) {
  return Number(value).toFixed(4).replace(/\.?0+$/, '');
}
