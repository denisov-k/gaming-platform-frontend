import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import { ProtectedRoute } from '@/components/protected-route'

import SignInView from '@/views/auth/sign-in'
import SignUpView from '@/views/auth/sign-up'
import ResetPasswordView from '@/views/auth/reset'
import HomeView from '@/views/home'
import DepositView from '@/views/deposit'
import TransferView from '@/views/transfer'
import WithdrawView from '@/views/withdraw'
import HistoryView from '@/views/history'
import ProfileView from '@/views/profile/'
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
          path="/deposit"
          element={
            <ProtectedRoute>
              <DepositView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transfer"
          element={
            <ProtectedRoute>
              <TransferView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/withdraw"
          element={
            <ProtectedRoute>
              <WithdrawView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <HistoryView />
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
      </Routes>
    </Router>
  )
}

export default AppRoot
