import { useState } from 'react';
import { useAuth } from "@/hooks/use-auth"

import TransactionsService from '@/services/Transactions'
import {ShadowContainer} from "@/ui/shadow-container";
import {ReactSVG} from "react-svg";
import TonIcon from "@/assets/images/wallet/ton.svg";
import dollarIcon from "@/assets/images/wallet/dollar.svg";
import { isApiError } from '@/services/ApiError';
import { z } from 'zod';
import {
  appFormActionsClass,
  appFormFieldsClass,
  appInputClassName,
  appInputWithIconClass,
  appKickerClass,
  appMutedPanelClass,
  appOutlineButtonClassName,
  appSectionClass,
  appSubtitleClass,
  appStatusSuccessClass,
  appStatusWarningClass,
  appTitleClass,
} from "@/ui/app-styles";

const withdrawSchema = z.object({
  payoutAddress: z.string().trim().min(16, 'Enter a valid TON wallet address.'),
  withdrawValue: z.number().min(0.01, 'Minimum withdraw amount is 0.01 TON'),
});

export function WithdrawForm() {
  const { user, checkAuth } = useAuth();
  const [withdrawValue, setWithdrawValue] = useState(0.01);
  const [payoutAddress, setPayoutAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const onWithdrawClick = async () => {
    try {
      setIsSubmitting(true);
      setMessage('');
      const validatedInput = withdrawSchema.parse({
        payoutAddress,
        withdrawValue,
      });

      if (user?.balance && validatedInput.withdrawValue > user.balance) {
        setMessage('Withdraw amount exceeds your available balance.');
        return;
      }

      await TransactionsService.withdraw(validatedInput.withdrawValue, validatedInput.payoutAddress);
      await checkAuth();
      window.dispatchEvent(new CustomEvent('wallet:history-updated'));
      setMessage('Withdraw request sent to moderation.');
    } catch (error) {
      console.error('Failed to withdraw:', error);
      setMessage(isApiError(error) ? error.message : 'Failed to create withdraw request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ShadowContainer className="mx-auto">
      <div id="withdraw-form" className={appSectionClass}>
        <div className="flex flex-col items-center gap-2">
          <ReactSVG src={TonIcon} className="my-1" />
          <span className={appKickerClass}>Wallet</span>
          <span className={`${appTitleClass} flex py-1`}>TON withdrawal</span>
        </div>
        <div className={appMutedPanelClass}>
          <span className={appSubtitleClass}>Submit a payout request with your TON address. The request will go through moderation before processing.</span>
        </div>
        <div className={appFormFieldsClass}>
          <input
            className={appInputClassName()}
            type="text"
            placeholder="TON wallet address"
            value={payoutAddress}
            onChange={(e) => setPayoutAddress(e.target.value)}
          />
          <input
            className={appInputClassName(appInputWithIconClass)}
            style={{ backgroundImage: `url(${dollarIcon})` }}
            type="number" min="0.01" max={user?.balance} step="0.01"
            placeholder="Number of coins"
            value={withdrawValue}
            onChange={(e) => setWithdrawValue(Number(e.target.value))}
          />
        </div>
        <div className={appFormActionsClass}>
          <button
            className={appOutlineButtonClassName()}
            type="button"
            onClick={() => void onWithdrawClick()}
          >
            {isSubmitting ? 'Processing...' : 'Request withdrawal'}
          </button>
          {message ? <span className={message.includes('moderation') ? appStatusSuccessClass : appStatusWarningClass}>{message}</span> : null}
        </div>
      </div>
    </ShadowContainer>
  );
}
