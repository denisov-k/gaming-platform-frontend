import { useState } from 'react';
import { useAuth } from "@/hooks/use-auth"

import TransactionsService from '@/services/Transactions'
import {useTranslation} from "react-i18next";
import {ShadowContainer} from "@/ui/shadow-container";
import { isApiError } from '@/services/ApiError';
import {
  appInputClassName,
  appInputWithIconClass,
  appMessageTextClass,
  appMutedPanelClass,
  appOutlineButtonClassName,
  appSectionClass,
  appStatusSuccessClass,
  appStatusWarningClass,
  appTitleClass,
} from "@/ui/app-styles";

export function TransferForm() {
  const { t } = useTranslation();

  const { user, checkAuth } = useAuth();
  const [transferValue, setTransferValue] = useState(0.01);
  const [target, setTarget] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const onTransferClick = async () => {
    try {
      setIsSubmitting(true);
      setMessage('');
      await TransactionsService.transfer(transferValue, target);
      await checkAuth();
      window.dispatchEvent(new CustomEvent('wallet:history-updated'));
      setMessage('Transfer completed successfully.');
    } catch (error) {
      console.error('Failed to transfer:', error);
      setMessage(isApiError(error) ? error.message : 'Failed to transfer funds.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ShadowContainer>
      <div id="transfer-form" className={appSectionClass}>
        <span className={appTitleClass}>Transfer balance</span>
        <div className={appMutedPanelClass}>
          <span className={appMessageTextClass}>Move balance directly to another user by ID.</span>
        </div>
        <input
          className={appInputClassName()}
          type="number"
          placeholder="User id"
          onChange={(e) => setTarget(Number(e.target.value))}
        />
        <input
          className={appInputClassName(`bg-[url('/src/assets/images/wallet/dollar.svg')] ${appInputWithIconClass}`)}
          type="number" min="0.01" max={user?.balance} step="0.01"
          placeholder="Number of coins"
          defaultValue={transferValue}
          onChange={(e) => setTransferValue(Number(e.target.value))}
        />
        <button
          className={appOutlineButtonClassName()}
          type="button"
          onClick={() => void onTransferClick()}
        >
          { isSubmitting ? 'Processing...' : t('wallet.transfer.transfer') }
        </button>
        {message ? <span className={message.includes('successfully') ? appStatusSuccessClass : appStatusWarningClass}>{message}</span> : null}
      </div>
    </ShadowContainer>
  );
}
