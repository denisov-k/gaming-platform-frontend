// @ts-ignore
import Config from "@/services/Config";
import { useState } from 'react';
import { useAuth } from "@/hooks/use-auth"
import './index.css';

import ServiceTransport from '@/services/Transport'

async function onTransferClick(transferValue: number, target: number) {
  const transport = new ServiceTransport();

  try {
    const response = await transport.request('/transactions/transfer', { value: transferValue, target }, "post")
    console.log(response.data)
  } catch (error) {
    console.error('Failed to check auth status:', error)
  }
}

export function TransferForm() {
  const { user } = useAuth();
  let [transferValue, setTransferValue] = useState(0.01);
  let [target, setTarget] = useState(1);

  return (
    <div>
      <input
        className="w-40 px-4 py-2 border-2 m-2 r-1"
        type="number"
        placeholder="User id"
        onChange={(e) => setTarget(Number(e.target.value))}
      />
      <input
        className="w-40 px-4 py-2 border-2 m-2 r-1"
        type="number" min="0.01" max={user.balance} step="0.01"
        placeholder="Number of coins"
        defaultValue={transferValue}
        onChange={(e) => setTransferValue(Number(e.target.value))}
      />
      <button
        onClick={() => onTransferClick(transferValue, target)}
        className="w-fit px-4 py-2 m-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
      >
        Transfer
      </button>
    </div>
  );
}