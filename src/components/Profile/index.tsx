import { useAuth } from '@/hooks/use-auth';

import './index.css';

export default function Profile() {
  const { signOut, user } = useAuth();

  return (
    <div id='profile'>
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
  );
}
