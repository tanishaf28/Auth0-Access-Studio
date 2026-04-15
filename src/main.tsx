import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import ErrorBoundary from './ErrorBoundary'
import { Auth0Provider } from '@auth0/auth0-react'

const rootElement = document.getElementById('root');
const redirectUri = import.meta.env.VITE_AUTH0_REDIRECT_URI ?? 'http://localhost:5173';

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <Auth0Provider
          domain={import.meta.env.VITE_AUTH0_DOMAIN}
          clientId={import.meta.env.VITE_AUTH0_CLIENT_ID}
          authorizationParams={{
            redirect_uri: redirectUri
          }}
        >
          <App />
        </Auth0Provider>
      </ErrorBoundary>
    </StrictMode>
  );
} else {
  console.error('Root element not found');
}
