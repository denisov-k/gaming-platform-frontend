import ReactDOM from 'react-dom/client';
import AppRoot from './App.tsx';
import WebApp from '@twa-dev/sdk';
import { Buffer } from 'buffer';
import { TonConnect, TonConnectUIProvider } from '@tonconnect/ui-react';
import '@fontsource-variable/onest';
import './index.css';
import Config from './services/Config';
import { installSafeArea } from './utils/safeArea';
import { installKeyboardHandling } from './utils/keyboard';
import './i18n';

import { AuthProvider } from '@/hooks/use-auth';

declare global {
  interface Window {
    Buffer?: typeof Buffer;
  }
}

if (typeof window !== 'undefined' && !window.Buffer) {
  window.Buffer = Buffer;
}

WebApp.ready();
installSafeArea();
installKeyboardHandling();

if (WebApp.version !== '6.0') {
  WebApp.requestFullscreen();
  WebApp.disableVerticalSwipes();
  WebApp.setBackgroundColor("#0d0d10");
}

function createTonConnector() {
  return new TonConnect({
    // A relative manifest URL (development) resolves against the address the
    // app was opened at; absolute URLs (production) are used as they are.
    manifestUrl: new URL(Config.data.api.ton.manifestURL, window.location.href).href,
    // By default the SDK pauses its link to the wallet while the page is
    // hidden and resumes it when the page becomes visible again. Telegram
    // Desktop hides the mini app while Wallet is open and does not always
    // report it visible again, so the wallet's answer never arrived and the
    // connect window stayed open. The link now stays open throughout.
    disableAutoPauseConnection: true,
  });
}

// Where the wallet sends the user back after they confirm (the mini app's
// t.me link); without it Telegram leaves them in Wallet.
function getTwaReturnUrl() {
  const url = Config.data.api.telegram.twaURL;
  return /^https:\/\/t\.me\//.test(url) ? (url as `${string}://${string}`) : undefined;
}

Config.init()
  .then(() => {
    ReactDOM.createRoot(document.getElementById('root')!).render(
      <TonConnectUIProvider
        connector={createTonConnector()}
        actionsConfiguration={{ twaReturnUrl: getTwaReturnUrl() }}
      >
        <AuthProvider>
          <AppRoot />
        </AuthProvider>
      </TonConnectUIProvider>
    );
  })
  .catch((error) => {
    console.error('Failed to load runtime config', error);

    ReactDOM.createRoot(document.getElementById('root')!).render(
      <div style={{ padding: '24px', fontFamily: "'Onest Variable', sans-serif", color: '#2b2d31' }}>
        Failed to load application config.
      </div>
    );
  });
