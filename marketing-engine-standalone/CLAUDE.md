# DryJets Marketing Engine — Claude Code Operating System

**Version**: 1.0.0
**Last Updated**: 2025-11-07
**Status**: Production Ready

---

## 🏗️ Architecture Map

### Monorepo Structure
```
marketing-engine-standalone/
├── apps/
│   ├── api/                      # NestJS 10 Backend API
│   │   ├── src/
│   │   │   ├── marketing/        # Core Marketing Module
│   │   │   │   ├── controllers/  # 28 API Controllers
│   │   │   │   ├── services/     # 73+ Business Services
│   │   │   │   ├── jobs/         # 16+ BullMQ Background Jobs
│   │   │   │   ├── gateways/     # WebSocket Real-time Gateways
│   │   │   │   ├── dto/          # Data Transfer Objects
│   │   │   │   └── entities/     # Database Models
│   │   │   └── common/           # Shared Utilities
│   │   └── prisma/               # Database Schema (if local)
│   └── marketing-admin/          # Next.js 14 Frontend (App Router)
│       ├── src/
│       │   ├── app/              # App Router Pages
│       │   │   ├── workflows/    # Workflow Management
│       │   │   ├── campaigns/    # Campaign Dashboard
│       │   │   ├── analytics/    # Performance Analytics
│       │   │   ├── content/      # Content Generation
│       │   │   └── settings/     # User Settings
│       │   ├── components/       # 20+ Component Directories
│       │   │   ├── dashboard/
│       │   │   ├── editor/       # Tiptap Rich Text Editor
│       │   │   └── marketing/
│       │   ├── lib/              # Utilities & API Clients
│       │   └── types/            # TypeScript Definitions
│       └── stories/              # Storybook Stories
├── packages/
│   ├── database/                 # Prisma Client & Schema
│   │   ├── prisma/
│   │   │   └── schema.prisma     # PostgreSQL Schema
│   │   └── seed/                 # Seed Data Scripts
│   ├── types/                    # Shared TypeScript Types
│   │   ├── marketing.types.ts
│   │   ├── user.types.ts
│   │   └── index.ts
│   └── config/                   # Shared Configurations
│       ├── eslint-preset.js
│       ├── tsconfig.base.json
│       ├── prettier.config.js
│       └── jest.preset.js
├── docs/                         # Comprehensive Documentation
│   ├── skills/                   # Claude Code Skill Modules
│   ├── 00-overview/              # Master Plan & Analysis
│   ├── 01-architecture/          # UML Diagrams & System Design
│   ├── 02-api-documentation/     # API Endpoints & Schemas
│   ├── 03-frontend-analysis/     # UI/UX Analysis
│   ├── 04-blog-features/         # Content Generation Docs
│   ├── 05-offer-lab/             # A/B Testing Feature
│   ├── 06-validation-audits/     # Anti-Hallucination System
│   └── 07-implementation-phases/ # Phase-by-Phase Guide
├── claude/                       # Claude Code Workflows & Context
│   ├── workflows/                # Automated Task Workflows
│   └── context/                  # Cached Context Summaries
├── scripts/                      # Utility Scripts
├── infrastructure/               # Docker & Deployment Configs
│   └── docker/                   # Dockerfiles
└── .github/
    └── workflows/                # CI/CD Pipelines
```

---

## 🎯 Development Principles

### 1. Plan → Design → Build → Test → Deploy

**Every feature follows this closed-loop workflow:**
1. **SCAN** - Understand requirements and existing codebase
2. **PLAN** - Design architecture, API contracts, data models
3. **EXECUTE** - Implement with strict typing and validation
4. **VALIDATE** - Run tests (target: ≥90% coverage)
5. **DOCUMENT** - Update skills and API docs
6. **COMMIT** - Semantic versioning and clear messages
7. **DEPLOY** - CI/CD to staging → production

### 2. Domain-Driven Design (DDD) Layers

**Backend Architecture (NestJS):**
```
Request → Controller → Service → Repository → Database
                ↓
            Validation (DTO + class-validator)
                ↓
            Business Logic (Service Layer)
                ↓
            Data Access (Prisma Repository)
```

**Key Patterns:**
- **Controllers**: HTTP routing, request/response handling, validation
- **Services**: Business logic, orchestration, transaction management
- **Repositories**: Database operations, query optimization
- **DTOs**: Input validation, type safety, API contracts
- **Jobs**: Async processing via BullMQ (16+ background jobs)

**Frontend Architecture (Next.js 14):**
```
Page (Server Component)
    ↓
Server Actions (Mutations)
    ↓
React Query (Data Fetching)
    ↓
Component Hierarchy: Atoms → Molecules → Organisms → Pages
```

### 3. Strict Typing & Validation Everywhere

- **TypeScript 5** in strict mode across all packages
- **Zod** for runtime validation (frontend)
- **class-validator** + **class-transformer** (backend DTOs)
- **Prisma** for type-safe database access
- Shared types via `@dryjets/types` package

### 4. Testing Strategy (≥90% Coverage Goal)

**Backend:**
- **Unit Tests**: Jest for services, utilities
- **Integration Tests**: Supertest for API endpoints
- **E2E Tests**: Full workflow testing with test database

**Frontend:**
- **Component Tests**: Vitest + Testing Library
- **E2E Tests**: Playwright for critical user journeys
- **Visual Testing**: Storybook for component documentation

**Mocking Strategy:**
- Mock AI services (Anthropic, OpenAI) in tests
- Use test database for integration tests
- Mock external APIs (Reddit, Twitter, etc.)

### 5. CI/CD Pipeline

```
Git Push → GitHub Actions
    ↓
Build & Type Check
    ↓
Lint (ESLint + Prettier)
    ↓
Test Suite (Jest + Vitest)
    ↓
Deploy to Staging (Railway)
    ↓
Health Check
    ↓
[On Tag] Deploy to Production
```

**Branch Strategy:**
- `main` - Production-ready code
- `feature/*` - New features
- `fix/*` - Bug fixes
- `refactor/*` - Code improvements
- Version tags: `vX.Y.Z`

---

## 🔒 Security & Quality

### Security Best Practices

1. **No Secrets in Code**
   - All API keys via environment variables
   - `.env.example` template for documentation
   - Railway/Vercel secret management

2. **Input Validation**
   - All DTOs validated via `class-validator`
   - SQL injection prevention via Prisma
   - XSS prevention via React (auto-escaping)
   - CORS configured properly

3. **Authentication & Authorization**
   - JWT tokens with Passport.js
   - Role-based access control (RBAC)
   - Rate limiting on API endpoints

4. **OWASP Top 10 Protection**
   - Dependency scanning via `npm audit`
   - CodeQL security scanning in CI
   - Helmet.js for security headers
   - CSRF protection

### Code Quality Standards

1. **ESLint + Prettier Enforced on Commit**
   - Shared config via `@dryjets/config`
   - Pre-commit hooks via Husky
   - Auto-fix on save in IDE

2. **Automated Tests on PR**
   - No merge without passing tests
   - Coverage reports in PR comments
   - Blocked if coverage drops

3. **Type Safety**
   - No `any` types without justification
   - Strict null checks enabled
   - Path aliases for clean imports

---

## 🧠 Core Modules & Services

### Backend Services (73+ Services)

**Campaign Management:**
- `CampaignService` - CRUD operations
- `CampaignOrchestrationService` - Multi-channel coordination
- `CampaignSchedulerService` - Automated scheduling

**Content Generation:**
- `BlogPostGenerationService` - AI-powered blog posts
- `SocialMediaContentService` - Platform-specific content
- `ContentOptimizationService` - SEO and engagement optimization

**Analytics & Insights:**
- `PerformanceAnalyticsService` - Real-time metrics
- `TrendAnalysisService` - Market trends via Reddit/Twitter
- `CompetitorAnalysisService` - Competitive intelligence

**Offer Lab (A/B Testing):**
- `OfferLabService` - Experiment management
- `VariantService` - A/B/n variant handling
- `ResultsAnalysisService` - Statistical significance testing

**Integration Services:**
- `RedditService` - Reddit API integration
- `TwitterService` - X/Twitter API
- `FacebookService` - Meta platforms
- `LinkedInService` - LinkedIn API
- `TikTokService` - TikTok integration

**AI Integration:**
- `ClaudeService` - Anthropic Claude 3.5 Sonnet (primary)
- `OpenAIService` - Fallback provider
- `AiOrchestrationService` - Provider routing
- `AntiHallucinationService` - Validation & fact-checking

**Queue Jobs (16+ Background Jobs):**
- `content-generation.job`
- `campaign-execution.job`
- `analytics-aggregation.job`
- `trend-monitoring.job`
- `social-media-posting.job`
- `email-sending.job`
- And more...

---

## 📦 Technology Stack

### Backend (apps/api)
- **Framework**: NestJS 10.3.0
- **Runtime**: Node.js (TypeScript 5.3)
- **Database**: PostgreSQL + Prisma 5.22.0
- **Queue**: Redis + BullMQ 5.61.2
- **AI**: Anthropic Claude SDK 0.28.0
- **WebSocket**: Socket.io 4.7.0
- **Testing**: Jest + Supertest
- **Documentation**: Swagger/OpenAPI

### Frontend (apps/marketing-admin)
- **Framework**: Next.js 14.2.0 (App Router)
- **UI**: React 18.3.1
- **Components**: Radix UI + Tailwind CSS 3.4.1
- **State**: Zustand 4.5.7
- **Data**: TanStack Query 5.28.0
- **Editor**: Tiptap 3.10.0
- **Charts**: Recharts 2.12.0
- **Testing**: Vitest 4.0.5 + Playwright 1.56.1

### Shared Packages
- **@dryjets/database**: Prisma schema + client
- **@dryjets/types**: Shared TypeScript types
- **@dryjets/config**: ESLint, Prettier, TypeScript configs

### Infrastructure
- **Deployment**: Railway (backend), Vercel (frontend)
- **Database**: Railway PostgreSQL
- **Cache/Queue**: Railway Redis
- **Monitoring**: Sentry, LogRocket
- **Analytics**: Google Analytics, Mixpanel

---

## 🔄 Data Flow

### Campaign Execution Flow
```
1. User creates Campaign (via UI)
    ↓
2. CampaignService validates & saves to DB
    ↓
3. Queue Job scheduled (campaign-execution.job)
    ↓
4. Generate Content (BlogPostGenerationService + ClaudeService)
    ↓
5. Validate Content (AntiHallucinationService)
    ↓
6. Post to Channels (SocialMediaService)
    ↓
7. Track Analytics (PerformanceAnalyticsService)
    ↓
8. Feedback Loop → Optimization
```

### Offer Lab A/B Testing Flow
```
1. Create Experiment (OfferLabService)
    ↓
2. Define Variants (VariantService)
    ↓
3. Split Traffic (50/50, 33/33/33, custom)
    ↓
4. Track Conversions (AnalyticsService)
    ↓
5. Calculate Statistical Significance
    ↓
6. Declare Winner → Scale
```

---

## 📚 Updating Skills

### When to Update Skill Modules

Update `/docs/skills/*.md` when:
1. **New patterns emerge** - Novel solutions to common problems
2. **Architecture changes** - New modules, services, or workflows
3. **Best practices evolve** - Better ways discovered
4. **API changes** - External integrations updated

### Skill Module Guidelines

- **Keep files ≤ 5 KB** - Optimize for fast loading
- **Focus on patterns** - Not exhaustive documentation
- **Include examples** - Show, don't just tell
- **Link to docs** - Reference comprehensive docs in `/docs/`

### Current Skill Modules

1. **marketing-engine.skills.md** - Core domain expertise
2. **nestjs-architecture.skills.md** - Backend patterns
3. **prisma-patterns.skills.md** - Database access
4. **frontend-patterns.skills.md** - UI/UX patterns
5. **testing-standards.skills.md** - Quality assurance
6. **ai-integration.skills.md** - AI service patterns
7. **deployment.skills.md** - Infrastructure & deployment

---

## 🚀 Quick Start Commands

### Development
```bash
# Install dependencies
npm install

# Start local services (PostgreSQL + Redis)
docker-compose up -d

# Run database migrations
npm run db:migrate

# Start all apps in dev mode
npm run dev:all

# Start individual apps
cd apps/api && npm run dev
cd apps/marketing-admin && npm run dev
```

### Testing
```bash
# Run all tests
npm run test

# Run backend tests
cd apps/api && npm run test

# Run frontend tests
cd apps/marketing-admin && npm run test

# E2E tests
cd apps/marketing-admin && npm run test:e2e
```

### Building
```bash
# Build all apps
npm run build:all

# Type check
npm run type-check

# Lint
npm run lint
```

### Database
```bash
# Generate Prisma client
cd packages/database && npm run generate

# Create migration
cd packages/database && npx prisma migrate dev --name <migration-name>

# Run seed
cd packages/database && npm run seed
```

---

## 📖 Additional Resources

- **API Documentation**: `/docs/02-api-documentation/`
- **Architecture Diagrams**: `/docs/01-architecture/`
- **Implementation Phases**: `/docs/07-implementation-phases/`
- **Offer Lab Specs**: `/docs/05-offer-lab/`
- **Anti-Hallucination System**: `/docs/06-validation-audits/`

---

## 🤝 Contributing

1. Read this document thoroughly
2. Review relevant skill modules in `/docs/skills/`
3. Follow the workflow in `/claude/workflows/feature-dev.md`
4. Ensure tests pass and coverage ≥ 90%
5. Update skills if new patterns emerge
6. Create semantic commit messages
7. Submit PR with detailed description

---

## 📝 Version History

**v1.0.0** (2025-11-07)
- Initial Claude Code bootstrap
- Restructured to standard monorepo pattern
- Added comprehensive skill modules
- Configured automated workflows
- Established governance framework

---

**Generated with Claude Code** | [Anthropic Claude 3.5 Sonnet](https://claude.ai/claude-code)
