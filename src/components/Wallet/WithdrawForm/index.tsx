import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from "@/hooks/use-auth"
import { BadgeDollarSign, Coins } from 'lucide-react';

import TransactionsService from '@/services/Transactions'
import {ShadowContainer} from "@/ui/shadow-container";
import { isApiError } from '@/services/ApiError';
import { z } from 'zod';
import {
  appFormActionsClass,
  appFormFieldsClass,
  appInputClassName,
  appInputWithIconClass,
  appKickerClass,
  appMutedPanelClass,
  appPrimaryButtonClassName,
  appSectionClass,
  appSubtitleClass,
  appStatusSuccessClass,
  appStatusWarningClass,
  appTitleClass,
} from "@/ui/app-styles";

export function WithdrawForm() {
  const { t } = useTranslation();
  const { user, checkAuth } = useAuth();
  const [withdrawValue, setWithdrawValue] = useState(0.01);
  const [payoutAddress, setPayoutAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageTone, setMessageTone] = useState<'success' | 'warning'>('warning');

  const withdrawSchema = z.object({
    payoutAddress: z.string().trim().min(16, t('wallet.withdraw.errors.invalid_address')),
    withdrawValue: z.number().min(0.01, t('wallet.withdraw.errors.min_amount')),
  });

  const onWithdrawClick = async () => {
    try {
      setIsSubmitting(true);
      setMessage('');
      const validatedInput = withdrawSchema.parse({
        payoutAddress,
        withdrawValue,
      });

      if (user?.balance && validatedInput.withdrawValue > user.balance) {
        setMessage(t('wallet.withdraw.errors.exceeds_balance'));
        setMessageTone('warning');
        return;
      }

      await TransactionsService.withdraw(validatedInput.withdrawValue, validatedInput.payoutAddress);
      await checkAuth();
      window.dispatchEvent(new CustomEvent('wallet:history-updated'));
      setMessage(t('wallet.withdraw.messages.sent'));
      setMessageTone('success');
    } catch (error) {
      console.error('Failed to withdraw:', error);
      setMessage(isApiError(error) ? error.message : t('wallet.withdraw.errors.generic'));
      setMessageTone('warning');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ShadowContainer className="mx-auto">
      <div id="withdraw-form" className={appSectionClass}>
        <div className="flex flex-col items-center gap-1.5">
          <Coins className="my-0.5 h-6 w-6 text-[var(--color-primary)]" />
          <span className={appKickerClass}>{t('wallet.shared.kicker')}</span>
          <span className={appTitleClass}>{t('wallet.withdraw.title')}</span>
        </div>
        <div className={appMutedPanelClass}>
          <span className={appSubtitleClass}>{t('wallet.withdraw.subtitle')}</span>
        </div>
        <div className={appFormFieldsClass}>
          <input
            className={appInputClassName()}
            type="text"
            placeholder={t('wallet.withdraw.fields.address')}
            value={payoutAddress}
            onChange={(e) => setPayoutAddress(e.target.value)}
          />
          <div className="relative">
            <BadgeDollarSign className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--color-muted)]" />
            <input
              className={appInputClassName(appInputWithIconClass)}
              type="number" min="0.01" max={user?.balance} step="0.01"
              placeholder={t('wallet.withdraw.fields.amount')}
              value={withdrawValue}
              onChange={(e) => setWithdrawValue(Number(e.target.value))}
            />
          </div>
        </div>
        <div className={appFormActionsClass}>
          <button
            className={appPrimaryButtonClassName()}
            disabled={isSubmitting}
            type="button"
            onClick={() => void onWithdrawClick()}
          >
            {isSubmitting ? t('wallet.shared.processing') : t('wallet.withdraw.actions.submit')}
          </button>
          {message ? <span className={messageTone === 'success' ? appStatusSuccessClass : appStatusWarningClass}>{message}</span> : null}
        </div>
      </div>
    </ShadowContainer>
  );
}
