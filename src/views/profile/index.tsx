import Layout from '@/layout';

import Profile from '@/components/Profile';

import './index.css';

export default function Index() {

  return (
    <Layout>
      <div id='profile-view'>
        <Profile></Profile>
      </div>
    </Layout>
  );
}
