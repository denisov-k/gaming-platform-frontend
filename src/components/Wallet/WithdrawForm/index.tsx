import { useState } from 'react';
import { useAuth } from "@/hooks/use-auth"
import './index.css';

import TransactionsService from '@/services/Transactions'
import {useTranslation} from "react-i18next";
import {ShadowContainer} from "@/ui/shadow-container";
import {ReactSVG} from "react-svg";
import TonIcon from "@/assets/images/wallet/ton.svg";
import { isApiError } from '@/services/ApiError';

export function WithdrawForm() {
  const { t } = useTranslation();

  const { user, checkAuth } = useAuth();
  const [withdrawValue, setWithdrawValue] = useState(0.01);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const onWithdrawClick = async () => {
    try {
      setIsSubmitting(true);
      setMessage('');
      await TransactionsService.withdraw(withdrawValue);
      await checkAuth();
      window.dispatchEvent(new CustomEvent('wallet:history-updated'));
      setMessage('Withdraw request created.');
    } catch (error) {
      console.error('Failed to withdraw:', error);
      setMessage(isApiError(error) ? error.message : 'Failed to create withdraw request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ShadowContainer>
      <div id="withdraw-form" className="form">
        <div className="method">
          <ReactSVG src={TonIcon} className="icon"/>
          <span className="title">TON</span>
        </div>
        <input
          className="dollar"
          type="number" min="0.01" max={user?.balance} step="0.01"
          placeholder="Number of coins"
          defaultValue={withdrawValue}
          onChange={(e) => setWithdrawValue(Number(e.target.value))}
        />
        <div className="button"
             onClick={() => void onWithdrawClick()}
        >
          {isSubmitting ? 'Processing...' : t('wallet.withdraw.withdraw')}
        </div>
        {message ? <span>{message}</span> : null}
      </div>
    </ShadowContainer>
  );
}
