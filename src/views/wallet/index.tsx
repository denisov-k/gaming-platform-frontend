import Wallet from '@/components/Wallet/index.tsx';
import { appPageInsetClass } from '@/ui/app-styles';


export default function Index() {

  return (
    <div id='wallet-view' className={`${appPageInsetClass} flex flex-1 flex-col`}>
      <Wallet></Wallet>
    </div>
  );
}
