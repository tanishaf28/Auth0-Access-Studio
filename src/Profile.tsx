import { useAuth0 } from "@auth0/auth0-react";
import "./Profile.css";

const Profile = () => {
  const { user, isAuthenticated, isLoading } = useAuth0();

  if (isLoading) {
    return (
      <div className="profile-loading">
        <div className="loader"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    isAuthenticated && (
      <div className="profile-container">
        <div className="profile-card">
          <div className="profile-header">
            <img
              src={user?.picture}
              alt={user?.name}
              className="profile-picture"
            />
            <div className="profile-badge">✓ Verified</div>
          </div>

          <div className="profile-info">
            <h2 className="profile-name">{user?.name}</h2>
            <p className="profile-email">{user?.email}</p>
            
            <div className="profile-details">
              <div className="detail-row">
                <span className="detail-label">User ID:</span>
                <span className="detail-value">{user?.sub?.split("|")[1]}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Provider:</span>
                <span className="detail-value">{user?.sub?.split("|")[0]}</span>
              </div>
            </div>
          </div>

          <div className="profile-actions">
            <div className="action-card">
              <h4>🔐 Security</h4>
              <p>Your account is protected with Auth0 authentication</p>
            </div>
            <div className="action-card">
              <h4>📚 Knowledge Assistant</h4>
              <p>Access role-based documents with privacy controls</p>
            </div>
            <div className="action-card">
              <h4>🔍 Fine-Grained Access</h4>
              <p>Auth0 FGA ensures document-level authorization</p>
            </div>
          </div>
        </div>
      </div>
    )
  );
};

export default Profile;
