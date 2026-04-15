import React, { useState, useRef, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import type { ChatMessage } from '../../types';
import { ragService } from '../../services/ragService';
import './RAGBot.css';

const RAGBot: React.FC = () => {
  const { user, getAccessTokenSilently } = useAuth0();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize token when component mounts
  useEffect(() => {
    const initializeToken = async () => {
      try {
        const token = await getAccessTokenSilently();
        ragService.setAccessToken(token);
      } catch (err) {
        console.error('Failed to get access token:', err);
        // Keep the chat usable in demo/offline mode if token acquisition fails.
      }
    };

    if (user?.sub) {
      initializeToken();
    }
  }, [user, getAccessTokenSilently]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user?.sub) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const response = await ragService.query(user.sub, input);

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.answer,
        timestamp: response.timestamp,
        sources: response.sources,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Query error, falling back to demo response:', err);

      const fallback = ragService.getDemoResponse(user.sub, input);
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fallback.answer,
        timestamp: fallback.timestamp,
        sources: fallback.sources,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="rag-bot auth-required">
        <p>Please log in to access the RAG Bot</p>
      </div>
    );
  }

  return (
    <div className="rag-bot-container">
      <div className="rag-bot-header">
        <h2>Privacy-Aware RAG Bot</h2>
        <p className="subtitle">Ask questions with role-based access control</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="empty-state">
            <div className="icon">💬</div>
            <h3>Welcome to RAG Bot</h3>
            <p>Ask questions about your documents</p>
            <p className="hint">Access is controlled by Auth0 FGA based on your role</p>
          </div>
        ) : (
          messages.map((message) => (
            <div key={message.id} className={`message ${message.role}`}>
              <div className="message-content">
                <p>{message.content}</p>
                {message.sources && message.sources.length > 0 && (
                  <div className="sources">
                    <p className="sources-label">📚 Sources:</p>
                    {message.sources.map((source) => (
                      <div key={source.id} className="source-item">
                        <span className="badge">{source.classification}</span>
                        <span className="title">{source.title}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <span className="timestamp">
                {new Date(message.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))
        )}
        {loading && (
          <div className="message assistant">
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="input-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about your documents..."
          disabled={loading}
          className="input-field"
        />
        <button type="submit" disabled={loading || !input.trim()} className="send-button">
          {loading ? '⏳' : '➤'}
        </button>
      </form>
    </div>
  );
};

export default RAGBot;
