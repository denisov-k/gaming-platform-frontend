import Layout from '@/layout';
import Game from '@/components/Game';

import { useSearchParams } from 'react-router-dom';


export default function Index() {

  const [searchParams] = useSearchParams();

  const id = Number(searchParams.get('id'));

  return (
    <Layout>
      <Game id={id}></Game>
    </Layout>
  )
}
