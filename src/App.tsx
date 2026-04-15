import { useAuth0 } from "@auth0/auth0-react";
import { useState } from "react";
import Navigation from "./components/Navigation/Navigation";
import LoginButton from "./LoginButton";
import Profile from "./Profile";
import RAGDashboard from "./pages/RAGDashboard";
import ContextAssistantPage from "./pages/ContextAssistantPage";
import VetoAgentPage from "./pages/VetoAgentPage";
import "./App.css";

function App() {
  const { isAuthenticated, isLoading } = useAuth0();
  const [currentPage, setCurrentPage] = useState<"home" | "rag-dashboard" | "context-assistant" | "veto-agent">("home");

  if (isLoading) {
    return (
      <div className="app-loading">
        <div className="loader"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="app-authenticated">
        <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />
        <main className="app-main">
          {currentPage === "home" && <Profile />}
          {currentPage === "rag-dashboard" && <RAGDashboard />}
          {currentPage === "context-assistant" && <ContextAssistantPage />}
          {currentPage === "veto-agent" && <VetoAgentPage />}
        </main>
      </div>
    );
  }

  return (
    <div className="app-landing">
      <div className="landing-container">
        <div className="landing-content">
          <h1 className="landing-title">Auth0 Access Studio</h1>
          <p className="landing-subtitle">
            Privacy-aware RAG, context-preserving assistants, and veto flows
          </p>
          <div className="features">
            <div className="feature">
              <div className="feature-icon">🔐</div>
              <h3 className="feature-title">Auth0 Security</h3>
              <p className="feature-description">Enterprise-grade authentication</p>
            </div>
            <div className="feature">
              <div className="feature-icon">🤖</div>
              <h3 className="feature-title">RAG Bot</h3>
              <p className="feature-description">Retrieval-augmented generation</p>
            </div>
            <div className="feature">
              <div className="feature-icon">🧭</div>
              <h3 className="feature-title">Context Assistant</h3>
              <p className="feature-description">Identity-preserving multi-API agent</p>
            </div>
            <div className="feature">
              <div className="feature-icon">📚</div>
              <h3 className="feature-title">FGA Control</h3>
              <p className="feature-description">Fine-grained access control</p>
            </div>
            <div className="feature">
              <div className="feature-icon">🛑</div>
              <h3 className="feature-title">Veto Agent</h3>
              <p className="feature-description">High-impact actions require approval</p>
            </div>
          </div>
          <LoginButton />
        </div>
      </div>
    </div>
  );
}

export default App;
