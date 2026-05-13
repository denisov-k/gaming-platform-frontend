import ReactDOM from 'react-dom/client';
import AppRoot from './App.tsx';
import WebApp from '@twa-dev/sdk';
import { Buffer } from 'buffer';
import { TonConnectUIProvider } from '@tonconnect/ui-react';
import './index.css';
import Config from './services/Config';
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

if (WebApp.version !== '6.0') {
  WebApp.requestFullscreen();
  WebApp.disableVerticalSwipes();
  WebApp.setBackgroundColor("#0d0d10");
}

Config.init()
  .then(() => {
    ReactDOM.createRoot(document.getElementById('root')!).render(
      <TonConnectUIProvider manifestUrl={Config.data.api.ton.manifestURL}>
        <AuthProvider>
          <AppRoot />
        </AuthProvider>
      </TonConnectUIProvider>
    );
  })
  .catch((error) => {
    console.error('Failed to load runtime config', error);

    ReactDOM.createRoot(document.getElementById('root')!).render(
      <div style={{ padding: '24px', fontFamily: 'Montserrat, sans-serif', color: '#2b2d31' }}>
        Failed to load application config.
      </div>
    );
  });
