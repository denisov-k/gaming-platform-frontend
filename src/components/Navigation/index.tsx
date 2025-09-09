import {useNavigate, useLocation} from "react-router-dom";
import { ReactSVG } from 'react-svg';
import './index.css';

import walletIcon from '@/assets/images/navigation/wallet.svg';
import frensIcon from '@/assets/images/navigation/frens.svg';
import profileIcon from '@/assets/images/navigation/profile.svg';
import promoIcon from '@/assets/images/navigation/promo.svg';

const Navigation = () => {

  const navigate = useNavigate()
  const location = useLocation();
  const { pathname } = location;

  const routes = [
    { path: '/', title: 'Play', icon: null },
    { path: '/wallet', title: 'Wallet', icon: walletIcon },
    { path: '/frens', title: 'Frens', icon: frensIcon },
    { path: '/profile', title: 'Me', icon: profileIcon },
    { path: '/promo', title: 'Promo', icon: promoIcon, disabled: true },
  ]

  const onClick = (path: string) => {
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
