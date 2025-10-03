import ReactDOM from 'react-dom/client';
import AppRoot from './App.tsx';
import './index.css';
import Config from './services/Config';
import './i18n';

import { AuthProvider } from '@/hooks/use-auth';

Config.init().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <AuthProvider>
      <AppRoot />
    </AuthProvider>
  );
});
