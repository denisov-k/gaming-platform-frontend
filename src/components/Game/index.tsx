import './index.css';
import {useAuth} from "@/hooks/use-auth.tsx";

export function Game() {
  const { user } = useAuth();
  const gameURL = 'https://auction.testtty.ru/?token=' + user?.token;

  return (
    <iframe id="game" src={gameURL}></iframe>
  );
}
