# API Modules Summary

**Purpose**: Quick reference for backend services and controllers
**Location**: `apps/api/src/marketing/`
**Last Updated**: 2025-11-07
**Total Services**: 73+ | **Total Controllers**: 28 | **Total Jobs**: 16+

---

## Architecture Overview

```
apps/api/src/marketing/
├── controllers/       # 28 API Controllers
├── services/          # 73+ Business Services
│   ├── campaign-management/
│   ├── content-generation/
│   ├── analytics/
│   ├── offer-lab/
│   ├── integrations/
│   └── workflows/
├── jobs/              # 16+ BullMQ Background Jobs
├── dto/               # Data Transfer Objects
├── entities/          # Database Models
├── interfaces/        # TypeScript Interfaces
├── gateways/          # WebSocket Gateways
└── ai/                # AI Services
```

---

## Service Categories

### 1. Campaign Management (10+ services)

**Purpose**: Core campaign CRUD, lifecycle, and orchestration

**Key Services**:
- **CampaignService** - CRUD operations for campaigns
- **CampaignOrchestrationService** - Multi-channel coordination
- **CampaignSchedulerService** - Automated scheduling & execution
- **CampaignAnalyticsService** - Performance tracking per campaign
- **CampaignValidationService** - Business rule validation

**Controllers**:
- `CampaignController` - `/api/campaigns`
  - POST `/` - Create campaign
  - GET `/` - List campaigns (paginated)
  - GET `/:id` - Get campaign details
  - PATCH `/:id` - Update campaign
  - DELETE `/:id` - Delete campaign
  - POST `/:id/launch` - Launch campaign
  - POST `/:id/pause` - Pause campaign

**Data Flow**:
```
User → Controller → DTO Validation → CampaignService
  → Prisma → Database
  → Event: campaign.created
  → Queue: campaign-execution.job
```

---

### 2. Content Generation (15+ services)

**Purpose**: AI-powered content creation across multiple formats

**Key Services**:
- **BlogPostGenerationService** - Long-form blog content
- **SocialMediaContentService** - Platform-specific posts
- **ContentOptimizationService** - SEO & engagement optimization
- **ContentVariationService** - A/B test variants
- **HeadlineGenerationService** - Compelling titles
- **CTAGenerationService** - Call-to-action copy

**Controllers**:
- `ContentController` - `/api/content`
  - POST `/blog` - Generate blog post
  - POST `/social` - Generate social media posts
  - POST `/optimize` - Optimize existing content
  - POST `/variations` - Create content variants

**AI Integration**:
```
Request → ContentService → AIOrchestrationService
  → ClaudeService (primary)
  → [Fallback] OpenAIService
  → AntiHallucinationService (validation)
  → Response
```

---

### 3. Analytics & Insights (12+ services)

**Purpose**: Performance tracking, trends, and competitive intelligence

**Key Services**:
- **PerformanceAnalyticsService** - Real-time metrics aggregation
- **TrendAnalysisService** - Market trends via Reddit/Twitter
- **CompetitorAnalysisService** - Competitive intelligence
- **AudienceInsightsService** - User behavior analysis
- **ROICalculationService** - Return on investment metrics
- **ReportGenerationService** - Automated reports

**Controllers**:
- `AnalyticsController` - `/api/analytics`
  - GET `/campaigns/:id` - Campaign performance
  - GET `/trends` - Market trends
  - GET `/audience` - Audience insights
  - GET `/roi` - ROI calculations
  - POST `/reports` - Generate custom reports

**WebSocket Gateway**:
- `AnalyticsGateway` - Real-time analytics updates
  - Event: `subscribe-campaign`
  - Event: `campaign-update` (emitted)

---

### 4. Offer Lab (A/B Testing) (8+ services)

**Purpose**: Experiment management and statistical analysis

**Key Services**:
- **OfferLabService** - Experiment CRUD & management
- **VariantService** - A/B/n variant handling
- **TrafficSplitService** - User assignment to variants
- **ResultsAnalysisService** - Statistical significance testing
- **ExperimentTrackingService** - Conversion tracking
- **WinnerSelectionService** - Automated winner declaration

**Controllers**:
- `OfferLabController` - `/api/offer-lab`
  - POST `/experiments` - Create experiment
  - GET `/experiments` - List experiments
  - GET `/experiments/:id` - Get experiment details
  - POST `/experiments/:id/variants` - Add variant
  - POST `/experiments/:id/launch` - Launch experiment
  - GET `/experiments/:id/results` - Get results
  - POST `/experiments/:id/declare-winner` - Declare winner

**Experiment Flow**:
```
Create Experiment → Define Variants → Configure Split
  → Launch → Assign Users → Track Conversions
  → Calculate Significance → Declare Winner → Scale
```

---

### 5. Integration Services (10+ services)

**Purpose**: External platform integrations

**Key Services**:
- **RedditService** - Reddit API (trend monitoring, posting)
- **TwitterService** - X/Twitter API (tweets, engagement)
- **FacebookService** - Meta platforms (posts, ads)
- **LinkedInService** - LinkedIn API (professional content)
- **TikTokService** - TikTok integration
- **GoogleAnalyticsService** - Traffic analysis
- **EmailService** - SendGrid integration
- **SMSService** - Twilio integration

**Controllers**:
- `IntegrationsController` - `/api/integrations`
  - POST `/reddit/post` - Post to Reddit
  - POST `/twitter/tweet` - Post to Twitter
  - POST `/facebook/post` - Post to Facebook
  - GET `/social/analytics` - Cross-platform analytics

**Integration Pattern**:
```typescript
interface SocialPlatformService {
  authenticate(): Promise<void>;
  post(content: ContentDto): Promise<PostResult>;
  schedule(content: ContentDto, date: Date): Promise<void>;
  getAnalytics(postId: string): Promise<AnalyticsData>;
}
```

---

### 6. AI Services (6+ services)

**Purpose**: AI provider management and optimization

**Key Services**:
- **ClaudeService** - Anthropic Claude 3.5 (primary)
- **OpenAIService** - OpenAI GPT-4 (fallback)
- **AIOrchestrationService** - Provider routing & fallback
- **AntiHallucinationService** - Content validation
- **TokenOptimizationService** - Cost management
- **PromptManagementService** - Prompt templates

**No Direct Controller** - Used by other services

**Provider Fallback**:
```
Request → AIOrchestrationService
  ↓
Try: ClaudeService
  ↓ (on failure)
Fallback: OpenAIService
  ↓
Response
```

---

### 7. Workflow Services (8+ services)

**Purpose**: Automation and orchestration

**Key Services**:
- **WorkflowEngineService** - Workflow execution
- **WorkflowBuilderService** - Visual workflow creation
- **TriggerService** - Event-based triggers
- **ActionService** - Workflow actions
- **ConditionService** - Conditional logic
- **ScheduleService** - Time-based scheduling

**Controllers**:
- `WorkflowController` - `/api/workflows`
  - POST `/` - Create workflow
  - GET `/` - List workflows
  - GET `/:id` - Get workflow
  - POST `/:id/execute` - Execute workflow
  - GET `/:id/runs` - Get execution history

---

## Background Jobs (BullMQ)

**Location**: `apps/api/src/marketing/jobs/`

**Key Jobs**:
1. **content-generation.job** - Async content creation
2. **campaign-execution.job** - Campaign orchestration
3. **analytics-aggregation.job** - Metrics calculation
4. **trend-monitoring.job** - Real-time trend analysis
5. **social-media-posting.job** - Scheduled social posts
6. **email-sending.job** - Bulk email dispatch
7. **data-sync.job** - External API synchronization
8. **report-generation.job** - Automated reports
9. **cleanup.job** - Database cleanup tasks
10. **health-check.job** - Service health monitoring

**Job Pattern**:
```typescript
@Processor('queue-name')
export class JobProcessor {
  @Process('job-name')
  async handle(job: Job<JobData>) {
    await job.progress(0);
    // Work
    await job.progress(50);
    // More work
    await job.progress(100);
    return result;
  }
}
```

---

## Global Services

**Shared across all modules**:

- **PrismaService** - Database client
- **LoggerService** - Structured logging (Winston)
- **ConfigService** - Environment configuration
- **CacheService** - Redis caching
- **EventEmitter2** - Event bus
- **HttpService** - External API calls (Axios)

---

## API Conventions

### Base URL
- Development: `http://localhost:3000/api`
- Production: `https://api.yourdomain.com/api`

### Authentication
- Header: `Authorization: Bearer <jwt-token>`
- Public endpoints: `/auth/*`, `/health`

### Response Format
```typescript
{
  success: boolean;
  data: T;
  message?: string;
  errors?: ValidationError[];
}
```

### Error Format
```typescript
{
  statusCode: number;
  message: string;
  timestamp: string;
  path: string;
}
```

### Pagination
```typescript
{
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
```

---

## Service Dependencies

**Most Common Dependencies**:
```typescript
@Injectable()
export class SomeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: LoggerService,
    private readonly eventEmitter: EventEmitter2,
    @InjectQueue('queue-name') private readonly queue: Queue,
  ) {}
}
```

---

## Service Location Map

**Quick reference for finding services**:

| Domain | Directory | Service Count |
|--------|-----------|---------------|
| Campaign Management | `services/campaign-management/` | 10+ |
| Content Generation | `services/content-generation/` | 15+ |
| Analytics | `services/analytics/` | 12+ |
| Offer Lab | `services/offer-lab/` | 8+ |
| Integrations | `services/integrations/` | 10+ |
| AI | `ai/` | 6+ |
| Workflows | `services/workflows/` | 8+ |
| Utilities | `services/utils/` | 4+ |

---

## Common Patterns

### Service Pattern
```typescript
@Injectable()
export class CampaignService {
  async create(dto: CreateCampaignDto, userId: string): Promise<Campaign> {
    // Validation
    // Business logic
    // Database operation
    // Event emission
    // Queue job (if async)
    return result;
  }
}
```

### Controller Pattern
```typescript
@Controller('campaigns')
@UseGuards(JwtAuthGuard)
export class CampaignController {
  constructor(private readonly service: CampaignService) {}

  @Post()
  async create(@Body() dto: CreateCampaignDto, @CurrentUser() user: User) {
    return this.service.create(dto, user.id);
  }
}
```

---

## Performance Considerations

**Caching Strategy**:
- Campaign list: 5 min TTL
- Analytics: 1 min TTL
- User preferences: 1 hour TTL

**Database Optimization**:
- Indexes on frequently queried fields
- Pagination for large datasets
- Eager loading with `include` to avoid N+1

**Queue Strategy**:
- Fast operations (< 5s): Execute synchronously
- Slow operations (> 5s): Queue job
- Batch operations: Queue job

---

**Generated with Claude Code** | Last updated: 2025-11-07
