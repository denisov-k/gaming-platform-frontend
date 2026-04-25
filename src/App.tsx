import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { lazy, Suspense, type ReactNode } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { ProtectedRoute } from '@/components/protected-route'

const Layout = lazy(() => import('@/layout/'))
const Header = lazy(() => import('@/layout/Header'))
const Footer = lazy(() => import('@/layout/Footer'))

const SignInView = lazy(() => import('@/views/auth/sign-in'))
const SignUpView = lazy(() => import('@/views/auth/sign-up'))
const ResetPasswordView = lazy(() => import('@/views/auth/reset'))
const HomeView = lazy(() => import('@/views/home/'))
const WalletView = lazy(() => import('@/views/wallet'))
const FrensView = lazy(() => import('@/views/frens'))
const PromoView = lazy(() => import('@/views/promo'))
const ProfileView = lazy(() => import('@/views/profile/'))
const ItemsView = lazy(() => import('@/views/items/'))
const GameView = lazy(() => import('@/views/game/'))

function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div style={{ color: '#3b92bb' }}>Loading...</div>
    </div>
  )
}

function withSuspense(node: ReactNode) {
  return (
    <Suspense fallback={<RouteFallback />}>
      {node}
    </Suspense>
  )
}

function AppRoot() {
  useAuth();

  return (
    <Router>
      <Routes>
        <Route path="/signin" element={withSuspense(<SignInView />)} />
        <Route path="/signup" element={withSuspense(<SignUpView />)} />
        <Route path="/reset" element={withSuspense(<ResetPasswordView />)} />
        <Route
          path="/"
          element={withSuspense(
            <ProtectedRoute>
              <Layout footer={<Footer fixed={true}></Footer>}>
                <HomeView />
              </Layout>
            </ProtectedRoute>
          )}
        />
        <Route
          path="/game"
          element={withSuspense(
            <ProtectedRoute>
              <Layout footer={<Footer></Footer>}>
                <GameView />
              </Layout>
            </ProtectedRoute>
          )}
        />
        <Route
          path="/wallet"
          element={withSuspense(
            <ProtectedRoute>
              <Layout header={<Header></Header>} footer={<Footer></Footer>}>
                <WalletView />
              </Layout>
            </ProtectedRoute>
          )}
        />
        <Route
          path="/frens"
          element={withSuspense(
            <ProtectedRoute>
              <Layout header={<Header></Header>} footer={<Footer></Footer>}>
                <FrensView />
              </Layout>
            </ProtectedRoute>
          )}
        />
        <Route
          path="/promo"
          element={withSuspense(
            <ProtectedRoute>
              <Layout header={<Header></Header>} footer={<Footer></Footer>}>
                <PromoView />
              </Layout>
            </ProtectedRoute>
          )}
        />
        <Route
          path="/profile"
          element={withSuspense(
            <ProtectedRoute>
              <Layout header={<Header></Header>} footer={<Footer></Footer>}>
                <ProfileView />
              </Layout>
            </ProtectedRoute>
          )}
        />
        <Route
          path="/items"
          element={withSuspense(
            <ProtectedRoute>
              <Layout header={<Header></Header>} footer={<Footer></Footer>}>
                <ItemsView />
              </Layout>
            </ProtectedRoute>
          )}
        />
      </Routes>
    </Router>
  )
}

export default AppRoot
