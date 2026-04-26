import {useNavigate, useLocation} from "react-router-dom";
import { ReactSVG } from 'react-svg';
import { cn } from "@/lib/utils";

import walletIcon from '@/assets/images/navigation/wallet.svg';
import frensIcon from '@/assets/images/navigation/frens.svg';
import promoIcon from '@/assets/images/navigation/promo.svg';
// import itemsIcon from '@/assets/images/wallet/items.svg';
import {useTranslation} from "react-i18next";
import {
  appShellButtonActiveClass,
  appShellButtonClass,
  appShellButtonDisabledClass,
  appShellButtonIdleClass,
} from "@/ui/app-styles";


const Navigation = () => {
  const { t } = useTranslation();

  const navigate = useNavigate()
  const location = useLocation();
  const { pathname } = location;

  const routes: Array<{ path: string; title: string; icon: string | null; disabled?: boolean }> = [
    { path: '/', title: t('navigation.play'), icon: null },
    { path: '/wallet', title: t('navigation.wallet'), icon: walletIcon },
    { path: '/frens', title: t('navigation.frens'), icon: frensIcon },
    /*{ path: '/items', title: t('navigation.items'), icon: itemsIcon },*/
    { path: '/promo', title: t('navigation.promo'), icon: promoIcon },
  ]

  const onClick = (path: string) => {
    //Telegram.WebApp.HapticFeedback.notificationOccurred("success");
    Telegram.WebApp.HapticFeedback.impactOccurred("medium");
    navigate(path);
  }

  return (
    <div id="navigation" className="my-2 flex w-full justify-around gap-2 text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--color-primary)]">
      {routes.map(route => (
        <button key={route.path}
             type="button"
             disabled={route.disabled}
             onClick={() => onClick(route.path)}
             className={cn(
               appShellButtonClass,
               pathname === route.path ? appShellButtonActiveClass : appShellButtonIdleClass,
               route.disabled && appShellButtonDisabledClass
             )}>
          { route.icon &&
            <ReactSVG src={route.icon} className="[&_div]:flex [&_div]:h-[18px] [&_div]:items-center" />
          }
          <span>{route.title}</span>
        </button>
      ))}
    </div>
  );
}

export default Navigation;
