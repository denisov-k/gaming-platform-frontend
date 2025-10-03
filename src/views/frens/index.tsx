import Layout from '@/layout';

import './index.css';

import InviteFriend from '@/components/Referrals/Tabs';

export default function Index() {

  return (
    <Layout>
      <div id='frens-view'>
        <InviteFriend></InviteFriend>
      </div>
    </Layout>
  );
}
