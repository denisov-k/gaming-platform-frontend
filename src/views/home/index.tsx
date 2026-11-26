// import Game from '@/components/Game';

import Game from "@/components/Game";

export default function Index({ active = true }: { active?: boolean }) {
  return (
    <Game id={1} active={active}></Game>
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
