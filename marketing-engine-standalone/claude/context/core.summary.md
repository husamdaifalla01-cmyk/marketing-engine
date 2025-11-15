# Core Context Summary

**Purpose**: Compressed core governance knowledge for fast loading
**Source**: `/CLAUDE.md` + `/.claude-prompt`
**Last Updated**: 2025-11-07
**Token Count**: ~2 KB (optimized for fast loading)

---

## Architecture (Quick Reference)

```
apps/
├── api/              # NestJS Backend (73+ services, 28 controllers)
└── marketing-admin/  # Next.js Frontend (App Router)
packages/
├── database/         # Prisma schema
├── types/            # Shared types
└── config/           # Shared configs
docs/skills/          # 7 skill modules
claude/workflows/     # 5 workflow definitions
```

---

## Tech Stack

**Backend**: NestJS 10 + Prisma 5 + PostgreSQL + Redis + BullMQ
**Frontend**: Next.js 14 + React 18 + Radix UI + Tailwind + TanStack Query
**AI**: Anthropic Claude 3.5 (primary) + OpenAI (fallback)
**Testing**: Jest + Vitest + Playwright + Supertest
**Deployment**: Railway (backend) + Vercel (frontend)

---

## Core Principles

1. **Plan → Design → Build → Test → Deploy**
2. **DDD Layers**: Controller → Service → Repository → Database
3. **Strict Typing**: TypeScript strict mode, no `any`
4. **Testing**: ≥90% coverage goal
5. **Security**: Input validation, no secrets in code, OWASP Top 10

---

## Workflow (Closed-Loop)

```
SCAN → PLAN → EXECUTE → VALIDATE → DOCUMENT → COMMIT → DEPLOY
```

**Always**:
- Load `/CLAUDE.md` first for context
- Load relevant skill module from `/docs/skills/`
- Use appropriate workflow from `/claude/workflows/`
- Update TodoWrite for multi-step tasks
- Run tests after code changes
- Use semantic commit messages

---

## Module Organization

**73+ Backend Services**:
- Campaign Management (CRUD, orchestration, scheduling)
- Content Generation (blog, social media, SEO optimization)
- Analytics & Insights (performance, trends, competitor analysis)
- Offer Lab (A/B testing, variants, statistical analysis)
- Integrations (Reddit, Twitter, Facebook, LinkedIn, TikTok)
- AI Services (Claude, OpenAI, anti-hallucination validation)

**16+ Background Jobs** (BullMQ):
- content-generation, campaign-execution, analytics-aggregation, trend-monitoring, etc.

**Frontend**: 20+ component directories, App Router pages, Zustand state, React Query

---

## Skill Modules (Load as Needed)

| Module | Use When |
|--------|----------|
| `marketing-engine.skills.md` | General architecture, core modules |
| `nestjs-architecture.skills.md` | Backend development |
| `prisma-patterns.skills.md` | Database operations |
| `frontend-patterns.skills.md` | Frontend/UI development |
| `testing-standards.skills.md` | Writing tests |
| `ai-integration.skills.md` | AI/Claude/OpenAI work |
| `deployment.skills.md` | Deployment tasks |

---

## Workflows (Load as Needed)

| Workflow | Use When |
|----------|----------|
| `feature-dev.md` | Adding new features |
| `bug-fix.md` | Fixing defects |
| `release.md` | Creating releases |
| `refactor.md` | Improving code quality |
| `code-review.md` | Reviewing PRs |

---

## Code Standards (Quick)

**Naming**:
- PascalCase: Classes, Interfaces
- camelCase: Variables, Functions
- UPPER_SNAKE_CASE: Constants

**TypeScript**:
```typescript
// ✅ Good
async function create(dto: CreateDto): Promise<Entity> {
  // Implementation
}

// ❌ Bad
async function create(data: any): Promise<any> {
  // Implementation
}
```

**NestJS Pattern**:
```typescript
Controller → DTO Validation → Service → Repository → Prisma
```

**Next.js Pattern**:
```typescript
Server Component (default) → Server Actions (mutations) → React Query (fetching)
```

---

## Testing Requirements

- **Unit Tests**: All services
- **Integration Tests**: All API endpoints
- **Component Tests**: All React components
- **E2E Tests**: Critical user flows
- **Coverage**: ≥90%

```bash
npm run test         # Run tests
npm run test:cov     # Check coverage
npm run test:e2e     # E2E tests
```

---

## Commit Message Format

```
<type>(<scope>): <description>

[Optional body]

Closes #issue

🤖 Generated with Claude Code

Co-Authored-By: Claude <noreply@anthropic.com>
```

**Types**: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`

---

## Common Commands

```bash
# Development
npm run dev:all              # Start all apps
npm run build:all            # Build all apps

# Testing
npm run test                 # Run all tests
npm run type-check          # TypeScript check
npm run lint                # Lint code

# Database
npm run db:migrate          # Run migrations
npm run db:seed             # Seed database
```

---

## Key Patterns

**Error Handling**:
```typescript
try {
  const result = await operation();
  return result;
} catch (error) {
  this.logger.error('Operation failed', error.stack);
  throw new InternalServerErrorException('Operation failed');
}
```

**Dependency Injection**:
```typescript
@Injectable()
export class MyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: LoggerService,
  ) {}
}
```

**React Query**:
```typescript
const { data, isLoading } = useQuery({
  queryKey: ['key'],
  queryFn: fetchFn,
});
```

---

## Security Checklist

- [ ] Input validation (DTOs, Zod)
- [ ] No secrets in code
- [ ] SQL injection prevented (Prisma)
- [ ] XSS prevention (React auto-escape)
- [ ] CSRF protection
- [ ] Rate limiting
- [ ] Authentication/authorization

---

## Data Flow Example

```
Campaign Creation:
User Input (UI) → CampaignController
  → CreateCampaignDto Validation
  → CampaignService.create()
  → Prisma.campaign.create()
  → Event: campaign.created
  → Queue Job: campaign-execution
  → ContentGenerationService
  → ClaudeService (AI)
  → AntiHallucinationService (validation)
  → SocialMediaService (posting)
  → AnalyticsService (tracking)
```

---

## Environment Variables (Key Ones)

```bash
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
JWT_SECRET=...
```

---

## Quick Troubleshooting

**Tests Failing**: Check mock implementations
**Build Errors**: Run `npm run type-check`
**Prisma Issues**: Run `npx prisma generate`
**Import Errors**: Check path aliases in tsconfig.json

---

## Token Optimization Strategy

1. Load core.summary.md first (this file - 2 KB)
2. Load only needed skill module (5 KB each)
3. Load relevant workflow (2 KB)
4. Load specific module summaries if needed
5. Rotate context as tasks change

**Total typical session**: ~10 KB (vs. 50+ KB loading everything)

---

**Generated with Claude Code** | Last updated: 2025-11-07
