// User and role types
export interface User {
  sub: string;
  email?: string;
  name?: string;
  picture?: string;
  role?: string;
  department?: string;
}

// Document types
export interface Document {
  id: string;
  title: string;
  content: string;
  department: string;
  classification: 'public' | 'internal' | 'confidential';
  requiredRole?: string;
  createdAt: string;
}

// FGA-related types
export interface FGACheckRequest {
  user: string;
  relation: string;
  object: string;
}

export interface FGACheckResponse {
  allowed: boolean;
  reason?: string;
}

// RAG types
export interface RAGQuery {
  question: string;
  userId: string;
}

export interface RAGResponse {
  answer: string;
  sources: Document[];
  confidence: number;
  timestamp: string;
}

// Chat types
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: Document[];
}
