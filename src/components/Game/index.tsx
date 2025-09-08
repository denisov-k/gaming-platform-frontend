import './index.css';
import {useAuth} from "@/hooks/use-auth.tsx";

export function Game() {
  const { user } = useAuth();

  const devMode = process.env.NODE_ENV === 'development';
  const host = devMode ? 'localhost:8081' : 'auction.testtty.ru';
  const gameURL = 'https://' + host + '/?token=' + user?.token;

  return (
    <iframe id="game" src={gameURL}></iframe>
  );
}
