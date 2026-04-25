import { useState } from 'react';
import { useAuth } from "@/hooks/use-auth"
import './index.css';

import TransactionsService from '@/services/Transactions'
import {useTranslation} from "react-i18next";
import {ShadowContainer} from "@/ui/shadow-container";
import { isApiError } from '@/services/ApiError';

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
      <div id="transfer-form" className="form">
        <input
          type="number"
          placeholder="User id"
          onChange={(e) => setTarget(Number(e.target.value))}
        />
        <input
          className="dollar"
          type="number" min="0.01" max={user?.balance} step="0.01"
          placeholder="Number of coins"
          defaultValue={transferValue}
          onChange={(e) => setTransferValue(Number(e.target.value))}
        />
        <div className="button"
             onClick={() => void onTransferClick()}
        >
          { isSubmitting ? 'Processing...' : t('wallet.transfer.transfer') }
        </div>
        {message ? <span>{message}</span> : null}
      </div>
    </ShadowContainer>
  );
}
