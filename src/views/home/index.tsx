// import Game from '@/components/Game';

import './index.css';
import Game from "@/components/Game";

export default function Index() {
  return (
    <Game id={1}></Game>
    /*<div id='home-view'>
      <div className="greetings">
        <div className="logo">
          <ReactSVG
            src={logoIcon}
            className="icon"
          />
          <span className="title">Gaming Platform</span>
        </div>
        <span className="description">Gaming Platform</span>
      </div>
      <GamesList></GamesList>
    </div>*/
  )
}
