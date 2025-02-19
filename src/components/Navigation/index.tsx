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
    { path: '/deposit', title: 'Deposit', icon: depositIcon },
    { path: '/transfer', title: 'Transfer', icon: transferIcon },
    { path: '/withdraw', title: 'Withdraw', icon: withdrawIcon },
    { path: '/history', title: 'History',icon: historyIcon },
  ]

  const onClick = (path: string) => {
    navigate(path);
  }

  return (
    <div id="navigation">
      {routes.map(route => (
        <div key={route.path} onClick={() => onClick(route.path)} className={pathname === route.path ? 'selected' : ''}>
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
