import { useAuth } from "@/hooks/use-auth"
import Layout from '@/layout';

import './index.css';

export default function Index() {
  const { signOut } = useAuth()

  return (
    <Layout>
      <div id="profile">
        <div className='button' onClick={signOut}>
          Sign Out
        </div>
      </div>
    </Layout>
  )
}
