import { useAuth } from "@/hooks/use-auth"
import Layout from '@/layout';

export default function Home() {
  const { signOut } = useAuth()

  return (
    <Layout>
      <button
        onClick={signOut}
        className="w-fit px-4 py-2 m-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
      >
        Sign Out
      </button>
    </Layout>
  )
}
