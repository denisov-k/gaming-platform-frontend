import { lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDownToLine, ArrowUpFromLine, History } from 'lucide-react';

import { AppLoader } from '@/components/AppLoader';
import { FeatureTabs, FeatureTabItem } from '@/ui/feature-tabs';

const TransactionsHistory = lazy(() => import("@/components/Wallet/TransactionsHistory/").then((module) => ({ default: module.TransactionsHistory })));
const DepositForm = lazy(() => import("@/components/Wallet/DepositForm/").then((module) => ({ default: module.DepositForm })));
const WithdrawForm = lazy(() => import("@/components/Wallet/WithdrawForm/").then((module) => ({ default: module.WithdrawForm })));

function WalletSectionFallback() {
  return <AppLoader />;
}

const Wallet = () => {
  const { t } = useTranslation();

  const routes: FeatureTabItem[] = [
    {
      title: t('wallet.navigation.deposit'),
      content: <DepositForm />,
      icon: <ArrowDownToLine />,
      isAvailable: true,
    },
    {
      title: t('wallet.navigation.withdraw'),
      content: <WithdrawForm />,
      icon: <ArrowUpFromLine />,
      isAvailable: true,
    },
    {
      title: t('wallet.navigation.history'),
      content: <TransactionsHistory />,
      icon: <History />,
      isAvailable: true,
    },
  ];

  return (
    <div id="wallet" className="flex h-full min-h-0 w-full flex-1 flex-col">
      <FeatureTabs items={routes} fallback={<WalletSectionFallback />} defaultIndex={0} />
    </div>
  );
}

export default Wallet;
