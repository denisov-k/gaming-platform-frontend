import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '@/hooks/use-auth'
import TransactionsService from '@/services/Transactions'
import { ProtectedRoute } from '@/components/protected-route'
import { track } from '@/utils/analytics'
import { getTelegramWebApp } from '@/utils/telegram'
import { AppLoader } from '@/components/AppLoader'
// The page frame (header, bottom menu) is part of the main bundle, so it is on
// screen at once and stays there while a section's own code is loading.
import Layout from '@/layout/'
import Header from '@/layout/Header'
import Footer from '@/layout/Footer'

// Section pages are loaded on demand; the same loaders fetch them in the
// background right after sign-in (see PreloadSections).
const viewLoaders = {
  home: () => import('@/views/home/'),
  wallet: () => import('@/views/wallet'),
  frens: () => import('@/views/frens'),
  promo: () => import('@/views/promo'),
  profile: () => import('@/views/profile/'),
  items: () => import('@/views/items/'),
  game: () => import('@/views/game/'),
}

// Moderators only: not preloaded for everyone.
const AdminView = lazy(() => import('@/views/admin'))

const SignInView = lazy(() => import('@/views/auth/sign-in'))
const SignUpView = lazy(() => import('@/views/auth/sign-up'))
const HomeView = lazy(viewLoaders.home)
const WalletView = lazy(viewLoaders.wallet)
const FrensView = lazy(viewLoaders.frens)
const PromoView = lazy(viewLoaders.promo)
const ProfileView = lazy(viewLoaders.profile)
const ItemsView = lazy(viewLoaders.items)
const GameView = lazy(viewLoaders.game)

// Full-screen loader: only for screens without the app frame (sign-in).
function withSuspense(node: ReactNode) {
  return (
    <Suspense fallback={<AppLoader fullScreen />}>
      {node}
    </Suspense>
  )
}

// A section inside the app frame: while its code loads, a loader fills the
// content area only; the header and the bottom menu stay on screen.
function sectionPage(view: ReactNode, options: { immersive?: boolean } = {}) {
  return (
    <ProtectedRoute>
      <Layout
        immersive={options.immersive}
        header={options.immersive ? undefined : <Header></Header>}
        footer={<Footer fixed={Boolean(options.immersive)}></Footer>}
      >
        <Suspense fallback={<AppLoader />}>
          {view}
        </Suspense>
      </Layout>
    </ProtectedRoute>
  )
}

// Once signed in, fetch every section's code in the background, so the first
// visit to a section does not wait for it (noticeable on slow connections).
function PreloadSections() {
  const { user } = useAuth();
  const isSignedIn = Boolean(user);

  useEffect(() => {
    if (!isSignedIn) {
      return;
    }

    // Deposit by gift: the wallet's gift tab and the player's gifts, loaded
    // now so the wallet has them when it opens.
    TransactionsService.prefetchGiftDeposit();

    const timeoutId = window.setTimeout(() => {
      Object.values(viewLoaders).forEach((load) => {
        load().catch(() => {
          // Loaded again on demand when the section is opened.
        });
      });
    }, 1000);

    return () => window.clearTimeout(timeoutId);
  }, [isSignedIn]);

  return null;
}

// The home game stays mounted once opened: leaving for the wallet or friends
// only hides it, so coming back is instant - no reload of the game, its 3D
// models or its connection - and a running round is still on screen.
function PersistentHomeGame() {
  const { user } = useAuth();
  const location = useLocation();
  const isActive = location.pathname === '/';
  const [wasOpened, setWasOpened] = useState(isActive);

  useEffect(() => {
    if (isActive) {
      setWasOpened(true);
    }
  }, [isActive]);

  // Signed out: the "/" route below takes care of the redirect.
  if (!wasOpened || !user) {
    return null;
  }

  return (
    // `contents` keeps the layout as if this wrapper were not there.
    <div className={isActive ? 'contents' : 'hidden'}>
      <Layout immersive footer={<Footer fixed={true}></Footer>}>
        <Suspense fallback={<AppLoader />}>
          <HomeView active={isActive} />
        </Suspense>
      </Layout>
    </div>
  )
}

// Analytics: which section is opened (/, /wallet, /frens, /promo...).
function SectionTracker() {
  const location = useLocation();

  useEffect(() => {
    track('tab_view', { tab: location.pathname });
  }, [location.pathname]);

  return null;
}

// Coming back to the app (from Crypto Bot, a wallet, another chat): the
// balance and history may have changed meanwhile, so they are read again.
function ForegroundRefresher() {
  const { authStatus, checkAuth } = useAuth();
  // The latest function, without re-subscribing on every render.
  const checkAuthRef = useRef(checkAuth);
  checkAuthRef.current = checkAuth;

  useEffect(() => {
    if (authStatus !== 'authenticated') return undefined;
    let last = 0;
    const onVisible = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < 3000) return;
      last = Date.now();
      void checkAuthRef.current();
      window.dispatchEvent(new CustomEvent('wallet:history-updated'));
    };
    const telegram = getTelegramWebApp();
    document.addEventListener('visibilitychange', onVisible);
    telegram?.onEvent?.('activated', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      telegram?.offEvent?.('activated', onVisible);
    };
  }, [authStatus]);

  return null;
}

function AppRoot() {
  useAuth();

  return (
    <Router>
      <SectionTracker />
      <ForegroundRefresher />
      <PreloadSections />
      <PersistentHomeGame />
      <Routes>
        <Route path="/signin" element={withSuspense(<SignInView />)} />
        <Route path="/signup" element={withSuspense(<SignUpView />)} />
        {/* The page itself is rendered by PersistentHomeGame; this route only
            guards it (loader while signing in, redirect when signed out). */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              {null}
            </ProtectedRoute>
          }
        />
        <Route path="/game" element={sectionPage(<GameView />, { immersive: true })} />
        <Route path="/wallet" element={sectionPage(<WalletView />)} />
        <Route path="/frens" element={sectionPage(<FrensView />)} />
        <Route path="/promo" element={sectionPage(<PromoView />)} />
        <Route path="/profile" element={sectionPage(<ProfileView />)} />
        <Route path="/items" element={sectionPage(<ItemsView />)} />
        <Route path="/admin" element={sectionPage(<AdminView />)} />
      </Routes>
    </Router>
  )
}

export default AppRoot
