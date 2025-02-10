// @ts-ignore
import Config from "@/services/Config";
import { useState, useEffect } from 'react';
import './index.css';
import {THEME, TonConnectUI } from "@tonconnect/ui";
import { useAuth } from "@/hooks/use-auth";

import ServiceTransport from '@/services/Transport'

async function onConnectWalletClick(tonConnect: TonConnectUI) {

  tonConnect.onStatusChange(async (status: any) => {
    console.log(status);

    const transport = new ServiceTransport();

    try {
      const response = await transport.request('/transactions/connect_wallet', status.account, "post")
      console.log(response.data)
    } catch (error) {
      console.error('Failed to withdraw:', error)
    }
  });

  await tonConnect.openModal();
}

async function onSendTransactionClick(depositValue: number, tonConnect: TonConnectUI) {

  const transaction = {
    validUntil: Math.floor(Date.now() / 1000) + 60, // 60 sec
    messages: [
      {
        address: Config.data.api.ton.wallet,
        amount: `${1000000000 * depositValue}`
      }
    ]
  }

  try {
    const result = await tonConnect.sendTransaction(transaction);
    console.log(result);
  } catch (e) {
    console.error(e);
  }

}

function tcRootFix() {
  const defineCustomElement = CustomElementRegistry.prototype.define;
  CustomElementRegistry.prototype.define = function define(name, constructor, options) {
    if (name == 'tc-root') {
      return;
    }
    return defineCustomElement.call(this, name, constructor, options);
  };
}

export function TopUpForm() {
  let [tonConnect, setTonConnect] = useState<any>();
  let [wallet, setWallet] = useState<any>();
  let [depositValue, setDepositValue] = useState(0.01);
  const { user } = useAuth();

  useEffect(() => {
    tcRootFix();
  }, []);

  useEffect(() => {
    if (wallet && !user?.wallet) {
      localStorage.clear();
    }
  }, []);

  useEffect(() => {
    let connect = new TonConnectUI({
      manifestUrl: Config.data.api.ton.manifestURL,
      uiPreferences: {
        theme: THEME.DARK
      },
      widgetRootId: 'deposit-form'
      // buttonRootId: 'button'
    });

    connect.onSingleWalletModalStateChange(() => {
      setWallet(connect.wallet)
    });

    setTonConnect(connect);

  }, [])

  return (
    <div id="deposit-form">
      {user?.wallet && wallet ? (
        <div>
          <input
            className="w-48 px-4 m-2 py-2 border-2 r-1"
            type="number" min="0.01" max="1000000"
            placeholder="Number of coins"
            defaultValue={depositValue}
            onChange={(e) => setDepositValue(Number(e.target.value))}
          />
          <button
            onClick={() => onSendTransactionClick(depositValue, tonConnect)}
            className="w-fit px-4 m-2 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
          >
            Deposit
          </button>
        </div>
      ) : (
        <button
          onClick={() => onConnectWalletClick(tonConnect)}
          className="w-fit m-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
        >
          Connect wallet
        </button>
      )}
    </div>
);
}