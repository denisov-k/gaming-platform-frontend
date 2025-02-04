import ReactDOM from 'react-dom/client'
import AppRoot from './App.tsx'
import './index.css'
// @ts-ignore
import Config from './services/Config'

Config.init().then(() => {
    ReactDOM.createRoot(document.getElementById('root')!).render(
        <AppRoot/>
    )
})