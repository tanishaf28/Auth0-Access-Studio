import type { RAGResponse, Document } from '../types';
import { fgaService } from './fgaService';

/**
 * RAG Service
 * Handles document retrieval with privacy-aware filtering
 */
class RAGService {
  private ragApiUrl: string;
  private accessToken: string = '';

  constructor() {
    this.ragApiUrl = import.meta.env.VITE_RAG_API_URL || 'http://localhost:8081';
  }

  setAccessToken(token: string) {
    this.accessToken = token;
    fgaService.setAccessToken(token);
  }

  /**
   * Query the RAG system with privacy-aware document filtering
   */
  async query(userId: string, question: string): Promise<RAGResponse> {
    try {
      // Step 1: Get initial document candidates from RAG
      const candidates = await this.retrieveDocuments(question);

      // Step 2: Filter by FGA - check user access to each document
      const accessibleDocs = await this.filterByAccess(userId, candidates);

      // Step 3: Generate answer from accessible documents
      const answer = await this.generateAnswer(question, accessibleDocs);

      return {
        answer,
        sources: accessibleDocs,
        confidence: accessibleDocs.length > 0 ? 0.95 : 0.5,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('RAG query error:', error);
      throw error;
    }
  }

  /**
   * Retrieve candidate documents from vector database
   */
  private async retrieveDocuments(question: string): Promise<Document[]> {
    try {
      const response = await fetch(`${this.ragApiUrl}/api/rag/retrieve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.accessToken}`,
        },
        body: JSON.stringify({ question }),
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error(`RAG service rejected the request: ${response.statusText}`);
      }

      if (!response.ok) {
        throw new Error(`Document retrieval failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Document retrieval error:', error);
      throw error instanceof Error ? error : new Error('RAG retrieval service unavailable');
    }
  }

  /**
   * Filter documents based on FGA access control
   */
  private async filterByAccess(userId: string, documents: Document[]): Promise<Document[]> {
    const documentIds = documents.map((doc) => doc.id);
    const accessMap = await fgaService.checkDocumentsAccess(userId, documentIds);

    return documents.filter((doc) => accessMap.get(doc.id) || false);
  }

  /**
   * Generate answer using LLM based on accessible documents
   */
  private async generateAnswer(question: string, documents: Document[]): Promise<string> {
    try {
      if (documents.length === 0) {
        return `I don't have access to documents that could answer your question: "${question}". 
                Please contact your administrator if you believe you should have access.`;
      }

      const response = await fetch(`${this.ragApiUrl}/api/rag/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.accessToken}`,
        },
        body: JSON.stringify({
          question,
          documents: documents.map((doc) => ({
            id: doc.id,
            title: doc.title,
            content: doc.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error(`Answer generation failed: ${response.statusText}`);
      }

      const data = await response.json();
      return data.answer;
    } catch (error) {
      console.error('Answer generation error:', error);
      return 'Sorry, I encountered an error while generating an answer.';
    }
  }

  /**
   * Get mock RAG response for demo purposes
   */
  getDemoResponse(_userId: string, _question: string): RAGResponse {
    const mockDocuments: Document[] = [
      {
        id: 'doc_001',
        title: 'Q4 Budget Report',
        content: 'The Q4 budget allocation includes...',
        department: 'Finance',
        classification: 'confidential',
        requiredRole: 'manager',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'doc_002',
        title: 'Company Policies',
        content: 'All employees should follow these policies...',
        department: 'HR',
        classification: 'internal',
        createdAt: new Date().toISOString(),
      },
    ];

    return {
      answer: 'Based on the accessible documents, here is the information relevant to your question...',
      sources: mockDocuments,
      confidence: 0.85,
      timestamp: new Date().toISOString(),
    };
  }
}

export const ragService = new RAGService();
