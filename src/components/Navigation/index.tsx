import {useNavigate, useLocation} from "react-router-dom";
import { ReactSVG } from 'react-svg';
import { cn } from "@/lib/utils";

import walletIcon from '@/assets/images/navigation/wallet.svg';
import frensIcon from '@/assets/images/navigation/frens.svg';
import promoIcon from '@/assets/images/navigation/promo.svg';
// import itemsIcon from '@/assets/images/wallet/items.svg';
import {useTranslation} from "react-i18next";


const Navigation = () => {
  const { t } = useTranslation();

  const navigate = useNavigate()
  const location = useLocation();
  const { pathname } = location;

  const routes = [
    { path: '/', title: t('navigation.play'), icon: null },
    { path: '/wallet', title: t('navigation.wallet'), icon: walletIcon },
    { path: '/frens', title: t('navigation.frens'), icon: frensIcon },
    /*{ path: '/items', title: t('navigation.items'), icon: itemsIcon },*/
    { path: '/promo', title: t('navigation.promo'), icon: promoIcon, disabled: true },
  ]

  const onClick = (path: string) => {
    //Telegram.WebApp.HapticFeedback.notificationOccurred("success");
    Telegram.WebApp.HapticFeedback.impactOccurred("medium");
    navigate(path);
  }

  return (
    <div id="navigation" className="my-2 flex w-full justify-around gap-2 text-[9px] font-bold uppercase tracking-[0.08em] text-[#3b92bb]">
      {routes.map(route => (
        <button key={route.path}
             type="button"
             onClick={() => onClick(route.path)}
             className={cn(
               'flex min-h-[60px] flex-1 cursor-pointer flex-col items-center justify-center rounded-[20px] border border-[#3b92bb] bg-[#082032] px-2 py-2 text-center transition-colors',
               pathname === route.path && 'bg-[#3b92bb] text-[#22313A] [&_g]:fill-[#22313A] [&_path]:fill-[#22313A]'
             )}>
          { route.icon &&
            <ReactSVG src={route.icon} className="[&_div]:flex [&_div]:h-[18px] [&_div]:items-center [&_g]:fill-[#3b92bb] [&_path]:fill-[#3b92bb]" />
          }
          <span>{route.title}</span>
        </button>
      ))}
    </div>
  );
}

export default Navigation;
