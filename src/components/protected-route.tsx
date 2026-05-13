import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import { AppLoader } from '@/components/AppLoader'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading, authStatus } = useAuth()

  if (isLoading || authStatus === 'checking') {
    return <AppLoader fullScreen />
  }

  if (!user) {
    return <Navigate to="/signin" replace />
  }

  return <>{children}</>
}
