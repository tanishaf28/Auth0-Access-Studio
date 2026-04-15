# Auth0 RAG Bot - Implementation Guide

Complete guide to set up the Privacy-Aware RAG Bot with Auth0 FGA.

## 📋 Table of Contents

1. [Auth0 Setup](#auth0-setup)
2. [FGA Configuration](#fga-configuration)
3. [Backend Services](#backend-services)
4. [Frontend Configuration](#frontend-configuration)
5. [Testing](#testing)
6. [Deployment](#deployment)

## Auth0 Setup

### Step 1: Create Auth0 Application

1. Go to [Auth0 Dashboard](https://manage.auth0.com)
2. Navigate to **Applications > Applications**
3. Click **Create Application**
4. Select **Single Page Application**
5. Choose **React** as your technology

### Step 2: Configure Application Settings

**Application URIs:**
- Allowed Callback URLs: `http://localhost:5173`
- Allowed Logout URLs: `http://localhost:5173`
- Allowed Web Origins: `http://localhost:5173`

**Application Metadata:**
- Add custom claims for roles and departments

### Step 3: Update .env

```env
VITE_AUTH0_DOMAIN=your-tenant.us.auth0.com
VITE_AUTH0_CLIENT_ID=your_app_client_id
```

## FGA Configuration

### Step 1: Enable Fine-Grained Authorization

In Auth0 Dashboard:
1. Go to **Organizations > Fine Grained Authorization**
2. Click **Enable FGA**
3. Create new FGA API

### Step 2: Set Up Authorization Model

Create an FGA Store and define this model:

```
model
  schema 1.1

type user

type document
  relations
    define view: [user]
    define edit: [user] 
    define delete: [user]
    define admin: [user]
```

### Step 3: Configure Tuples (Access Rules)

Add relationships in the FGA console:

```
# Managers can view any budget document
user:alice#access view document:budget_q4
user:alice#access edit document:budget_q4
user:alice#access admin document:budget_q4

# Employees can only view policies
user:bob#access view document:company_policies
user:bob#access view document:benefits_guide

# HR Managers have special access
user:charlie#access view document:salary_structure
user:charlie#access edit document:salary_structure
```

### Step 4: Get FGA API Credentials

1. Navigate to **Organizations > APIs**
2. Create **Fine Grained Authorization API**
3. Get API credentials:
   - FGA Store ID
   - FGA API Key
   - FGA API Endpoint: `https://api.fga.example.com/stores/{store_id}`

## Backend Services

### FGA Service Setup

Create `backend/fga-service/index.js`:

```javascript
const express = require('express');
const { OpenFgaClient } = require('@openfga/sdk');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const fgaClient = new OpenFgaClient({
  apiUrl: process.env.FGA_API_URL,
  storeId: process.env.FGA_STORE_ID,
  authorizationModelId: process.env.FGA_MODEL_ID,
});

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    req.user = jwt.verify(token, process.env.AUTH0_PUBLIC_KEY);
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// FGA Check endpoint
app.post('/api/fga/check', verifyToken, async (req, res) => {
  const { user, relation, object } = req.body;
  
  try {
    const response = await fgaClient.check({
      user,
      relation,
      object,
    });
    
    res.json({
      allowed: response.allowed,
      reason: response.allowed ? null : 'Access denied by FGA policy',
    });
  } catch (error) {
    console.error('FGA check error:', error);
    res.status(500).json({ error: 'FGA check failed' });
  }
});

// List accessible documents
app.get('/api/fga/list', verifyToken, async (req, res) => {
  const { user, relation } = req.query;
  
  try {
    const response = await fgaClient.listObjects({
      user,
      relation,
      type: 'document',
    });
    
    res.json({ objects: response.objects });
  } catch (error) {
    console.error('FGA list error:', error);
    res.status(500).json({ error: 'FGA list failed' });
  }
});

app.listen(8080, () => {
  console.log('FGA Service running on port 8080');
});
```

Install dependencies:
```bash
npm install @openfga/sdk jsonwebtoken express
```

### RAG Service Setup

Create `backend/rag-service/index.js`:

```javascript
const express = require('express');
const { OpenAI } = require('openai');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Mock document database with embeddings
const documents = [
  {
    id: 'doc_001',
    title: 'Q4 Budget Report',
    content: 'Q4 budget details...',
    embedding: [], // Would be actual embedding
    classification: 'confidential',
  },
  {
    id: 'doc_002',
    title: 'Company Policies',
    content: 'Policy documentation...',
    embedding: [],
    classification: 'public',
  },
  // ... more documents
];

// Middleware
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    req.user = jwt.verify(token, process.env.AUTH0_PUBLIC_KEY);
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Retrieve documents matching query
app.post('/api/rag/retrieve', verifyToken, async (req, res) => {
  const { question } = req.body;
  
  try {
    // In production: Use vector search with embeddings
    // For demo: Return all documents
    const candidates = documents.map(doc => ({
      id: doc.id,
      title: doc.title,
      content: doc.content,
      classification: doc.classification,
      department: 'General',
      createdAt: new Date().toISOString(),
    }));
    
    res.json(candidates);
  } catch (error) {
    console.error('Retrieval error:', error);
    res.status(500).json({ error: 'Retrieval failed' });
  }
});

// Generate answer using LLM
app.post('/api/rag/generate', verifyToken, async (req, res) => {
  const { question, documents } = req.body;
  
  try {
    if (!documents || documents.length === 0) {
      return res.json({
        answer: 'No documents available to answer this question.',
      });
    }
    
    const context = documents
      .map(doc => `[${doc.title}]\n${doc.content}`)
      .join('\n\n');
    
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant answering questions based on provided documents. Be concise and cite your sources.',
        },
        {
          role: 'user',
          content: `Documents:\n${context}\n\nQuestion: ${question}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });
    
    res.json({
      answer: response.choices[0].message.content,
    });
  } catch (error) {
    console.error('Generation error:', error);
    res.status(500).json({ error: 'Answer generation failed' });
  }
});

app.listen(8081, () => {
  console.log('RAG Service running on port 8081');
});
```

Install dependencies:
```bash
npm install openai express jsonwebtoken
```

### Environment Setup

Create `backend/.env`:

```env
# Auth0
AUTH0_DOMAIN=your-tenant.us.auth0.com
AUTH0_CLIENT_ID=your_api_client_id
AUTH0_CLIENT_SECRET=your_api_client_secret
AUTH0_PUBLIC_KEY=your_public_key

# FGA
FGA_API_URL=https://api.fga.example.com
FGA_STORE_ID=your_store_id
FGA_AUTHORIZATION_MODEL_ID=your_model_id
FGA_API_KEY=your_fga_api_key

# OpenAI
OPENAI_API_KEY=sk-...

# Services
FGA_SERVICE_PORT=8080
RAG_SERVICE_PORT=8081
```

## Frontend Configuration

### 1. Update Environment Variables

`.env`:
```env
VITE_AUTH0_DOMAIN=your-tenant.us.auth0.com
VITE_AUTH0_CLIENT_ID=your_spa_client_id
VITE_FGA_API_URL=http://localhost:8080
VITE_RAG_API_URL=http://localhost:8081
```

### 2. Configure Auth0 Provider

`src/main.tsx` already includes Auth0Provider setup with correct configuration.

### 3. Token Management

The application automatically:
- Obtains access tokens from Auth0
- Passes tokens to backend services
- Refreshes tokens when needed

## Testing

### Test FGA Access Control

1. **Create test users in Auth0:**
   - alice (manager role)
   - bob (employee role)
   - charlie (hr_manager role)

2. **Set up FGA rules:**
   ```
   user:alice view document:budget_q4
   user:bob view document:company_policies
   user:charlie view document:salary_structure
   ```

3. **Test in application:**
   - Log in as alice → Ask about budget → Should work
   - Log in as bob → Ask about budget → Should be denied
   - Log in as charlie → Ask about salary → Should work

### Manual Testing

```bash
# Test FGA endpoint
curl -X POST http://localhost:8080/api/fga/check \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "user": "user:alice",
    "relation": "view",
    "object": "document:budget_q4"
  }'

# Response if allowed
{"allowed": true, "reason": null}

# Response if denied
{"allowed": false, "reason": "Access denied by FGA policy"}
```

## Deployment

### Docker Deployment

**Frontend Dockerfile:**
```dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
RUN npm install -g serve
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
```

**Backend Dockerfile:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 8080 8081
CMD ["node", "index.js"]
```

### Environment Configuration for Production

Update Auth0 Application Settings:
- Allowed Callback URLs: `https://your-domain.com`
- Allowed Logout URLs: `https://your-domain.com`
- Allowed Web Origins: `https://your-domain.com`

Update `.env` for production:
```env
VITE_AUTH0_DOMAIN=your-tenant.us.auth0.com
VITE_AUTH0_CLIENT_ID=prod_client_id
VITE_FGA_API_URL=https://your-fga-api.com
VITE_RAG_API_URL=https://your-rag-api.com
```

## Monitoring & Logging

### FGA Audit Logs

Check Auth0 console for access attempts:
- Navigate to **Logs**
- Filter by FGA operations
- Monitor authorization decisions

### Application Logging

Add logging to services:
```javascript
console.log(`[FGA] User ${user} checking access to ${object}`);
console.log(`[RAG] Generating answer from ${documents.length} documents`);
```

## Support & Resources

- [Auth0 FGA Documentation](https://auth0.com/docs)
- [OpenFGA SDK](https://github.com/openfga/sdk-javascript)
- [OpenAI API](https://platform.openai.com/docs)
- [React Auth0](https://github.com/auth0/auth0-react)

---

**For questions or issues, refer to official documentation or contact Auth0 support.**
