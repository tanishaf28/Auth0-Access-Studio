import './ContextAssistantPage.css';

const ContextAssistantPage = () => {
  return (
    <div className="context-page">
      <section className="context-hero">
        <div className="context-copy">
          <p className="context-kicker">Context Preserving Assistant</p>
          <h1>One identity. Two APIs. No lost context.</h1>
          <p className="context-lead">
            The assistant keeps the signed-in user attached to every step, from internal profile lookup to delegated
            third-party calls.
          </p>

          <div className="context-pills">
            <span>Universal Login</span>
            <span>First-party API</span>
            <span>Third-party API</span>
          </div>
        </div>

        <div className="context-summary-card">
          <div className="summary-row">
            <span>Session</span>
            <strong>Authenticated once</strong>
          </div>
          <div className="summary-row">
            <span>Internal API</span>
            <strong>Reads user settings</strong>
          </div>
          <div className="summary-row">
            <span>External API</span>
            <strong>Uses delegated access</strong>
          </div>
        </div>
      </section>

      <section className="context-grid">
        <article className="context-card">
          <p className="card-step">1. Authenticate</p>
          <h3>Universal Login starts the session</h3>
          <p>Identity is captured once and reused across the conversation.</p>
          <div className="mini-metric">
            <span>Source</span>
            <strong>Auth0 Universal Login</strong>
          </div>
        </article>

        <article className="context-card accent">
          <p className="card-step">2. First-party API</p>
          <h3>Fetch a user setting</h3>
          <p>Use the user token to read internal preferences or profile data.</p>
          <div className="mini-metric">
            <span>Example</span>
            <strong>Timezone, role, or notification default</strong>
          </div>
        </article>

        <article className="context-card">
          <p className="card-step">3. Third-party API</p>
          <h3>Call an external service</h3>
          <p>Use delegated access for weather, calendar, or similar public APIs.</p>
          <div className="mini-metric">
            <span>Example</span>
            <strong>Weather or calendar lookup</strong>
          </div>
        </article>
      </section>

      <section className="context-flow">
        <div className="flow-panel">
          <p className="card-step">Conversation flow</p>
          <h3>Single chat, preserved identity</h3>
          <ol>
            <li>Sign in once with Universal Login.</li>
            <li>Read a user-specific setting from the internal API.</li>
            <li>Call the third-party API with the same session context.</li>
            <li>Return one combined answer.</li>
          </ol>
        </div>

        <div className="flow-panel muted">
          <p className="card-step">Success criteria</p>
          <h3>What this page proves</h3>
          <ul>
            <li>Identity survives across the full conversation.</li>
            <li>First-party and third-party data can be combined safely.</li>
            <li>Token Vault can keep delegated access isolated.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};

export default ContextAssistantPage;