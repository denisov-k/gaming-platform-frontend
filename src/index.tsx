import ReactDOM from 'react-dom/client'
import AppRoot from './App.tsx'
import './index.css'
// @ts-ignore
import Config from './services/Config'

import { AuthProvider } from '@/hooks/use-auth'

Config.init().then(() => {
    ReactDOM.createRoot(document.getElementById('root')!).render(
      <AuthProvider>
        <AppRoot/>
      </AuthProvider>
    )
})