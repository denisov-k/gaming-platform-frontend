import {useNavigate, useLocation} from "react-router-dom";
import { ReactSVG } from 'react-svg';
import './index.css';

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
    <div id="navigation">
      {routes.map(route => (
        <div key={route.path}
             onClick={() => onClick(route.path)}
             className={pathname === route.path ? 'selected' : ''}>
          { route.icon &&
            <ReactSVG src={route.icon} />
          }
          <span>{route.title}</span>
        </div>
      ))}
    </div>
  );
}

export default Navigation;
