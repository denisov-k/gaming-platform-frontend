import { ReactSVG } from 'react-svg';
import './index.css';

import depositIcon from '@/assets/images/wallet/deposit.svg';
import transferIcon from '@/assets/images/wallet/send.svg';
import withdrawIcon from '@/assets/images/wallet/withdraw.svg';
import historyIcon from '@/assets/images/wallet/history.svg';
import itemsIcon from '@/assets/images/wallet/items.svg';

import {TransactionsHistory} from "@/components/Wallet/TransactionsHistory/";
import {DepositForm} from "@/components/Wallet/DepositForm/";
import {WithdrawForm} from "@/components/Wallet/WithdrawForm/";
import {TransferForm} from "@/components/Wallet/TransferForm/";
import {ItemsForm} from "@/components/Wallet/ItemsForm/";
import React, { useState } from 'react';


const Wallet = () => {

  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0);

  const routes = [
    { title: 'Deposit', icon: depositIcon, component: DepositForm },
    { title: 'Withdraw', icon: transferIcon, component: WithdrawForm },
    { title: 'Transfer', icon: withdrawIcon, component: TransferForm },
    { title: 'History', icon: historyIcon, component: TransactionsHistory, disabled: true },
    { title: 'Items', icon: itemsIcon, component: ItemsForm, disabled: true },
  ]

  const onClick = (index: number) => {
    setSelectedRouteIndex(index)
  }

  return (
    <div id="wallet">
      <div id="wallet-tabs">
        {routes.map((route, index) => (
          <div key={index}
               onClick={() => onClick(index)}
               className={selectedRouteIndex === index ? 'selected' : ''}>
            { route.icon &&
              <ReactSVG src={route.icon} />
            }
            <span>{route.title}</span>
          </div>
        ))}
      </div>
      { React.createElement(routes[selectedRouteIndex].component) }
    </div>
  );
}

export default Wallet;
