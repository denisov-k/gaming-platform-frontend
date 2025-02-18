// @ts-ignore
import Config from "@/services/Config";
import { useState } from 'react';
import { useAuth } from "@/hooks/use-auth"
import './index.css';

import ServiceTransport from '@/services/Transport'

async function onWithdrawClick(withdrawValue: number) {
  const transport = new ServiceTransport();

  try {
    const response = await transport.request('/transactions/withdraw', { value: withdrawValue },  "post")
    console.log(response.data)
  } catch (error) {
    console.error('Failed to withdraw:', error)
  }
}

export function WithdrawForm() {
  const { user } = useAuth();
  const [withdrawValue, setWthdrawValue] = useState(0.01);

  return (
    <div id="withdraw-form">
      <input
        className="w-48 px-4 py-2 border-2 r-1"
        type="number" min="0.01" max={user?.balance} step="0.01"
        placeholder="Number of coins"
        defaultValue={withdrawValue}
        onChange={(e) => setWthdrawValue(Number(e.target.value))}
      />
      <button
        onClick={() => onWithdrawClick(withdrawValue)}
      >
        Withdraw
      </button>
    </div>
  );
}