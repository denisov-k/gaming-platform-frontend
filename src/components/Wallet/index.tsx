import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';

import depositIcon from '@/assets/images/wallet/deposit.svg';
import withdrawIcon from '@/assets/images/wallet/withdraw.svg';
import transferIcon from '@/assets/images/wallet/send.svg';
import historyIcon from '@/assets/images/wallet/history.svg';

import {Tabs} from "@/ui/tabs";

const TransactionsHistory = lazy(() => import("@/components/Wallet/TransactionsHistory/").then((module) => ({ default: module.TransactionsHistory })));
const DepositForm = lazy(() => import("@/components/Wallet/DepositForm/").then((module) => ({ default: module.DepositForm })));
const WithdrawForm = lazy(() => import("@/components/Wallet/WithdrawForm/").then((module) => ({ default: module.WithdrawForm })));
const TransferForm = lazy(() => import("@/components/Wallet/TransferForm/").then((module) => ({ default: module.TransferForm })));

function WalletSectionFallback() {
  return <div style={{ color: '#3b92bb', padding: '24px 0', textAlign: 'center' }}>Loading...</div>;
}

function lazyContent(node: React.ReactNode) {
  return (
    <Suspense fallback={<WalletSectionFallback />}>
      {node}
    </Suspense>
  );
}

const Wallet = () => {
  const { t } = useTranslation();

  const routes = [
    {
      title: t('wallet.navigation.deposit'),
      content: lazyContent(<DepositForm />),
      icon: depositIcon,
      isAvailable: true,
    },
    {
      title: t('wallet.navigation.withdraw'),
      content: lazyContent(<WithdrawForm />),
      icon: withdrawIcon,
      isAvailable: true,
    },
    {
      title: t('wallet.navigation.transfer'),
      content: lazyContent(<TransferForm />),
      icon: transferIcon,
      isAvailable: true,
    },
    {
      title: t('wallet.navigation.history'),
      content: lazyContent(<TransactionsHistory />),
      icon: historyIcon,
      isAvailable: true,
    },
  ]

  return (
    <div id="wallet" className="flex h-full w-full flex-col">
      <Tabs items={routes} defaultIndex={0} />
    </div>
  );
}

export default Wallet;
