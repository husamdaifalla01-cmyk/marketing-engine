# Deployment Skills

**Version**: 1.0.0
**Platform**: Railway (Backend) + Vercel (Frontend)
**Last Updated**: 2025-11-07

---

## Deployment Architecture

```
Backend API (apps/api)
    ↓
Railway Platform
    ├─ PostgreSQL Database (Railway service)
    ├─ Redis Cache (Railway service)
    └─ Node.js Container

Frontend (apps/marketing-admin)
    ↓
Vercel Platform
    ├─ Edge Network (CDN)
    ├─ Serverless Functions
    └─ Next.js App
```

---

## Railway Deployment (Backend)

### Configuration

```json
// railway.json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "cd apps/api && npm install && npm run build"
  },
  "deploy": {
    "startCommand": "cd apps/api && npm run start:prod",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 3
  },
  "healthcheck": {
    "path": "/health",
    "timeout": 10
  },
  "source": {
    "repository": "https://github.com/husamdaifalla01-cmyk/DryJets",
    "branch": "Marketing-Engine"
  }
}
```

### Dockerfile for Backend

```dockerfile
# infrastructure/docker/Dockerfile.api
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package files
COPY package*.json ./
COPY turbo.json ./

# Copy workspace packages
COPY packages/ ./packages/

# Copy API app
COPY apps/api/ ./apps/api/

# Install dependencies
RUN npm ci

# Generate Prisma client
RUN cd packages/database && npx prisma generate

# Build the API
RUN cd apps/api && npm run build

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Copy built files from builder
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/node_modules ./node_modules
COPY --from=builder /app/packages ./packages

# Copy Prisma files
COPY --from=builder /app/packages/database/prisma ./prisma

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node healthcheck.js

# Start command
CMD ["node", "dist/main.js"]
```

---

## Vercel Deployment (Frontend)

### Configuration

```json
// apps/marketing-admin/vercel.json
{
  "buildCommand": "cd apps/marketing-admin && npm run build",
  "outputDirectory": "apps/marketing-admin/.next",
  "framework": "nextjs",
  "installCommand": "npm install",
  "regions": ["iad1"],
  "env": {
    "NEXT_PUBLIC_API_URL": "@api-url"
  },
  "build": {
    "env": {
      "NEXT_PUBLIC_API_URL": "@api-url"
    }
  }
}
```

### Next.js Configuration

```javascript
// apps/marketing-admin/src/next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Output standalone for Docker/self-hosting
  output: 'standalone',

  // Environment variables
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  },

  // Image optimization
  images: {
    domains: ['storage.googleapis.com', 'cdn.example.com'],
    formats: ['image/avif', 'image/webp'],
  },

  // Headers for security
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },

  // Redirects
  async redirects() {
    return [
      {
        source: '/dashboard',
        destination: '/',
        permanent: false,
      },
    ];
  },
};

module.exports = nextConfig;
```

---

## Environment Variables

### Backend (.env)

```bash
# Database
DATABASE_URL="postgresql://user:password@host:5432/dryjets"
REDIS_URL="redis://host:6379"

# JWT
JWT_SECRET="your-secret-key-here"
JWT_EXPIRES_IN="1h"
REFRESH_TOKEN_SECRET="your-refresh-secret-here"
REFRESH_TOKEN_EXPIRES_IN="7d"

# AI Services
ANTHROPIC_API_KEY="sk-ant-..."
OPENAI_API_KEY="sk-..."

# Social Media APIs
REDDIT_CLIENT_ID="..."
REDDIT_CLIENT_SECRET="..."
TWITTER_API_KEY="..."
TWITTER_API_SECRET="..."
FACEBOOK_APP_ID="..."
FACEBOOK_APP_SECRET="..."
LINKEDIN_CLIENT_ID="..."
LINKEDIN_CLIENT_SECRET="..."

# Email & SMS
SENDGRID_API_KEY="SG..."
TWILIO_ACCOUNT_SID="AC..."
TWILIO_AUTH_TOKEN="..."

# Storage
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
AWS_S3_BUCKET="..."
AWS_REGION="us-east-1"

# Monitoring
SENTRY_DSN="https://..."
LOGRO CKER_APP_ID="..."

# Feature Flags
ENABLE_MOCK_AI="false"
ENABLE_DEBUG_MODE="false"

# API Configuration
PORT="3000"
API_PREFIX="api"
CORS_ORIGINS="https://yourdomain.com,https://www.yourdomain.com"
```

### Frontend (.env.local)

```bash
# API URL
NEXT_PUBLIC_API_URL="https://api.yourdomain.com"

# Analytics
NEXT_PUBLIC_GA_ID="G-..."
NEXT_PUBLIC_MIXPANEL_TOKEN="..."

# Feature Flags
NEXT_PUBLIC_ENABLE_ANALYTICS="true"
```

---

## Database Migrations

### Migration Strategy

```bash
# 1. Development - create and apply migration
cd packages/database
npx prisma migrate dev --name add_campaign_status

# 2. Production - apply migrations only
npx prisma migrate deploy

# 3. Generate Prisma Client
npx prisma generate
```

### Migration in CI/CD

```yaml
# .github/workflows/deploy.yml
- name: Run database migrations
  run: |
    cd packages/database
    npx prisma migrate deploy
  env:
    DATABASE_URL: ${{ secrets.DATABASE_URL }}
```

---

## Docker Compose (Local Development)

```yaml
# docker-compose.yml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: dryjets-db
    environment:
      POSTGRES_USER: dryjets
      POSTGRES_PASSWORD: password
      POSTGRES_DB: dryjets
    ports:
      - '5432:5432'
    volumes:
      - postgres-data:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U dryjets']
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: dryjets-redis
    ports:
      - '6379:6379'
    volumes:
      - redis-data:/data
    healthcheck:
      test: ['CMD', 'redis-cli', 'ping']
      interval: 10s
      timeout: 5s
      retries: 5

  api:
    build:
      context: .
      dockerfile: infrastructure/docker/Dockerfile.api
    container_name: dryjets-api
    environment:
      DATABASE_URL: postgresql://dryjets:password@postgres:5432/dryjets
      REDIS_URL: redis://redis:6379
      NODE_ENV: development
    ports:
      - '3000:3000'
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./apps/api:/app/apps/api
      - /app/apps/api/node_modules
    command: npm run dev

volumes:
  postgres-data:
  redis-data:
```

---

## Health Checks

### Backend Health Endpoint

```typescript
// apps/api/src/health/health.controller.ts
import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, PrismaHealthIndicator } from '@nestjs/terminus';
import { PrismaService } from '@/common/prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly prismaHealth: PrismaHealthIndicator,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      // Database health
      () => this.prismaHealth.pingCheck('database', this.prisma),

      // Redis health
      async () => {
        const redisHealthy = await this.checkRedis();
        return {
          redis: {
            status: redisHealthy ? 'up' : 'down',
          },
        };
      },

      // Memory health
      () => ({
        memory: {
          status: process.memoryUsage().heapUsed < 500 * 1024 * 1024 ? 'up' : 'down',
          heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        },
      }),
    ]);
  }

  private async checkRedis(): Promise<boolean> {
    try {
      // Implement Redis ping
      return true;
    } catch {
      return false;
    }
  }

  @Get('ready')
  async readiness() {
    // Check if app is ready to serve traffic
    return {
      status: 'ready',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('live')
  async liveness() {
    // Check if app is alive
    return {
      status: 'alive',
      uptime: process.uptime(),
    };
  }
}
```

---

## CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    tags:
      - 'v*'

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Type check
        run: npm run type-check

      - name: Lint
        run: npm run lint

      - name: Run tests
        run: npm run test
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/test

      - name: Upload coverage
        uses: codecov/codecov-action@v3

  build-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Login to Railway
        run: |
          npm i -g @railway/cli
          railway login --token ${{ secrets.RAILWAY_TOKEN }}

      - name: Deploy to Railway
        run: railway up --service api
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}

  build-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'

  post-deploy:
    needs: [build-backend, build-frontend]
    runs-on: ubuntu-latest
    steps:
      - name: Run health check
        run: |
          curl -f https://api.yourdomain.com/health || exit 1

      - name: Notify Slack
        uses: slackapi/slack-github-action@v1
        with:
          payload: |
            {
              "text": "Deployment successful! 🚀"
            }
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK }}
```

---

## Monitoring & Logging

### Sentry Integration

```typescript
// apps/api/src/main.ts
import * as Sentry from '@sentry/node';

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
    integrations: [
      new Sentry.Integrations.Http({ tracing: true }),
      new Sentry.Integrations.Express({ app }),
    ],
  });
}

// Error tracking in services
try {
  await somethingRisky();
} catch (error) {
  Sentry.captureException(error);
  throw error;
}
```

### Structured Logging

```typescript
// apps/api/src/common/logger/logger.service.ts
import { Injectable, LoggerService as NestLogger } from '@nestjs/common';
import winston from 'winston';

@Injectable()
export class LoggerService implements NestLogger {
  private logger: winston.Logger;

  constructor() {
    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
          ),
        }),
      ],
    });
  }

  log(message: string, context?: string) {
    this.logger.info(message, { context });
  }

  error(message: string, trace?: string, context?: string) {
    this.logger.error(message, { trace, context });
  }

  warn(message: string, context?: string) {
    this.logger.warn(message, { context });
  }

  debug(message: string, context?: string) {
    this.logger.debug(message, { context });
  }
}
```

---

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing locally
- [ ] Environment variables configured on Railway/Vercel
- [ ] Database migrations tested
- [ ] API keys and secrets verified
- [ ] Dependencies updated and security audited (`npm audit`)
- [ ] Documentation updated

### Deployment
- [ ] Create version tag: `git tag v1.0.0`
- [ ] Push tag: `git push origin v1.0.0`
- [ ] Monitor CI/CD pipeline
- [ ] Verify database migrations applied
- [ ] Check health endpoints
- [ ] Verify environment variables loaded

### Post-Deployment
- [ ] Run smoke tests on production
- [ ] Check error tracking (Sentry)
- [ ] Monitor performance metrics
- [ ] Verify integrations (AI, social media, etc.)
- [ ] Check logs for errors
- [ ] Update CHANGELOG.md
- [ ] Notify team in Slack

---

## Rollback Strategy

### Quick Rollback

```bash
# Railway - rollback to previous deployment
railway rollback

# Vercel - revert to previous deployment
vercel rollback

# Database - rollback migration (CAUTION!)
cd packages/database
npx prisma migrate resolve --rolled-back <migration-name>
```

### Manual Rollback

```bash
# 1. Checkout previous version
git checkout v1.0.0

# 2. Redeploy
railway up --service api

# 3. Verify health
curl https://api.yourdomain.com/health
```

---

## Scaling Considerations

### Horizontal Scaling (Railway)
- Enable auto-scaling based on CPU/memory
- Configure min/max replicas
- Use load balancer for multiple instances

### Database Scaling
- Enable connection pooling (Prisma)
- Configure read replicas for heavy read loads
- Implement caching with Redis

### Frontend Scaling
- Vercel handles auto-scaling
- Use CDN for static assets
- Implement edge caching

---

**Generated with Claude Code** | Last updated: 2025-11-07
