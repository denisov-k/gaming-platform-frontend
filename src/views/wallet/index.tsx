import Wallet from '@/components/Wallet/index.tsx';
import { appPageInsetClass } from '@/ui/app-styles';


export default function Index() {

  return (
    <div id='wallet-view' className={appPageInsetClass}>
      <Wallet></Wallet>
    </div>
  );
}
