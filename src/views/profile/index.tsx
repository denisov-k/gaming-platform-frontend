import { useAuth } from "@/hooks/use-auth"
import Layout from '@/layout';

import './index.css';

export default function Index() {
  const { signOut } = useAuth()

  return (
    <Layout>
      <button
        onClick={signOut}
      >
        Sign Out
      </button>
    </Layout>
  )
}
