import { useAuth } from '@/hooks/use-auth';
import Layout from '@/layout';

import './index.css';

export default function Index() {
  const { signOut, user } = useAuth();

  return (
    <Layout>
      <div id='profile-view'>
        <div className='user-info'>
          <div>
            <label>ID:</label>
            <input defaultValue={user?.id} readOnly/>
          </div>
          <div>
            <label>Role:</label>
            <input defaultValue={user?.role} readOnly/>
          </div>
          <div>
            <label>Rakeback:</label>
            <input defaultValue={user?.rakeback} readOnly/>
          </div>
          <div>
            <label>User agency:</label>
            <input defaultValue={user?.agency} readOnly/>
          </div>
        </div>
        <div className='button' onClick={signOut}>
          Sign Out
        </div>
      </div>
    </Layout>
  );
}
