import { useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import './VetoAgentPage.css';

type ActionStatus = 'idle' | 'fetching' | 'awaiting-approval' | 'approved' | 'denied';

function VetoAgentPage() {
  const { user } = useAuth0();
  const [status, setStatus] = useState<ActionStatus>('idle');
  const [activityLog, setActivityLog] = useState<string[]>([
    'Token Vault connected to third-party service credentials.',
    'Asynchronous Authorization (CIBA) ready for critical actions.',
  ]);

  const appendLog = (entry: string) => {
    setActivityLog((previous) => [entry, ...previous].slice(0, 5));
  };

  const runSafeAction = () => {
    setStatus('fetching');
    appendLog('Fetched inbox metadata and unread counts from the connected service.');

    window.setTimeout(() => {
      setStatus('idle');
      appendLog('Safe action completed without user intervention.');
    }, 1200);
  };

  const requestCriticalAction = () => {
    setStatus('awaiting-approval');
    appendLog('Critical action paused: approval request sent out-of-band.');

    window.setTimeout(() => {
      appendLog('Push notification/email sent to the user for approval.');
    }, 400);
  };

  const approveAction = () => {
    setStatus('approved');
    appendLog('User approved the request in the external approval channel.');

    window.setTimeout(() => {
      setStatus('idle');
      appendLog('Critical action executed after approval.' );
    }, 1200);
  };

  const denyAction = () => {
    setStatus('denied');
    appendLog('User vetoed the request. Execution halted.');

    window.setTimeout(() => {
      setStatus('idle');
    }, 1200);
  };

  return (
    <div className="veto-agent-page">
      <section className="veto-hero">
        <div className="veto-hero-copy">
          <p className="eyebrow">Separate page · Token Vault + CIBA</p>
          <h1>The Veto Agent</h1>
          <p className="lead">
            Safe reads happen instantly. Risky actions pause for user approval outside chat.
          </p>
          <div className="hero-pills">
            <span>Token Vault</span>
            <span>Asynchronous Authorization</span>
            <span>Push / Email Consent</span>
          </div>
        </div>

        <div className="veto-status-card">
          <div className="status-top">
            <div>
              <p className="status-label">Connected account</p>
              <h2>{user?.name || 'Signed-in user'}</h2>
            </div>
            <span className={`status-badge ${status}`}>{status.replace('-', ' ')}</span>
          </div>

          <div className="status-grid">
            <div>
              <span className="mini-label">Token Vault</span>
              <strong>Encrypted</strong>
              <p>Third-party tokens stay outside the chat session.</p>
            </div>
            <div>
              <span className="mini-label">Approval Channel</span>
              <strong>CIBA flow</strong>
              <p>Approval is requested through email or push notification.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="veto-grid">
        <article className="veto-panel">
          <p className="panel-kicker">1. Safe retrieval</p>
          <h3>Read-only access</h3>
          <p>Pull non-sensitive data from the connected service.</p>
          <div className="action-row">
            <button className="cool-button" onClick={runSafeAction} disabled={status === 'fetching'}>
              {status === 'fetching' ? 'Fetching...' : 'Fetch safe data'}
            </button>
            <span className="action-note">No approval needed.</span>
          </div>
        </article>

        <article className="veto-panel alert">
          <p className="panel-kicker">2. Critical action</p>
          <h3>Pause before impact</h3>
          <p>Deletions, sends, and scheduling actions request out-of-band approval.</p>
          <div className="action-row">
            <button className="cool-button danger" onClick={requestCriticalAction} disabled={status === 'awaiting-approval'}>
              {status === 'awaiting-approval' ? 'Waiting for approval...' : 'Request approval for critical action'}
            </button>
            <span className="action-note">Execution pauses until the user responds.</span>
          </div>
        </article>

        <article className="veto-panel timeline">
          <p className="panel-kicker">3. Audit trail</p>
          <h3>Every step is logged</h3>
          <ul>
            <li>Vault token used for service access</li>
            <li>Approval requested outside chat</li>
            <li>Execution resumes only after consent</li>
          </ul>
        </article>
      </section>

      <section className="approval-zone">
        <div className={`approval-card ${status === 'awaiting-approval' ? 'pending' : ''}`}>
          <div>
            <p className="panel-kicker">Approval state</p>
            <h3>
              {status === 'awaiting-approval'
                ? 'Waiting for user decision'
                : status === 'approved'
                  ? 'Action approved'
                  : status === 'denied'
                    ? 'Action vetoed'
                    : 'Idle'}
            </h3>
            <p>
              {status === 'awaiting-approval'
                ? 'The agent is paused until approval arrives.'
                : 'This panel shows the handoff from agent to user.'}
            </p>
          </div>

          <div className="approval-actions">
            <button className="cool-button" onClick={approveAction} disabled={status !== 'awaiting-approval'}>
              Approve
            </button>
            <button className="cool-button ghost" onClick={denyAction} disabled={status !== 'awaiting-approval'}>
              Deny
            </button>
          </div>
        </div>

        <div className={`activity-log ${status === 'awaiting-approval' ? 'hot' : ''}`}>
          <p className="panel-kicker">Live log</p>
          {activityLog.map((entry, index) => (
            <div key={`${entry}-${index}`} className={`log-entry ${index === 0 ? 'latest' : ''}`}>
              {entry}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default VetoAgentPage;