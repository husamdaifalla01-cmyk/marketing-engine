# Marketing Engine Skills

**Version**: 1.0.0
**Domain**: DryJets Marketing Automation Platform
**Last Updated**: 2025-11-07

---

## Context

The DryJets Marketing Engine is a comprehensive AI-powered marketing automation platform designed to streamline campaign management, content generation, and performance analytics across multiple channels.

### Tech Stack Summary
- **Backend**: NestJS 10 (TypeScript 5.3)
- **Frontend**: Next.js 14 (App Router, React 18)
- **ORM**: Prisma 5 (PostgreSQL)
- **Database**: PostgreSQL 15
- **Cache/Queue**: Redis 7 + BullMQ 5
- **AI**: Anthropic Claude 3.5 Sonnet (primary), OpenAI (fallback)

---

## Core Modules

### 1. Campaign Management Module
**Location**: `apps/api/src/marketing/services/campaign-management/`

**Key Services**:
- `CampaignService` - CRUD operations, lifecycle management
- `CampaignOrchestrationService` - Multi-channel coordination
- `CampaignSchedulerService` - Automated scheduling and execution
- `CampaignAnalyticsService` - Performance tracking

**Pattern**: Each campaign has:
```typescript
interface Campaign {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'scheduled' | 'active' | 'paused' | 'completed';
  channels: MarketingChannel[];  // email, social, blog, etc.
  startDate: Date;
  endDate: Date;
  budget?: number;
  performance: PerformanceMetrics;
}
```

---

### 2. Content Generation Module
**Location**: `apps/api/src/marketing/services/content-generation/`

**Key Services**:
- `BlogPostGenerationService` - AI-powered blog post creation
- `SocialMediaContentService` - Platform-specific content
- `ContentOptimizationService` - SEO and engagement optimization
- `ContentVariationService` - A/B test variant generation

**AI Integration Pattern**:
```typescript
// Claude is primary, OpenAI is fallback
async generateContent(prompt: string): Promise<string> {
  try {
    return await this.claudeService.generate(prompt);
  } catch (error) {
    this.logger.warn('Claude failed, falling back to OpenAI');
    return await this.openAIService.generate(prompt);
  }
}
```

---

### 3. Analytics & Insights Module
**Location**: `apps/api/src/marketing/services/analytics/`

**Key Services**:
- `PerformanceAnalyticsService` - Real-time metrics aggregation
- `TrendAnalysisService` - Market trends via Reddit/Twitter
- `CompetitorAnalysisService` - Competitive intelligence
- `AudienceInsightsService` - User behavior analysis

**Metrics Tracked**:
- Impressions, clicks, conversions
- Engagement rate, bounce rate
- ROI, cost-per-acquisition
- Sentiment analysis scores

---

### 4. Offer Lab (A/B Testing)
**Location**: `apps/api/src/marketing/services/offer-lab/`

**Key Services**:
- `OfferLabService` - Experiment management
- `VariantService` - A/B/n variant handling
- `TrafficSplitService` - User assignment to variants
- `ResultsAnalysisService` - Statistical significance testing

**Experiment Flow**:
```
1. Create Experiment → Define variants
2. Configure Traffic Split (50/50, 33/33/33, custom)
3. Launch → Assign users to variants
4. Track Conversions → Calculate metrics
5. Analyze Results → Determine winner
6. Scale Winner → Apply to all traffic
```

---

### 5. Integration Services
**Location**: `apps/api/src/marketing/services/integrations/`

**Supported Platforms**:
- Reddit (`RedditService`) - Trend monitoring, content posting
- Twitter/X (`TwitterService`) - Tweet scheduling, engagement
- Facebook (`FacebookService`) - Page posts, ads management
- LinkedIn (`LinkedInService`) - Professional content
- TikTok (`TikTokService`) - Video content distribution
- Google Analytics (`GoogleAnalyticsService`) - Traffic analysis

**Common Pattern**:
```typescript
interface SocialPlatformService {
  authenticate(): Promise<void>;
  post(content: ContentDto): Promise<PostResult>;
  schedule(content: ContentDto, date: Date): Promise<ScheduleResult>;
  getAnalytics(postId: string): Promise<AnalyticsData>;
}
```

---

### 6. AI Orchestration
**Location**: `apps/api/src/marketing/ai/`

**Key Services**:
- `ClaudeService` - Anthropic Claude integration
- `OpenAIService` - OpenAI fallback
- `AiOrchestrationService` - Provider routing and fallback
- `AntiHallucinationService` - Content validation and fact-checking
- `TokenOptimizationService` - Cost management

**Anti-Hallucination Validation**:
```typescript
async validateContent(content: string): Promise<ValidationResult> {
  // 1. Check for factual claims
  const claims = await this.extractClaims(content);

  // 2. Verify each claim
  const verifications = await Promise.all(
    claims.map(claim => this.verifyClaim(claim))
  );

  // 3. Flag unverified claims
  return {
    isValid: verifications.every(v => v.verified),
    flaggedClaims: verifications.filter(v => !v.verified),
    confidence: this.calculateConfidence(verifications),
  };
}
```

---

### 7. Queue Jobs (Background Processing)
**Location**: `apps/api/src/marketing/jobs/`

**16+ Background Jobs**:
- `content-generation.job` - Async content creation
- `campaign-execution.job` - Campaign orchestration
- `analytics-aggregation.job` - Metrics calculation
- `trend-monitoring.job` - Real-time trend analysis
- `social-media-posting.job` - Scheduled posts
- `email-sending.job` - Bulk email dispatch
- `data-sync.job` - External API synchronization

**Job Pattern** (BullMQ):
```typescript
@Processor('content-generation')
export class ContentGenerationProcessor {
  @Process('generate-blog-post')
  async handleBlogPost(job: Job<BlogPostJobData>) {
    const { campaignId, prompt } = job.data;

    // Update progress
    await job.progress(10);

    // Generate content
    const content = await this.generateContent(prompt);
    await job.progress(50);

    // Validate content
    const validation = await this.validateContent(content);
    await job.progress(80);

    // Save to database
    await this.saveBlogPost(campaignId, content);
    await job.progress(100);

    return { success: true, contentId: result.id };
  }
}
```

---

## Code Style

### Naming Conventions
- **Classes**: `PascalCase` (e.g., `CampaignService`, `BlogPostDto`)
- **Variables/Functions**: `camelCase` (e.g., `getCampaign`, `userId`)
- **Constants**: `UPPER_SNAKE_CASE` (e.g., `MAX_RETRIES`, `API_VERSION`)
- **Interfaces**: `PascalCase` with `I` prefix optional (e.g., `Campaign`, `ICampaignService`)
- **Enums**: `PascalCase` (e.g., `CampaignStatus`, `MarketingChannel`)

### Async/Await Strict
Always use async/await for asynchronous operations:

```typescript
// ✅ GOOD
async function createCampaign(dto: CreateCampaignDto): Promise<Campaign> {
  const campaign = await this.prisma.campaign.create({ data: dto });
  await this.notifyStakeholders(campaign);
  return campaign;
}

// ❌ BAD - Avoid .then() chains
function createCampaign(dto: CreateCampaignDto): Promise<Campaign> {
  return this.prisma.campaign.create({ data: dto })
    .then(campaign => this.notifyStakeholders(campaign))
    .then(() => campaign);
}
```

---

## Data Flow

### Campaign Execution Flow
```
User Creates Campaign (UI)
    ↓
Campaign Controller validates DTO
    ↓
Campaign Service persists to DB
    ↓
Queue Job scheduled (campaign-execution.job)
    ↓
Content Generation Service → Claude API
    ↓
Anti-Hallucination Service validates
    ↓
Social Media Service posts to channels
    ↓
Analytics Service tracks performance
    ↓
Feedback Loop → Optimization
```

### Offer Lab Flow
```
Create Experiment
    ↓
Define Variants (Control, Variant A, Variant B)
    ↓
Configure Traffic Split (50/50, 33/33/33, custom)
    ↓
Launch Experiment
    ↓
Traffic Split Service assigns users
    ↓
Track Conversions per variant
    ↓
Calculate Statistical Significance
    ↓
Declare Winner (p-value < 0.05)
    ↓
Scale Winner to 100% traffic
```

---

## Common Patterns

### Error Handling
```typescript
try {
  const result = await this.performOperation();
  return result;
} catch (error) {
  this.logger.error(`Operation failed: ${error.message}`, error.stack);

  if (error instanceof NotFoundException) {
    throw error;  // Re-throw domain exceptions
  }

  throw new InternalServerErrorException('Operation failed');
}
```

### Dependency Injection
```typescript
@Injectable()
export class CampaignService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: LoggerService,
    private readonly eventEmitter: EventEmitter2,
    @InjectQueue('campaign-execution') private readonly queue: Queue,
  ) {}
}
```

### Transaction Management
```typescript
async createCampaignWithAssets(dto: CreateCampaignDto) {
  return await this.prisma.$transaction(async (tx) => {
    const campaign = await tx.campaign.create({ data: dto });
    const assets = await tx.asset.createMany({
      data: dto.assets.map(asset => ({
        ...asset,
        campaignId: campaign.id,
      })),
    });
    return { campaign, assets };
  });
}
```

---

## Performance Considerations

### Caching Strategy
- **Redis caching** for frequently accessed data (campaigns, user preferences)
- **Cache invalidation** on updates via event emitters
- **TTL**: 5 minutes for dynamic data, 1 hour for static data

### Pagination
All list endpoints support pagination:
```typescript
interface PaginationDto {
  page?: number;     // Default: 1
  limit?: number;    // Default: 20, Max: 100
  sortBy?: string;   // Default: 'createdAt'
  sortOrder?: 'asc' | 'desc';  // Default: 'desc'
}
```

---

## Security

### Authentication
- JWT tokens with 1-hour expiration
- Refresh tokens with 7-day expiration
- Role-based access control (RBAC)

### Rate Limiting
- **Public endpoints**: 100 requests/15 minutes per IP
- **Authenticated endpoints**: 1000 requests/15 minutes per user
- **AI generation endpoints**: 50 requests/hour per user

---

**Generated with Claude Code** | Last updated: 2025-11-07
