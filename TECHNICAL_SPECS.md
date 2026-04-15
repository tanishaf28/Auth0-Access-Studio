# Auth0 RAG Bot - Technical Specifications & Features

## 🏗️ Architecture

### Frontend Stack
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **State Management**: React Hooks
- **UI Components**: Custom React components with CSS3
- **Authentication**: Auth0 React SDK
- **API Client**: Fetch API with Bearer tokens

### Technology Stack
```
Frontend:
├── React 18
├── TypeScript 5
├── Vite 8
├── CSS3 (no external UI framework)
├── Auth0 React SDK
└── Fetch API

Services (To Implement):
├── FGA Service (Node.js + OpenFGA SDK)
├── RAG Service (Node.js + OpenAI SDK)
└── Vector Database (Your choice)
```

## 📋 Components Overview

### 1. Navigation Component
**File**: `src/components/Navigation/Navigation.tsx`

Features:
- Sticky navigation bar
- Tab-based page navigation
- User profile quick access
- Logout functionality
- Responsive mobile menu
- Gradient background with smooth transitions

Properties:
```typescript
interface NavigationProps {
  currentPage: 'home' | 'rag-dashboard';
  onNavigate: (page: 'home' | 'rag-dashboard') => void;
}
```

### 2. RAG Bot Component
**File**: `src/components/RAGBot/RAGBot.tsx`

Features:
- Real-time chat interface
- Message history management
- Document source display
- Typing indicators
- Auto-scroll to latest message
- Input validation
- Loading states
- Error handling

State Management:
- Messages array
- Loading state
- Input field
- Error messages

Methods:
- `handleSendMessage()` - Process user input
- Auto-scroll on new messages

### 3. Document Access Component
**File**: `src/components/DocumentAccess/DocumentAccess.tsx`

Features:
- Grid layout for documents
- Classification badges
- Permission indicators
- FGA check integration
- Real-time permission fetching
- Access denial notices
- Responsive grid

State Management:
- Documents with access info
- Loading state
- FGA permission checks

### 4. Profile Component
**File**: `src/Profile.tsx`

Features:
- User avatar display
- Profile information
- Verified badge
- User ID and provider display
- Feature highlight cards
- Loading state

### 5. Login/Logout Buttons
**Files**: `src/LoginButton.tsx`, `src/LogoutButton.tsx`

Features:
- Auth0 integration
- Redirect handling
- Logout redirect configuration

## 🔐 Service Layer

### FGA Service
**File**: `src/services/fgaService.ts`

Methods:
```typescript
// Check single document access
async checkDocumentAccess(
  userId: string,
  documentId: string,
  relation: string = 'view'
): Promise<FGACheckResponse>

// Check multiple documents in parallel
async checkDocumentsAccess(
  userId: string,
  documentIds: string[],
  relation: string = 'view'
): Promise<Map<string, boolean>>

// List accessible documents
async listAccessibleDocuments(userId: string): Promise<string[]>

// Get full auth context
async getAuthContext(userId: string, documentId: string)
```

### RAG Service
**File**: `src/services/ragService.ts`

Methods:
```typescript
// Main query method with FGA filtering
async query(userId: string, question: string): Promise<RAGResponse>

// Retrieve candidate documents
private retrieveDocuments(question: string): Promise<Document[]>

// Filter by FGA access
private filterByAccess(userId: string, documents: Document[]): Promise<Document[]>

// Generate LLM answer
private generateAnswer(question: string, documents: Document[]): Promise<string>

// Get mock response for testing
getDemoResponse(userId: string, question: string): RAGResponse
```

## 📊 Type Definitions

**File**: `src/types/index.ts`

```typescript
interface User {
  sub: string;
  email?: string;
  name?: string;
  picture?: string;
  role?: string;
  department?: string;
}

interface Document {
  id: string;
  title: string;
  content: string;
  department: string;
  classification: 'public' | 'internal' | 'confidential';
  requiredRole?: string;
  createdAt: string;
}

interface FGACheckRequest {
  user: string;
  relation: string;
  object: string;
}

interface FGACheckResponse {
  allowed: boolean;
  reason?: string;
}

interface RAGQuery {
  question: string;
  userId: string;
}

interface RAGResponse {
  answer: string;
  sources: Document[];
  confidence: number;
  timestamp: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: Document[];
}
```

## 🎨 UI/UX Features

### Color Scheme
- **Primary**: #667eea (Purple)
- **Secondary**: #764ba2 (Dark Purple)
- **Accent**: #9db8d6 (Light Blue)
- **Background**: #f5f7fa (Light Gray)

### Typography
- **Headlines**: 700-800 weight, 22-48px
- **Body**: 400-500 weight, 14-15px
- **Labels**: 600 weight, 13px

### Spacing
- **Large**: 40px
- **Medium**: 20-25px
- **Small**: 10-16px

### Animations
- Fade-in: 0.3s ease-out
- Slide-up: 0.5s ease-out
- Typing indicator: 1.4s infinite
- Hover: 0.3s ease
- Transitions: 0.3s all ease

### Responsive Breakpoints
- Desktop: 1024px+
- Tablet: 768px - 1023px
- Mobile: < 768px
- Small Mobile: < 600px

## 🔌 API Integration Points

### Backend Service URLs (from .env)
```
FGA Service:     http://localhost:8080
RAG Service:     http://localhost:8081
```

### Expected Endpoints

**FGA Service**
```
POST /api/fga/check
POST /api/fga/list
```

**RAG Service**
```
POST /api/rag/retrieve
POST /api/rag/generate
```

## 📈 Performance Metrics

### Bundle Size (Estimated)
- React + Dependencies: ~120KB
- Application Code: ~45KB
- CSS: ~25KB
- Total (gzipped): ~80KB

### Load Time Targets
- First Contentful Paint: < 1s
- Largest Contentful Paint: < 2.5s
- Cumulative Layout Shift: < 0.1
- Total Blocking Time: < 200ms

## ♿ Accessibility Features

- **WCAG 2.1 AA** compliance
- Semantic HTML structure
- ARIA labels on interactive elements
- Keyboard navigation support
- Color contrast ratios ≥ 4.5:1
- Focus indicators visible
- Loading states announced

## 🔐 Security Features

### Authentication
- Auth0 OAuth 2.0 / OIDC
- JWT token handling
- Automatic token refresh
- Secure session management

### Authorization
- FGA-based access control
- Per-document permission checks
- Role-based filtering
- Access denial messages

### Data Protection
- HTTPS/TLS for all communications
- Secure token storage
- No sensitive data in localStorage
- CORS headers validation

## 📦 Dependencies

### Package.json
```json
{
  "dependencies": {
    "react": "^18.x",
    "react-dom": "^18.x",
    "@auth0/auth0-react": "^2.x"
  },
  "devDependencies": {
    "typescript": "^5.x",
    "vite": "^8.x",
    "@vitejs/plugin-react": "^4.x",
    "@types/react": "^18.x",
    "@types/react-dom": "^18.x"
  }
}
```

## 🧪 Testing Strategy

### Unit Tests (To Implement)
- FGA service methods
- RAG service methods
- Component rendering
- Event handlers

### Integration Tests (To Implement)
- Auth0 flow
- FGA checking
- RAG retrieval
- Document filtering

### E2E Tests (To Implement)
- User login flow
- Chat interaction
- Document access
- Permission verification

### Manual Testing Scenarios
1. ✅ Authentication flow
2. ✅ Profile display
3. ✅ RAG bot chat (mock)
4. ✅ Document access display
5. ⏳ FGA permission checks (backend required)
6. ⏳ LLM integration (backend required)

## 🚀 Deployment Configuration

### Environment Variables
```env
Node: 18+
NPM: 8+
```

### Build Process
```bash
npm run build
```

Output: Vite optimized bundle in `dist/` directory

### Production Server
```bash
npm run preview
```

Serves dist directory locally for testing

### Docker Build
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## 📊 Feature Checklist

### Implemented ✅
- [x] React SPA with Vite
- [x] Auth0 authentication
- [x] Navigation component
- [x] Profile page
- [x] RAG bot interface
- [x] Document access display
- [x] FGA service layer
- [x] RAG service layer
- [x] TypeScript types
- [x] Modern responsive UI
- [x] Dark mode support
- [x] Animations
- [x] Error handling
- [x] Loading states
- [x] Mobile optimization

### Ready for Backend Integration ⏳
- [ ] FGA API service
- [ ] RAG API service
- [ ] Vector database
- [ ] LLM integration
- [ ] End-to-end FGA checks
- [ ] Real document retrieval
- [ ] LLM answer generation

### Optional Enhancements 🎯
- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests
- [ ] Error tracking (Sentry)
- [ ] Analytics (Amplitude/Mixpanel)
- [ ] Real-time notifications
- [ ] Document upload
- [ ] Chat history persistence
- [ ] Export chat as PDF
- [ ] User preferences
- [ ] Document search
- [ ] Advanced filtering

## 🔗 Integration Checklist

### Step 1: Auth0 Setup ✅
- [x] Create OAuth 2.0 application
- [x] Configure redirect URIs
- [x] Obtain credentials
- [x] Integrate Auth0 provider

### Step 2: FGA Configuration ⏳
- [ ] Enable Auth0 FGA
- [ ] Create authorization model
- [ ] Define relationships
- [ ] Test FGA API

### Step 3: Backend Services ⏳
- [ ] Implement FGA service
- [ ] Implement RAG service
- [ ] Set up vector database
- [ ] Configure LLM API

### Step 4: Integration ⏳
- [ ] Connect frontend to FGA service
- [ ] Connect frontend to RAG service
- [ ] Test full flow
- [ ] Performance optimization

### Step 5: Deployment ⏳
- [ ] Configure production environment
- [ ] Set up CI/CD pipeline
- [ ] Deploy frontend
- [ ] Deploy backend services
- [ ] Monitor and log

## 📞 Support & Documentation

- **README.md**: Quick start guide
- **PROJECT_SUMMARY.md**: Overview and features
- **IMPLEMENTATION_GUIDE.md**: Detailed setup instructions
- **TECHNICAL_SPECS.md**: This file

## 🎯 Key Success Metrics

1. **Authentication**: < 1s login time
2. **Authorization**: < 100ms FGA check
3. **Retrieval**: < 500ms document retrieval
4. **Generation**: < 7s LLM response
5. **User Experience**: > 90 Lighthouse score
6. **Security**: HTTPS, OAuth 2.0, JWT
7. **Availability**: 99.9% uptime target

---

**Complete technical specification for Auth0 Privacy-Aware RAG Bot with Fine-Grained Authorization.**
