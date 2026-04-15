import type { FGACheckRequest, FGACheckResponse } from '../types';

/**
 * Auth0 FGA Service
 * Handles fine-grained authorization checks
 */
class Auth0FGAService {
  private fgaApiUrl: string;
  private accessToken: string = '';

  constructor() {
    this.fgaApiUrl = import.meta.env.VITE_FGA_API_URL || 'http://localhost:8080';
  }

  setAccessToken(token: string) {
    this.accessToken = token;
  }

  /**
   * Check if a user has access to a document
   * Implements the check: user:{userId} can {relation} document:{documentId}
   */
  async checkDocumentAccess(
    userId: string,
    documentId: string,
    relation: string = 'view'
  ): Promise<FGACheckResponse> {
    try {
      const response = await fetch(`${this.fgaApiUrl}/api/fga/check`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.accessToken}`,
        },
        body: JSON.stringify({
          user: `user:${userId}`,
          relation,
          object: `document:${documentId}`,
        } as FGACheckRequest),
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error(`FGA authorization rejected the request: ${response.statusText}`);
      }

      if (!response.ok) {
        throw new Error(`FGA check failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('FGA check error:', error);
      throw error instanceof Error ? error : new Error('FGA authorization check failed');
    }
  }

  /**
   * Check multiple document access in batch
   */
  async checkDocumentsAccess(
    userId: string,
    documentIds: string[],
    relation: string = 'view'
  ): Promise<Map<string, boolean>> {
    const results = new Map<string, boolean>();

    const checks = documentIds.map((docId) =>
      this.checkDocumentAccess(userId, docId, relation).then((result) => ({
        docId,
        allowed: result.allowed,
      }))
    );

    const resolved = await Promise.all(checks);
    resolved.forEach(({ docId, allowed }) => {
      results.set(docId, allowed);
    });

    return results;
  }

  /**
   * List all documents a user can access
   */
  async listAccessibleDocuments(userId: string): Promise<string[]> {
    try {
      const response = await fetch(
        `${this.fgaApiUrl}/api/fga/list?user=user:${userId}&relation=view`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to list accessible documents: ${response.statusText}`);
      }

      const data = await response.json();
      return data.objects || [];
    } catch (error) {
      console.error('List accessible documents error:', error);
      return [];
    }
  }

  /**
   * Get authorization context for current user and document
   */
  async getAuthContext(userId: string, documentId: string) {
    const canView = await this.checkDocumentAccess(userId, documentId, 'view');
    const canEdit = await this.checkDocumentAccess(userId, documentId, 'edit');
    const canDelete = await this.checkDocumentAccess(userId, documentId, 'delete');

    return {
      userId,
      documentId,
      permissions: {
        view: canView.allowed,
        edit: canEdit.allowed,
        delete: canDelete.allowed,
      },
    };
  }
}

export const fgaService = new Auth0FGAService();
