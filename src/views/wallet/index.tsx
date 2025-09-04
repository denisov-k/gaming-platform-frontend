import Layout from '@/layout';

import './index.css';

import Wallet from '@/components/Wallet/index.tsx';


export default function Index() {

  return (
    <Layout>
      <div id='wallet'>
        <Wallet></Wallet>
      </div>
    </Layout>
  );
}
