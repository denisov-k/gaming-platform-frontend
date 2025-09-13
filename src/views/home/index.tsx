import Layout from '@/layout';
// import GamesList from '@/components/GamesList';
import Game from '@/components/Game';

import './index.css';

export default function Index() {
  return (
    <Layout>
      <div id='home-view'>
        <Game id={1}></Game>
      </div>
    </Layout>
)
}
