import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import { ProtectedRoute } from '@/components/protected-route'

import SignInView from '@/views/auth/sign-in'
import SignUpView from '@/views/auth/sign-up'
import ResetPasswordView from '@/views/auth/reset'
import HomeView from '@/views/home/'
import WalletView from '@/views/wallet'
import FrensView from '@/views/frens'
import PromoView from '@/views/promo'
import ProfileView from '@/views/profile/'
import ItemsView from '@/views/items/'
import GameView from '@/views/game/'
import {useEffect} from "react";

function AppRoot() {
  const { checkAuth } = useAuth();

  useEffect(() => {
    setInterval(checkAuth, 5000);
  }, [])

  return (
    <Router>
      <Routes>
        <Route path="/signin" element={<SignInView />} />
        <Route path="/signup" element={<SignUpView />} />
        <Route path="/reset" element={<ResetPasswordView />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HomeView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/game"
          element={
            <ProtectedRoute>
              <GameView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wallet"
          element={
            <ProtectedRoute>
              <WalletView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/frens"
          element={
            <ProtectedRoute>
              <FrensView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/promo"
          element={
            <ProtectedRoute>
              <PromoView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfileView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/items"
          element={
            <ProtectedRoute>
              <ItemsView />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  )
}

export default AppRoot
