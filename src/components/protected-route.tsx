import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading, authStatus } = useAuth()

  if (isLoading || authStatus === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div style={{ color: '#3b92bb' }}>Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/signin" replace />
  }

  return <>{children}</>
}
