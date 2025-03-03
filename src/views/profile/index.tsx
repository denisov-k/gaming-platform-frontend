import { useAuth } from "@/hooks/use-auth"
import Layout from '@/layout';

import './index.css';

export default function Index() {
  const { signOut, user } = useAuth()

  return (
    <Layout>
      <div id="profile">
		<label>User ID:</label>
		<input defaultValue={user?.id} readOnly />
        <div className='button' onClick={signOut}>
          Sign Out
        </div>
      </div>
    </Layout>
  )
}
