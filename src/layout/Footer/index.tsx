import {useNavigate} from "react-router-dom";
import './index.css';

const Index = () => {

  const navigate = useNavigate()

  const routes = [
    { path: '/', title: 'Home' },
    { path: '/deposit', title: 'Deposit' },
    { path: '/transfer', title: 'Transfer' },
    { path: '/withdraw', title: 'Withdraw' },
    { path: '/history', title: 'History' },
  ]

  const onClick = (path: any) => {
    navigate(path);
  }

  return (
    <div id="footer">
      {routes.map(route => (
        <div key={route.path} onClick={() => onClick(route.path)}>{route.title}</div>
      ))}
    </div>
  );
}

export default Index;
