# Auth0 Access Studio

Auth0 Access Studio is a set of Auth0-focused demo experiences built with React, TypeScript, and Vite.

## Demo pages

### 1. Privacy-Aware RAG Bot

The RAG dashboard demonstrates how to combine Auth0 FGA with retrieval-augmented generation so document answers only use content the user is allowed to see.

Highlights:


### 2. Context-Preserving Assistant

The Context-Preserving Assistant shows how a single authenticated session can be carried through both a first-party API and a third-party API without losing user identity.

Highlights:


### 3. The Veto Agent

The Veto Agent page demonstrates an AI assistant connected to a third-party service such as Google Calendar, Slack, or GitHub.

Highlights:


### 3. Auth0 shell and profile experience

The authenticated shell provides login, logout, navigation, and a profile view that ties the demos together.

Highlights:


## Running locally

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## Environment variables

Update `.env` as needed:

```env
VITE_AUTH0_DOMAIN=your-auth0-domain.auth0.com
VITE_AUTH0_CLIENT_ID=your_client_id
VITE_AUTH0_REDIRECT_URI=http://localhost:5173
VITE_FGA_API_URL=http://localhost:8080
VITE_RAG_API_URL=http://localhost:8081
```

## Build

```bash
npm run build
```

## Project structure

```text
auth0-access-studio/
├── src/
│   ├── components/
│   │   ├── Navigation/
│   │   ├── RAGBot/
│   │   └── DocumentAccess/
│   ├── pages/
│   │   ├── RAGDashboard.tsx
│   │   ├── ContextAssistantPage.tsx
│   │   └── VetoAgentPage.tsx
│   ├── services/
│   ├── types/
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
├── .env
├── package.json
└── vite.config.ts
```

## Auth0 FGA model

```text
type user
type document
  relations
    define view: [user]
    define edit: [user]
    define delete: [user]
```

## Suggested demo flow

1. Log in with Auth0.
2. Open the RAG dashboard and ask a question.
3. Switch to the Context Assistant page and run through the identity-preserving API flow.
4. Switch to the Veto Agent page, trigger a safe fetch, then trigger a critical action and approve or deny it out of band.

## Notes

