import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import './Navigation.css';

interface NavigationProps {
  currentPage: 'home' | 'rag-dashboard' | 'context-assistant' | 'veto-agent';
  onNavigate: (page: 'home' | 'rag-dashboard' | 'context-assistant' | 'veto-agent') => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentPage, onNavigate }) => {
  const { isAuthenticated, logout } = useAuth0();

  return (
    <nav className="navigation-bar">
      <div className="nav-container">
        <div className="nav-brand">
          <span className="nav-logo">🔐</span>
          <span className="nav-title">Auth0 RAG</span>
        </div>

        {isAuthenticated && (
          <div className="nav-menu">
            <button
              className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
              onClick={() => onNavigate('home')}
            >
              Profile
            </button>
            <button
              className={`nav-link ${currentPage === 'rag-dashboard' ? 'active' : ''}`}
              onClick={() => onNavigate('rag-dashboard')}
            >
              Knowledge Assistant
            </button>
            <button
              className={`nav-link ${currentPage === 'context-assistant' ? 'active' : ''}`}
              onClick={() => onNavigate('context-assistant')}
            >
              Context Assistant
            </button>
            <button
              className={`nav-link ${currentPage === 'veto-agent' ? 'active' : ''}`}
              onClick={() => onNavigate('veto-agent')}
            >
              Veto Agent
            </button>
          </div>
        )}

        <div className="nav-actions">
          {isAuthenticated && (
            <button
              className="nav-logout"
              onClick={() =>
                logout({
                  logoutParams: {
                    returnTo: window.location.origin,
                  },
                })
              }
            >
              Log Out
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
