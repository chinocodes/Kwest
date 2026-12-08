import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { PublicClientApplication, type Configuration } from '@azure/msal-browser'
import { MsalProvider } from '@azure/msal-react'
import './index.css'
import App from './App.tsx'

const root = createRoot(document.getElementById('root')!)
const clientId = import.meta.env.VITE_ENTRA_CLIENT_ID

async function startApp() {
  if (!clientId) {
    root.render(
      <StrictMode>
        <BrowserRouter>
          <App microsoftAuthEnabled={false} />
        </BrowserRouter>
      </StrictMode>,
    )
    return
  }

  const msalConfig: Configuration = {
    auth: {
      clientId,
      authority: `https://login.microsoftonline.com/${import.meta.env.VITE_ENTRA_TENANT_ID || 'common'}`,
      redirectUri: `${window.location.origin}${import.meta.env.BASE_URL}redirect.html`,
    },
    cache: {
      cacheLocation: 'sessionStorage',
    },
  }
  const msalInstance = new PublicClientApplication(msalConfig)

  await msalInstance.initialize()
  const redirectResult = await msalInstance.handleRedirectPromise()
  const account = redirectResult?.account ?? msalInstance.getAllAccounts()[0]
  if (account) msalInstance.setActiveAccount(account)

  root.render(
    <StrictMode>
      <MsalProvider instance={msalInstance}>
        <BrowserRouter>
          <App microsoftAuthEnabled />
        </BrowserRouter>
      </MsalProvider>
    </StrictMode>,
  )
}

void startApp()
