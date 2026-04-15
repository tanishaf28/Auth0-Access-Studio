import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import type { Document } from '../../types';
import { fgaService } from '../../services/fgaService';
import './DocumentAccess.css';

interface DocumentAccessProps {
  documents: Document[];
}

interface DocumentWithAccess extends Document {
  access: {
    view: boolean;
    edit: boolean;
    delete: boolean;
  };
}

const DocumentAccess: React.FC<DocumentAccessProps> = ({ documents }) => {
  const { user, getAccessTokenSilently } = useAuth0();
  const [docsWithAccess, setDocsWithAccess] = useState<DocumentWithAccess[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessError, setAccessError] = useState<string | null>(null);

  useEffect(() => {
    const checkAccess = async () => {
      if (!user?.sub) {
        setDocsWithAccess(
          documents.map((doc) => ({
            ...doc,
            access: { view: false, edit: false, delete: false },
          }))
        );
        setAccessError('Sign in to check document permissions.');
        setLoading(false);
        return;
      }

      const userId = user.sub;

      try {
        const token = await getAccessTokenSilently();
        fgaService.setAccessToken(token);

        const checked = await Promise.all(
          documents.map(async (doc) => {
            const authContext = await fgaService.getAuthContext(userId, doc.id);
            return {
              ...doc,
              access: authContext.permissions,
            };
          })
        );

        setDocsWithAccess(checked);
        setAccessError(null);
      } catch (error) {
        console.error('Failed to check document access:', error);
        setAccessError('FGA service is unavailable right now, so permissions could not be checked. Showing the documents anyway.');
        setDocsWithAccess(
          documents.map((doc) => ({
            ...doc,
            access: { view: false, edit: false, delete: false },
          }))
        );
      } finally {
        setLoading(false);
      }
    };

    checkAccess();
  }, [user, documents, getAccessTokenSilently]);

  if (loading) {
    return <div className="document-access-loader">Loading documents...</div>;
  }

  return (
    <div className="document-access-container">
      <h3>Documents</h3>
      {accessError && <div className="document-access-warning">{accessError}</div>}
      <div className="documents-grid">
        {docsWithAccess.map((doc) => (
          <div key={doc.id} className="document-card">
            <div className="document-header">
              <h4>{doc.title}</h4>
              <span className={`classification ${doc.classification}`}>
                {doc.classification}
              </span>
            </div>

            <div className="document-meta">
              <span className="department">📊 {doc.department}</span>
            </div>

            <div className="access-controls">
              <div className="permission">
                <input
                  type="checkbox"
                  checked={doc.access.view}
                  disabled
                  id={`view-${doc.id}`}
                />
                <label htmlFor={`view-${doc.id}`}>
                  <span className={doc.access.view ? 'allowed' : 'denied'}>
                    {doc.access.view ? '✓' : '✗'}
                  </span>
                  View
                </label>
              </div>

              <div className="permission">
                <input
                  type="checkbox"
                  checked={doc.access.edit}
                  disabled
                  id={`edit-${doc.id}`}
                />
                <label htmlFor={`edit-${doc.id}`}>
                  <span className={doc.access.edit ? 'allowed' : 'denied'}>
                    {doc.access.edit ? '✓' : '✗'}
                  </span>
                  Edit
                </label>
              </div>

              <div className="permission">
                <input
                  type="checkbox"
                  checked={doc.access.delete}
                  disabled
                  id={`delete-${doc.id}`}
                />
                <label htmlFor={`delete-${doc.id}`}>
                  <span className={doc.access.delete ? 'allowed' : 'denied'}>
                    {doc.access.delete ? '✓' : '✗'}
                  </span>
                  Delete
                </label>
              </div>
            </div>

            {!doc.access.view && (
              <div className="access-denied-notice">
                <span>🔒</span> Access Denied by FGA Policy
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DocumentAccess;
