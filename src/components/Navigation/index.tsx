import {useNavigate, useLocation} from "react-router-dom";
import { ReactSVG } from 'react-svg';
import './index.css';

import walletIcon from '@/assets/images/navigation/wallet.svg';
import frensIcon from '@/assets/images/navigation/frens.svg';
import promoIcon from '@/assets/images/navigation/promo.svg';
import itemsIcon from '@/assets/images/wallet/items.svg';


const Navigation = () => {

  const navigate = useNavigate()
  const location = useLocation();
  const { pathname } = location;

  const routes = [
    { path: '/', title: 'Play', icon: null },
    { path: '/wallet', title: 'Wallet', icon: walletIcon },
    { path: '/frens', title: 'Frens', icon: frensIcon },
    { path: '/items', title: 'Items', icon: itemsIcon },
    { path: '/promo', title: 'Promo', icon: promoIcon, disabled: true },
  ]

  const onClick = (path: string) => {
    // @ts-ignore
    // Telegram.WebApp.HapticFeedback.notificationOccurred("success");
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
