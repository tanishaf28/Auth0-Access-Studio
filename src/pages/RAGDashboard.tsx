import React, { useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import RAGBot from '../components/RAGBot/RAGBot';
import DocumentAccess from '../components/DocumentAccess/DocumentAccess';
import type { Document } from '../types';
import './RAGDashboard.css';

// Mock documents for demo
const MOCK_DOCUMENTS: Document[] = [
  {
    id: 'doc_001',
    title: 'Q4 2024 Budget Report',
    content: 'Detailed financial allocation for Q4 2024 includes budget for all departments...',
    department: 'Finance',
    classification: 'confidential',
    requiredRole: 'manager',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'doc_002',
    title: 'Employee Handbook',
    content: 'Comprehensive guide covering company policies, benefits, and procedures...',
    department: 'HR',
    classification: 'internal',
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'doc_003',
    title: 'Code of Conduct',
    content: 'General guidelines for professional behavior and ethical standards...',
    department: 'HR',
    classification: 'public',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'doc_004',
    title: 'Salary Structure Documentation',
    content: 'Confidential details about salary bands and compensation structure...',
    department: 'HR',
    classification: 'confidential',
    requiredRole: 'hr_manager',
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'doc_005',
    title: 'Product Roadmap 2025',
    content: 'Strategic planning document for product development throughout 2025...',
    department: 'Product',
    classification: 'internal',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'doc_006',
    title: 'Security Protocols',
    content: 'Guidelines for information security, data protection, and access control...',
    department: 'Security',
    classification: 'internal',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const RAGDashboard: React.FC = () => {
  const { user } = useAuth0();
  const [activeTab, setActiveTab] = useState<'chat' | 'documents'>('chat');

  return (
    <div className="rag-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Privacy-Aware Knowledge Assistant</h1>
          <p className="tagline">
            Powered by Auth0 FGA - Role-based document access with RAG
          </p>
        </div>
        <div className="user-info">
          {user && (
            <>
              <img src={user.picture} alt={user.name} className="user-avatar" />
              <div>
                <p className="user-name">{user.name}</p>
                <p className="user-email">{user.email}</p>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          <span className="icon">💬</span> Ask Questions
        </button>
        <button
          className={`tab ${activeTab === 'documents' ? 'active' : ''}`}
          onClick={() => setActiveTab('documents')}
        >
          <span className="icon">📄</span> My Documents
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'chat' && (
          <div className="tab-pane">
            <RAGBot />
          </div>
        )}
        {activeTab === 'documents' && (
          <div className="tab-pane">
            <DocumentAccess documents={MOCK_DOCUMENTS} />
          </div>
        )}
      </div>

      <div className="dashboard-footer">
        <div className="footer-section">
          <h4>About Auth0 FGA</h4>
          <p>
            This dashboard demonstrates fine-grained authorization (FGA) in action. Access to documents is
            controlled by Auth0 FGA policies based on your role and permissions. The RAG system filters
            documents before generating answers, ensuring you only see relevant and authorized information.
          </p>
        </div>
        <div className="footer-section">
          <h4>How It Works</h4>
          <ul>
            <li>🔍 Ask a question about documents</li>
            <li>📚 RAG retrieves candidate documents</li>
            <li>🔐 Auth0 FGA checks your permissions</li>
            <li>✅ Only authorized documents are used</li>
            <li>💬 You get personalized answers</li>
          </ul>
        </div>
        <div className="footer-section">
          <h4>Security</h4>
          <p>
            All access is logged and enforced at the document level. Auth0 FGA ensures that even if a
            document is in the RAG index, it won't be used to answer your question unless you have permission.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RAGDashboard;
