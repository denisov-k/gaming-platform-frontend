import './index.css';

export function Game() {
  const gameURL = 'https://poker.table.dev.cookies.games/';

  return (
    <iframe id="game" src={gameURL}></iframe>
  );
}