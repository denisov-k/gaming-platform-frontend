import Wallet from '@/components/Wallet/index.tsx';
import { PageView } from '@/ui/page-view';

export default function Index() {
  return (
    <PageView id="wallet-view" fullHeight>
      <Wallet />
    </PageView>
  );
}
