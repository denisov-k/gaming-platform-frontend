import './index.css';

import depositIcon from '@/assets/images/wallet/deposit.svg';
import transferIcon from '@/assets/images/wallet/send.svg';
import withdrawIcon from '@/assets/images/wallet/withdraw.svg';
import historyIcon from '@/assets/images/wallet/history.svg';

import {TransactionsHistory} from "@/components/Wallet/TransactionsHistory/";
import {DepositForm} from "@/components/Wallet/DepositForm/";
import {WithdrawForm} from "@/components/Wallet/WithdrawForm/";
import {TransferForm} from "@/components/Wallet/TransferForm/";
import {Tabs} from "@//ui/tabs";

const Wallet = () => {

  const routes = [
    {
      title: 'Deposit',
      content: <DepositForm />,
      icon: depositIcon
    },
    {
      title: 'Withdraw',
      content: <WithdrawForm />,
      icon: transferIcon
    },
    {
      title: 'Transfer',
      content: <TransferForm />,
      icon: withdrawIcon
    },
    {
      title: 'History',
      content: <TransactionsHistory />,
      icon: historyIcon
    },
  ]

  return (
    <div id="wallet">
      <Tabs items={routes} defaultIndex={0} />
    </div>
  );
}

export default Wallet;
