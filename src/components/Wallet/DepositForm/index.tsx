import { useState } from 'react';
import { ReactSVG } from "react-svg";

import TransactionsService from '@/services/Transactions';
import TonIcon from "@/assets/images/wallet/ton.svg";
import { useTranslation } from "react-i18next";
import { ShadowContainer } from "@/ui/shadow-container";
import { useAuth } from "@/hooks/use-auth";
import { getTelegramWebApp } from "@/utils/telegram";
import { isApiError } from "@/services/ApiError";

import './index.css';

function scheduleWalletRefresh(checkAuth: () => Promise<void>) {
  const refresh = () => {
    void checkAuth();
    window.dispatchEvent(new CustomEvent('wallet:history-updated'));
  };

  refresh();
  window.setTimeout(refresh, 1500);
  window.setTimeout(refresh, 4000);
}

export function DepositForm() {
  const { t } = useTranslation();
  const { user, checkAuth } = useAuth();

  const [depositValue, setDepositValue] = useState(50);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const telegramWebApp = getTelegramWebApp();
  const canUseInvoice = Boolean(telegramWebApp?.openInvoice);

  const handleDeposit = async () => {
    if (!user?.telegram_id) {
      setMessage('Invoice payments are available only for Telegram accounts.');
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage('');

      const invoice = await TransactionsService.createDepositInvoice(depositValue);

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
      } else if (telegramWebApp?.openLink) {
        telegramWebApp.openLink(invoice.invoiceUrl);
      } else {
        window.open(invoice.invoiceUrl, '_blank', 'noopener,noreferrer');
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

  return (
    <ShadowContainer>
      <div id="deposit-form" className="form">
        <div className="method">
          <ReactSVG src={TonIcon} className="icon" />
          <span className="title">Telegram Stars</span>
        </div>
        <div className="inputs">
          <input
            className="dollar"
            type="number"
            min="1"
            max="100000"
            step="1"
            placeholder="Amount"
            value={depositValue}
            onChange={(e) => setDepositValue(Number(e.target.value))}
          />
          <div className="button" onClick={() => void handleDeposit()}>
            {isSubmitting ? 'Creating invoice...' : t('wallet.deposit.deposit')}
          </div>
        </div>
        <span className="title" style={{ fontSize: 14 }}>
          {canUseInvoice
            ? 'Pay with Telegram Stars and top up your internal balance 1:1.'
            : 'Open this screen inside Telegram to pay with Stars.'}
        </span>
        {message ? <span className="title" style={{ fontSize: 14 }}>{message}</span> : null}
      </div>
    </ShadowContainer>
  );
}
