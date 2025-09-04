import {useNavigate, useLocation} from "react-router-dom";
import { ReactSVG } from 'react-svg';
import './index.css';

import depositIcon from '@/assets/images/deposit.svg';
import transferIcon from '@/assets/images/send.svg';
import withdrawIcon from '@/assets/images/withdraw.svg';
import historyIcon from '@/assets/images/history.svg';

const Navigation = () => {

  const navigate = useNavigate()
  const location = useLocation();
  const { pathname } = location;

  const routes = [
    { path: '/', title: 'Play', icon: null },
    { path: '/wallet', title: 'Wallet', icon: depositIcon },
    { path: '/frens', title: 'Frens', icon: transferIcon },
    { path: '/profile', title: 'Profile', icon: withdrawIcon },
    { path: '/promo', title: 'Promo', icon: historyIcon, disabled: true },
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
