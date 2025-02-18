import './index.css';

export function Game() {
  const gameURL = 'http://poker.table.dev.cookies.games/';

  return (
    <iframe id="game" src={gameURL}></iframe>
  );
}