import { useAuth } from "@/hooks/use-auth"
import Layout from '@/layout';

import './index.css';

export default function Index() {
  const { signOut, user } = useAuth()

  return (
    <Layout>
      <div id="profile">
		<div className="user-info">
			<label>User ID:</label>
			<input defaultValue={user?.id} readOnly />
		</div>
        <div className='button' onClick={signOut}>
          Sign Out
        </div>
      </div>
    </Layout>
  )
}
