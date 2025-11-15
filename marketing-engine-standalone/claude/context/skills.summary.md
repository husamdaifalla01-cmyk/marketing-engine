# Skills Index Summary

**Purpose**: Quick reference index of all skill modules
**Last Updated**: 2025-11-07
**Total Skills**: 7

---

## Skills Quick Reference Table

| Skill Module | Size | Primary Topics | Use When |
|--------------|------|----------------|----------|
| `marketing-engine.skills.md` | 4.5 KB | Core modules, services, data flow | General architecture questions |
| `nestjs-architecture.skills.md` | 5.0 KB | Controllers, services, DI, guards | Backend development |
| `prisma-patterns.skills.md` | 4.8 KB | CRUD, transactions, queries | Database operations |
| `frontend-patterns.skills.md` | 5.2 KB | Next.js, React, components, state | Frontend/UI development |
| `testing-standards.skills.md` | 5.1 KB | Jest, Vitest, Playwright, mocking | Writing tests |
| `ai-integration.skills.md` | 4.9 KB | Claude, OpenAI, prompts, validation | AI features |
| `deployment.skills.md` | 4.7 KB | Railway, Vercel, Docker, CI/CD | Deployment tasks |

---

## 1. Marketing Engine Skills

**File**: `/docs/skills/marketing-engine.skills.md`

**Core Knowledge**:
- 73+ backend services organized by domain
- 28 API controllers
- 16+ background jobs (BullMQ)
- Campaign, Content, Analytics, Offer Lab, Integrations
- AI orchestration (Claude + OpenAI fallback)
- Anti-hallucination validation system

**Key Patterns**:
- Campaign execution flow
- Offer Lab A/B testing flow
- AI provider fallback strategy
- Queue job patterns
- Event-driven architecture

**When to Load**: Understanding overall system, module relationships, core business logic

---

## 2. NestJS Architecture Skills

**File**: `/docs/skills/nestjs-architecture.skills.md`

**Core Knowledge**:
- Controller → Service → Repository pattern
- Dependency injection patterns
- Module organization
- DTOs with class-validator
- Global exception filters
- Interceptors, Guards, Pipes
- WebSocket gateways
- Event-driven communication

**Key Patterns**:
- Service structure with DI
- DTO validation patterns
- Error handling standards
- Testing NestJS services

**When to Load**: Building/modifying backend APIs, creating new services, understanding NestJS patterns

---

## 3. Prisma Patterns Skills

**File**: `/docs/skills/prisma-patterns.skills.md`

**Core Knowledge**:
- Schema definition patterns
- CRUD operations (create, read, update, delete)
- Advanced queries (filtering, sorting, pagination)
- Transactions (interactive & batch)
- Raw SQL queries (when needed)
- Repository pattern wrapper
- Performance optimization
- Error handling

**Key Patterns**:
- Transaction patterns for multi-step operations
- Query optimization techniques
- Relation handling (include/select)
- Migration strategies

**When to Load**: Database schema changes, complex queries, data migrations, optimization

---

## 4. Frontend Patterns Skills

**File**: `/docs/skills/frontend-patterns.skills.md`

**Core Knowledge**:
- Next.js 14 App Router architecture
- Server Components vs Client Components
- Server Actions for mutations
- React Query (TanStack Query)
- Component hierarchy (Atomic Design)
- State management with Zustand
- Forms with React Hook Form + Zod
- Tiptap rich text editor
- Styling with Tailwind CSS

**Key Patterns**:
- When to use Server vs Client Components
- Data fetching patterns
- Form validation patterns
- Component composition

**When to Load**: Building UI, creating pages, form handling, state management

---

## 5. Testing Standards Skills

**File**: `/docs/skills/testing-standards.skills.md`

**Core Knowledge**:
- Jest for backend unit/integration tests
- Vitest for frontend component tests
- Playwright for E2E tests
- Supertest for API testing
- MSW (Mock Service Worker) for API mocking
- Test coverage requirements (≥90%)
- Mocking strategies

**Key Patterns**:
- Unit test structure
- Integration test patterns
- Component testing with Testing Library
- E2E test scenarios
- Mock implementations

**When to Load**: Writing tests, debugging test failures, improving coverage

---

## 6. AI Integration Skills

**File**: `/docs/skills/ai-integration.skills.md`

**Core Knowledge**:
- Claude 3.5 Sonnet (primary provider)
- OpenAI GPT-4 (fallback)
- AI orchestration service
- Anti-hallucination validation
- Content generation patterns
- Token optimization
- Rate limiting
- Prompt engineering

**Key Patterns**:
- Provider failover logic
- Streaming responses
- Content validation workflow
- Cost management

**When to Load**: AI features, content generation, validation systems, prompt optimization

---

## 7. Deployment Skills

**File**: `/docs/skills/deployment.skills.md`

**Core Knowledge**:
- Railway deployment (backend)
- Vercel deployment (frontend)
- Docker configuration
- Database migrations in production
- Health checks
- CI/CD with GitHub Actions
- Monitoring with Sentry
- Rollback procedures

**Key Patterns**:
- Deployment checklist
- Migration strategies
- Health check implementations
- Rollback procedures

**When to Load**: Deployment tasks, CI/CD setup, production issues, infrastructure

---

## Skill Loading Strategy

### For New Tasks
1. Load `core.summary.md` (2 KB) for overall context
2. Identify relevant skill module(s) from table above
3. Load 1-2 most relevant skills (10 KB total max)
4. Load specific workflow if applicable

### For Ongoing Work
- Keep loaded: 1 primary skill relevant to current work
- Hot-swap: Load different skill when context switches
- Don't load all at once (wastes tokens)

### Token Budget Example
```
core.summary.md            2 KB
nestjs-architecture.skills 5 KB
feature-dev workflow       2 KB
-------------------------------
Total:                     9 KB ✓
```

---

## Common Skill Combinations

**Building Backend Feature**:
- `core.summary.md`
- `nestjs-architecture.skills.md`
- `prisma-patterns.skills.md`
- `testing-standards.skills.md`

**Building Frontend Feature**:
- `core.summary.md`
- `frontend-patterns.skills.md`
- `testing-standards.skills.md`

**AI/Content Feature**:
- `core.summary.md`
- `ai-integration.skills.md`
- `testing-standards.skills.md`

**Deployment/DevOps**:
- `core.summary.md`
- `deployment.skills.md`

---

## Skill Update Triggers

Update relevant skill when:
- New pattern discovered
- Architecture changes
- New dependency added
- Common issue solved
- Best practice evolved

**Keep skills ≤ 5 KB each for fast loading**

---

## Skill Cross-References

Many concepts span multiple skills:

**Testing** mentioned in:
- `testing-standards.skills.md` (primary)
- All other skills (module-specific tests)

**Error Handling** mentioned in:
- `nestjs-architecture.skills.md` (backend)
- `frontend-patterns.skills.md` (frontend)
- `ai-integration.skills.md` (AI errors)

**Performance** mentioned in:
- `prisma-patterns.skills.md` (query optimization)
- `frontend-patterns.skills.md` (rendering optimization)
- `deployment.skills.md` (scaling)

---

**Generated with Claude Code** | Last updated: 2025-11-07
