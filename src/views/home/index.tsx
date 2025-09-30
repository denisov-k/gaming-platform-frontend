import Layout from '@/layout';
import GamesList from '@/components/GamesList';
// import Game from '@/components/Game';

import './index.css';
import {ReactSVG} from "react-svg";
import doneIcon from "@/assets/images/tasks/done.svg";

export default function Index() {
  return (
    <Layout>
      <div id='home-view'>
        <div className="greetings">
          <div className="logo">
            <ReactSVG
              src={doneIcon}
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
