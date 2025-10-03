import Layout from '@/layout';
import GamesList from '@/components/GamesList';
// import Game from '@/components/Game';

import './index.css';
import {ReactSVG} from "react-svg";
import logoIcon from "@/assets/images/games/logo.svg";

export default function Index() {
  return (
    <Layout>
      <div id='home-view'>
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
      </div>
    </Layout>
)
}
