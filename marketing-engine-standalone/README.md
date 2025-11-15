# Marketing Engine - Standalone Repository

> **AI-Powered Marketing Automation Platform** - Generate content, manage campaigns, optimize SEO, and automate marketing workflows using Claude AI.

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-red)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14.x-black)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.x-2D3748)](https://www.prisma.io/)

---

## 🚀 What is Marketing Engine?

Marketing Engine is a comprehensive AI-powered marketing automation platform that helps businesses:

- 📝 **Generate AI Content** - Blog posts, social media, ads, email campaigns
- 🎯 **Manage Campaigns** - Multi-channel campaign orchestration and tracking
- 📊 **Optimize SEO** - Keyword research, SERP tracking, content optimization
- 🔍 **Analyze Trends** - Real-time trend detection and predictive analysis
- 🤖 **Automate Workflows** - AI-driven marketing automation with 3 specialized agents
- 📈 **Track Performance** - Comprehensive analytics and reporting
- 🧪 **A/B Testing** - Offer Lab for conversion optimization
- 🌐 **Multi-Platform Publishing** - One-click posting to Twitter, Facebook, LinkedIn, TikTok

---

## 🤖 Claude Code Infrastructure

This project includes a complete **Claude Code agentic system** for AI-assisted development:

### Governance Framework
- **[CLAUDE.md](CLAUDE.md)** - 14 KB system knowledge base with architecture map
- **[.claude-prompt](.claude-prompt)** - 9 KB agent initialization & operating instructions
- **[turbo.json](turbo.json)** - Monorepo build optimization

### Skill Modules (7 files, 32 KB)
- **marketing-engine.skills.md** - 73+ services documentation
- **nestjs-architecture.skills.md** - Controller/Service/Repository patterns
- **prisma-patterns.skills.md** - Database query optimization
- **frontend-patterns.skills.md** - Next.js 14 App Router patterns
- **testing-standards.skills.md** - Jest/Vitest/Playwright standards
- **ai-integration.skills.md** - Claude/OpenAI integration patterns
- **deployment.skills.md** - Railway/Vercel deployment guides

### Automated Workflows (5 files)
- **feature-dev.md** - 7-step feature development workflow
- **bug-fix.md** - 8-step bug fixing with severity classification
- **release.md** - 10-step release with semantic versioning
- **refactor.md** - 8-step safe refactoring process
- **code-review.md** - 7-step PR review with automated checks

### Context Templates (7 files)
Fast-loading context summaries optimized for Claude Code sessions

---

## ✨ Key Features

### AI-Powered Content Generation
- **3 Specialized AI Agents**:
  - 🎨 **Mira** (SEO Strategist) - Blog generation & SEO optimization
  - 🖋️ **Leo** (Creative Director) - Content repurposing & creative writing
  - 📊 **Rin** (Analytics Advisor) - Performance analysis & insights
- Generate blog posts in seconds with SEO optimization
- Repurpose content across multiple formats
- AI-powered headline and meta description generation

### Campaign Management
- **Autonomous Campaign Workflows** - Set it and forget it
- **Multi-Channel Support** - Social, email, content, ads
- **Budget Tracking & Optimization**
- **Real-time Performance Monitoring**
- **Campaign Memory** - Learn from past campaigns

### SEO & Content Optimization
- **Keyword Universe Builder** - Comprehensive keyword research
- **SERP Intelligence** - Track rankings and competitors
- **Programmatic Page Generation** - Scalable SEO content
- **Link Building Automation** - HARO, broken links, partnerships
- **E-E-A-T Signal Tracking** - Expertise, Authoritativeness, Trustworthiness

### Trend Intelligence
- **Real-Time Trend Detection** - Google Trends, social listening
- **Weak Signal Detection** - Catch trends before they peak
- **Trend Forecasting** - ML-powered predictions
- **Community Monitoring** - Reddit, Twitter, forums

### Offer Lab (A/B Testing)
- **Funnel Builder** - Create and test conversion funnels
- **Lead Magnet Generator** - AI-powered lead magnets
- **Traffic Orchestration** - Multi-source traffic management
- **Smart A/B Testing** - ML-optimized experiments
- **Conversion Tracking** - Comprehensive analytics

### Publishing & Distribution
- **Multi-Platform Publishing** - Twitter, Facebook, LinkedIn, TikTok, YouTube
- **Publishing Presets** - Save time with templates
- **Scheduling** - Queue and schedule posts
- **API Integrations** - Native platform integrations

---

## 🏗️ Architecture

### Tech Stack

**Backend:**
- **Framework**: NestJS (Node.js + TypeScript)
- **Database**: PostgreSQL + Prisma ORM
- **Queue**: Redis + BullMQ
- **AI**: Anthropic Claude 3.5 Sonnet
- **WebSockets**: Socket.io
- **Testing**: Jest + Supertest

**Frontend:**
- **Framework**: Next.js 14 (App Router)
- **UI**: Radix UI + Tailwind CSS
- **State**: Zustand + React Query
- **Editor**: Tiptap (rich text)
- **Testing**: Vitest + Playwright

**Infrastructure:**
- **Deployment**: Railway (backend), Vercel (frontend)
- **Containers**: Docker + Docker Compose
- **CI/CD**: GitHub Actions
- **Monitoring**: Sentry (errors), LogRocket (sessions)

### System Components

```
marketing-engine-standalone/
├── apps/
│   ├── api/               # NestJS API server
│   │   ├── src/
│   │   │   ├── marketing/     # Marketing module (330 files)
│   │   │   ├── modules/       # Core modules (auth, users, etc.)
│   │   │   └── common/        # Shared infrastructure
│   │   └── package.json
│   │
│   └── marketing-admin/   # Next.js dashboard
│       ├── src/
│       │   ├── app/           # Next.js 14 App Router
│       │   └── components/    # React components
│       └── package.json
│
├── packages/              # Shared packages
│   ├── database/          # Prisma schema & client
│   ├── types/             # Shared TypeScript types
│   └── config/            # ESLint, Prettier, TS configs
│
├── docs/                  # Documentation
│   ├── skills/            # Claude Code skill modules (7 files)
│   └── marketing-engine-complete/
│
├── claude/                # Claude Code infrastructure
│   ├── workflows/         # Automated workflows (5 files)
│   └── context/           # Context templates (7 files)
│
├── scripts/               # Development scripts
│   ├── validate-env.js
│   ├── setup-local.sh
│   └── check-health.js
│
├── .claude-prompt         # Claude Code agent instructions
├── CLAUDE.md              # System knowledge base
├── turbo.json             # Monorepo build config
└── docker-compose.yml     # Local development stack
```

---

## 🎯 Quick Start

### Prerequisites
- Node.js 18+ or 20+
- Docker & Docker Compose
- Anthropic API Key ([get one here](https://console.anthropic.com/))

### 1. Clone & Install

```bash
# Clone repository
git clone <your-repo-url> marketing-engine
cd marketing-engine

# Install dependencies
npm install
```

### 2. Start Database

```bash
# Start PostgreSQL and Redis
docker-compose up -d

# Verify services are running
docker ps
```

### 3. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env and add your API keys
nano .env
```

**Minimum required:**
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/marketing_engine"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-secret-key"
ANTHROPIC_API_KEY="sk-ant-..."
```

### 4. Set Up Database

```bash
# Generate Prisma client
cd packages/database
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Seed sample data (optional)
npm run seed

cd ../..
```

### 5. Start Backend

```bash
cd apps/api
npm run build
npm run start:dev
# Backend running at http://localhost:3000
```

### 6. Start Frontend

```bash
# In new terminal
cd apps/marketing-admin

# Configure frontend
cp .env.production.example .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1" >> .env.local

# Start dev server
npm run dev
# Frontend running at http://localhost:3004
```

### 7. Access Dashboard

Open browser to: **http://localhost:3004**

Default credentials (if seeded):
- Email: `admin@example.com`
- Password: `password123`

---

## 📚 Documentation

### Essential Guides
- **[SETUP.md](SETUP.md)** - Complete setup instructions
- **[API-KEYS-REQUIRED.md](API-KEYS-REQUIRED.md)** - All API keys and services
- **[docs/marketing-engine-complete/](docs/marketing-engine-complete/)** - Full documentation

### Documentation Structure

```
docs/
├── skills/                       # Claude Code skill modules
│   ├── marketing-engine.skills.md     # 73+ services overview
│   ├── nestjs-architecture.skills.md  # Backend patterns
│   ├── prisma-patterns.skills.md      # Database patterns
│   ├── frontend-patterns.skills.md    # React/Next.js patterns
│   ├── testing-standards.skills.md    # Testing best practices
│   ├── ai-integration.skills.md       # AI orchestration
│   └── deployment.skills.md           # Deployment guides
│
└── marketing-engine-complete/
    ├── 00-overview/              # Strategy & planning
    ├── 01-architecture/          # System design & UML
    ├── 02-api-documentation/     # API reference
    ├── 03-frontend-analysis/     # Dashboard guide
    ├── 04-blog-features/         # Blog generation system
    ├── 05-offer-lab/             # A/B testing & funnels
    ├── 06-validation-audits/     # Quality assurance
    └── 07-implementation-phases/ # Development roadmap
```

### Quick Links
- [Master Plan](docs/marketing-engine-complete/00-overview/MASTER_PLAN_MARKETING_ENGINE.md) - 15-phase roadmap
- [System Architecture](docs/marketing-engine-complete/01-architecture/MARKETING-SYSTEM-ARCHITECTURE.md) - Technical design
- [API Documentation](docs/marketing-engine-complete/02-api-documentation/MARKETING_ENGINE_API_DOCUMENTATION.md) - All endpoints
- [Blog Generation Guide](docs/marketing-engine-complete/04-blog-features/BLOG_GENERATION_EXPERT_ANALYSIS.md) - AI content system

---

## 🎨 Features Overview

### Dashboard
- **Real-time Stats** - Views, engagement, conversions
- **Quick Actions** - Generate content, create campaigns
- **Recent Activity** - Latest campaigns and posts
- **AI Suggestions** - Personalized recommendations

### Campaign Management
- **Create Campaigns** - Multi-step wizard
- **Campaign Types** - Social, email, content, ads
- **Budget Management** - Track spend and ROI
- **Performance Analytics** - Real-time metrics
- **A/B Testing** - Test variations

### Content Generation
- **Blog Posts** - Full articles with SEO
- **Social Posts** - Platform-optimized content
- **Ad Copy** - Conversion-focused ads
- **Email Campaigns** - Engaging newsletters
- **Video Scripts** - YouTube, TikTok, Reels

### SEO Tools
- **Keyword Research** - Find opportunities
- **Rank Tracking** - Monitor SERP positions
- **Competitor Analysis** - Spy on competitors
- **Backlink Builder** - Acquire quality links
- **Content Optimization** - Improve existing content

### Analytics
- **Campaign Performance** - Track all metrics
- **Content Insights** - What's working
- **Trend Analysis** - Identify patterns
- **Audience Insights** - Understand your audience
- **ROI Tracking** - Measure revenue impact

---

## 🛠️ Development

### Project Structure

```typescript
apps/api/src/
├── marketing/
│   ├── controllers/          # API endpoints (26 controllers)
│   ├── services/             # Business logic (70+ services)
│   ├── ai/                   # AI agents (Mira, Leo, Rin)
│   ├── jobs/                 # Background processors (7 jobs)
│   ├── dto/                  # Data transfer objects
│   └── gateways/            # WebSocket handlers
│
├── modules/                 # Core modules
│   ├── auth/                # Authentication
│   ├── users/               # User management
│   ├── orders/              # Order management
│   └── marketing/           # Marketing module wrapper
│
└── common/
    ├── prisma/              # Database service
    ├── guards/              # Auth guards
    ├── decorators/          # Custom decorators
    └── queues/              # Job queue config

apps/marketing-admin/src/
├── app/                     # Next.js App Router pages (26 pages)
│   ├── campaigns/           # Campaign management
│   ├── blogs/               # Blog generation
│   ├── offer-lab/           # A/B testing & funnels
│   └── profiles/            # Marketing profiles
│
├── components/              # React components
│   ├── ui/                  # Radix UI components
│   ├── campaigns/           # Campaign components
│   └── blogs/               # Blog components
│
├── lib/                     # Utilities & API clients
└── hooks/                   # Custom hooks
```

### Key Technologies

**Backend Services:**
- **Orchestrator Service** - Routes AI requests to appropriate agent
- **Campaign Service** - Manages campaign lifecycle
- **Publishing Service** - Multi-platform posting
- **SEO Service** - Keyword & ranking management
- **Trend Service** - Real-time trend detection
- **ML Services** - Predictive analytics

**Background Jobs:**
- Trend collection (hourly)
- Rank tracking (daily)
- Offer sync (every 15 min)
- Algorithm experiments (weekly)
- Weak signal detection (hourly)
- Ad metrics sync (every 30 min)
- Auto-pause checker (hourly)

### Database Schema

**62 Marketing Models:**
- 11 Campaign models
- 6 Content models
- 8 SEO models
- 6 Trend models
- 7 Workflow models
- 8 Publishing models
- 2 Video models
- 4 Link building models
- 6 Testing models
- 3 Profile models
- 11 Offer Lab models

---

## 💰 Costs

### Minimum Monthly (Production)
| Service | Cost | Required |
|---------|------|----------|
| Anthropic API | $15-100 | ✅ Critical |
| PostgreSQL | $5-20 | ✅ Critical |
| Redis | $5-10 | ✅ Critical |
| **Total** | **$25-130** | |

### Optional Services
| Service | Cost | Purpose |
|---------|------|---------|
| OpenAI API | $10-50 | Fallback AI |
| Twitter API | $0-100 | Social posting |
| SendGrid | $0-15 | Email |
| Twilio | $1-10 | SMS |

**Development**: $0-50/month (use Docker + free Anthropic credit)

See [API-KEYS-REQUIRED.md](API-KEYS-REQUIRED.md) for detailed pricing.

---

## 🧪 Testing

### Run Backend Tests

```bash
cd apps/api
npm run test              # Unit tests
npm run test:e2e         # Integration tests
npm run test:cov         # Coverage report
```

### Run Frontend Tests

```bash
cd apps/marketing-admin
npm run test             # Vitest
npm run test:e2e         # Playwright
npm run storybook        # Component playground
```

---

## 🚢 Deployment

### Backend (Railway)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Deploy
cd apps/api
railway init
railway up
```

### Frontend (Vercel)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd apps/marketing-admin
vercel
```

### Docker (Self-Hosted)

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f
```

See [SETUP.md](SETUP.md) for detailed deployment instructions.

---

## 📊 Status & Roadmap

### Current Status: **~70% Complete**

**Completed:**
- ✅ Backend API (168+ services)
- ✅ Frontend Dashboard (26 pages, 60+ components)
- ✅ 3 AI Agents (Mira, Leo, Rin)
- ✅ 7 Background job processors
- ✅ Database schema (62 models)
- ✅ Authentication & authorization
- ✅ WebSocket real-time updates
- ✅ Blog generation system
- ✅ Campaign management
- ✅ Multi-platform publishing

**In Progress:**
- 🚧 Frontend-Backend integration (8% connected)
- 🚧 Offer Lab optimization
- 🚧 Advanced analytics
- 🚧 Video content features

**Planned:**
- 📋 Enterprise features
- 📋 White-label options
- 📋 API marketplace
- 📋 Mobile apps

See [MASTER_PLAN_MARKETING_ENGINE.md](docs/marketing-engine-complete/00-overview/MASTER_PLAN_MARKETING_ENGINE.md) for full roadmap.

---

## 🤝 Contributing

We welcome contributions! Here's how:

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open Pull Request**

### Development Workflow

```bash
# Install dependencies
npm install

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format

# Build
npm run build
```

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🆘 Support

### Documentation
- [Setup Guide](SETUP.md)
- [API Keys Guide](API-KEYS-REQUIRED.md)
- [Full Documentation](docs/marketing-engine-complete/)

### Troubleshooting
- [Common Issues](SETUP.md#-troubleshooting)
- [Database Setup](SETUP.md#database-setup-alternative-methods)
- [API Configuration](API-KEYS-REQUIRED.md)

### Community
- [GitHub Issues](https://github.com/your-repo/issues)
- [Discussions](https://github.com/your-repo/discussions)
- Email: support@yourdomain.com

---

## 🎉 Acknowledgments

- **Anthropic** - For Claude AI
- **Vercel** - For Next.js framework
- **NestJS** - For robust backend framework
- **Prisma** - For database ORM
- **Radix UI** - For accessible components
- **Open Source Community** - For amazing tools

---

## 📈 Stats

- **Backend**: 330 TypeScript files, ~70,000+ lines of code
- **Frontend**: 6,700+ files (including node_modules)
- **Database**: 62 models, 300+ fields
- **API Endpoints**: 100+ REST endpoints
- **AI Agents**: 3 specialized agents
- **Background Jobs**: 7 automated processors
- **Documentation**: 22 comprehensive guides

---

**Built with ❤️ using Claude AI**

Ready to revolutionize your marketing? Get started with [SETUP.md](SETUP.md)!
