import Config from "@/services/Config";
import { useState, useEffect } from 'react';
import './index.css';
import {THEME, TonConnectUI } from "@tonconnect/ui";

async function onConnectWalletClick(tonConnect: TonConnectUI) {

  tonConnect.onStatusChange((status: any) => {
    console.log(status)
  });

  await tonConnect.openModal();
}

async function onSendTransactionClick(tonConnect: TonConnectUI) {
  const transaction = {
    validUntil: Math.floor(Date.now() / 1000) + 60, // 60 sec
    messages: [
      {
        address: "EQBBJBB3HagsujBqVfqeDUPJ0kXjgTPLWPFFffuNXNiJL0aA",
        amount: "20000000",
        // stateInit: "base64bocblahblahblah==" // just for instance. Replace with your transaction initState or remove
      }
    ]
  }

  try {
    const result = await tonConnect.sendTransaction(transaction);
    console.log(result)
  } catch (e) {
    console.error(e);
  }

}

export function TopUpForm() {
  let [tonConnect, setTonConnect] = useState<any>();
  let [wallet, setWallet] = useState<any>();

  useEffect(() => {
    let connect = new TonConnectUI({
      manifestUrl: Config.data.api.ton.manifestURL,
      uiPreferences: {
        theme: THEME.DARK
      },
      widgetRootId: 'root'
      // buttonRootId: 'button'
    });


    connect.onSingleWalletModalStateChange(() => {
      setWallet(connect.wallet)
    });

    setTonConnect(connect);

  }, [])


  return (
    <div className="send-tx-form">
      <h3>Configure and send transaction</h3>
      {wallet ? (
        <button onClick={() => onSendTransactionClick(tonConnect)}>
          Send transaction
        </button>
      ) : (
        <button onClick={() => onConnectWalletClick(tonConnect)}>Connect wallet to send the transaction</button>
      )}
    </div>
  );
}