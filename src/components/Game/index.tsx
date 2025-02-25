import './index.css';
import {useAuth} from "@/hooks/use-auth.tsx";

export function Game() {
  const { user } = useAuth();
  const gameURL = 'https://poker.table.dev.cookies.games/?token=' + user?.token;

  return (
    <iframe id="game" src={gameURL}></iframe>
  );
}