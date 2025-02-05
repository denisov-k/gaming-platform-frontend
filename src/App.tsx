import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import { ProtectedRoute } from '@/components/protected-route'

import SignIn from '@/views/auth/sign-in'
import SignUp from '@/views/auth/sign-up'
import HomeView from '@/views/home'
import DepositView from '@/views/deposit'
import {useEffect} from "react";

function AppRoot() {
  const { checkAuth } = useAuth();

  useEffect(() => {
    setInterval(checkAuth, 5000);
  }, [])

  return (
    <Router>
      <Routes>
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

export default AppRoot
