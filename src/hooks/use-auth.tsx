/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react'
import { User } from '@/types'
import ServiceTransport from '@/services/Transport'
import AuthService from '@/services/Auth'
import { isApiError } from '@/services/ApiError'
import { setAnalyticsReady, track } from '@/utils/analytics'
import { getTelegramWebApp } from '@/utils/telegram'

// "app_open" is sent once per page load.
let appOpenTracked = false

// The Telegram profile is refreshed once per page load.
let telegramProfileSynced = false

export type AuthStatus = 'checking' | 'authenticated' | 'guest'

interface AuthContextType {
  user: User | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name: string | undefined, referrerId: string | undefined, referrerLinkId: string | undefined) => Promise<void>
  signOut: () => Promise<void>
  checkAuth: () => Promise<void>
  refreshBalance: () => Promise<void>
  telegramAuth: (data: string) => Promise<void>
  isLoading: boolean
  authStatus: AuthStatus
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authStatus, setAuthStatus] = useState<AuthStatus>('checking')

  // Analytics: events go once signed in; one "app_open" per load, with where
  // the player came from (a bot message's button, a link's start parameter).
  useEffect(() => {
    setAnalyticsReady(authStatus === 'authenticated')
    if (authStatus !== 'authenticated' || appOpenTracked) return
    appOpenTracked = true
    const params = new URLSearchParams(window.location.search)
    track('app_open', {
      from: params.get('from') ?? undefined,
      start: getTelegramWebApp()?.initDataUnsafe?.start_param ?? undefined,
      telegram: Boolean(getTelegramWebApp()?.initData),
      path: window.location.pathname,
    })
  }, [authStatus])

  useEffect(() => {
    ServiceTransport.setUnauthorizedHandler(() => {
      setUser(null)
      setIsLoading(false)
      setAuthStatus('guest')
    })

    return () => {
      ServiceTransport.setUnauthorizedHandler(null)
    }
  }, [])

  useEffect(() => {
    checkAuth()
  }, [])

  // Used to check the session status with the server
  const checkAuth = async () => {
    try {
      let nextUser = await AuthService.identify()
      // Opened in Telegram with a session already in place: the Telegram
      // sign-in does not run, so the profile (name, photo, @username - stars
      // are sent by it) is refreshed here, once per page load.
      const initData = getTelegramWebApp()?.initData
      if (nextUser?.telegram_id && initData && !telegramProfileSynced) {
        telegramProfileSynced = true
        const changed = await AuthService.telegramProfile({ tgData: initData }).catch(() => false)
        if (changed) {
          nextUser = await AuthService.identify()
        }
      }
      setUser(nextUser)
      setAuthStatus(nextUser ? 'authenticated' : 'guest')
    } catch (error) {
      console.error('Failed to check auth status:', error)

      // Only "not signed in" signs the user out. A server error or a network
      // hiccup keeps the current session; before, it bounced the user to the
      // sign-in screen (and in Telegram straight back to the home page).
      if (isApiError(error) && error.status === 401) {
        setUser(null)
        setAuthStatus('guest')
      } else {
        setAuthStatus((current) => (current === 'checking' ? 'guest' : current))
      }
    } finally {
      setIsLoading(false)
    }
  }

  const refreshBalance = async () => {
    try {
      const nextBalance = await AuthService.refreshBalance()

      if (!nextBalance) {
        return
      }

      setUser((currentUser) => (
        currentUser
          ? {
            ...currentUser,
            balance: nextBalance.balance,
            unclaimed_balance: nextBalance.unclaimed_balance,
          }
          : currentUser
      ))
    } catch (error) {
      console.error('Failed to refresh balance:', error)
    }
  }

  // Used to create a session and store the user data in the context
  const signIn = async (email: string, password: string) => {
    const nextUser = await AuthService.signIn({ email, password })
    setUser(nextUser)
    setAuthStatus('authenticated')
    setIsLoading(false)
  }

  // Used to sign up a new user, create a session, and store the user data in the context
  const signUp = async (email: string, password: string, name?: string, referrerId?: string, referrerLinkId?: string) => {
    const nextUser = await AuthService.signUp({ email, password, name, referrerId, referrerLinkId })
    setUser(nextUser)
    setAuthStatus('authenticated')
    setIsLoading(false)
  }

  // Used to create a session and store the user data in the context
  const telegramAuth = async (data: string) => {
    const nextUser = await AuthService.telegramAuth({ tgData: data })
    setUser(nextUser)
    setAuthStatus('authenticated')
    setIsLoading(false)
  }

  // Used to sign out a user and clear the user data from the context
  const signOut = async () => {
    await AuthService.signOut()
    setUser(null)
    setAuthStatus('guest')
    setIsLoading(false)
    localStorage.clear()
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signUp, signOut, telegramAuth, checkAuth, refreshBalance, isLoading, authStatus }}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook to access the auth context from any component
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
