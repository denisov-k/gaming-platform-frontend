import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDownToLine, ArrowUpFromLine, History } from 'lucide-react';

import {Tabs} from "@/ui/tabs";
import { AppLoader } from '@/components/AppLoader';

const TransactionsHistory = lazy(() => import("@/components/Wallet/TransactionsHistory/").then((module) => ({ default: module.TransactionsHistory })));
const DepositForm = lazy(() => import("@/components/Wallet/DepositForm/").then((module) => ({ default: module.DepositForm })));
const WithdrawForm = lazy(() => import("@/components/Wallet/WithdrawForm/").then((module) => ({ default: module.WithdrawForm })));

function WalletSectionFallback() {
  return <AppLoader />;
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
      icon: <ArrowDownToLine />,
      isAvailable: true,
    },
    {
      title: t('wallet.navigation.withdraw'),
      content: lazyContent(<WithdrawForm />),
      icon: <ArrowUpFromLine />,
      isAvailable: true,
    },
    {
      title: t('wallet.navigation.history'),
      content: lazyContent(<TransactionsHistory />),
      icon: <History />,
      isAvailable: true,
    },
  ]

  return (
    <div id="wallet" className="flex h-full min-h-0 w-full flex-1 flex-col">
      <Tabs items={routes} defaultIndex={0} />
    </div>
  );
}

export default Wallet;
