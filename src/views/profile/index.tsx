import { useAuth } from '@/hooks/use-auth';
import Layout from '@/layout';
import { useDrawer } from '@/hooks/use-drawer';
import { Drawer } from '@/components/ui/drawer';

import './index.css';
import InviteFriend from '@/components/Referrals/InviteSwitcher';

export default function Index() {
  const { signOut, user } = useAuth();
  const { isOpen, content, openDrawer, closeDrawer } = useDrawer();

  return (
    <Layout>
      <div id='profile'>
        <div className='flex flex-col items-center justify-center gap-4 my-5'>
          <button className='button-wide' onClick={() => openDrawer(<InviteFriend />)}>
            <span>{'Invite a friend'}</span>
          </button>
        </div>
        <div className='user-info'>
          <div>
            <label>User ID:</label>
            <input defaultValue={user?.id} readOnly/>
          </div>
          <div>
            <label>User role:</label>
            <input defaultValue={user?.role} readOnly/>
          </div>
          <div>
            <label>User rakeback:</label>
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
        <Drawer isOpen={isOpen} onClose={closeDrawer}>
          {content}
        </Drawer>
      </div>
    </Layout>
  );
}
