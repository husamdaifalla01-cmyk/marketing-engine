# Marketing Engine - Complete Setup Guide

> **Estimated Setup Time**: 2-4 hours for experienced developers

This guide will walk you through setting up the Marketing Engine standalone repository from scratch, including all dependencies, database setup, API keys, and deployment.

---

## 📋 Prerequisites

### Required Tools
- **Node.js**: v18.x or v20.x (LTS recommended)
- **npm** or **pnpm**: Latest version
- **Docker**: v24.x+ (for PostgreSQL & Redis)
- **Git**: v2.x+

### Required Accounts & API Keys
- **Anthropic API Key** (CRITICAL) - For Claude AI
- **PostgreSQL Database** - Local (Docker) or hosted (Railway, Supabase)
- **Redis Instance** - Local (Docker) or hosted (Railway, Upstash)

### Optional (for full features)
- OpenAI API Key - Fallback AI
- Google API Key - For trend data
- Social platform API keys (Twitter, Facebook, LinkedIn, TikTok)
- SendGrid API Key - For emails
- Twilio credentials - For SMS

---

## 🚀 Quick Start (Local Development)

### Step 1: Clone & Install Dependencies

```bash
# Clone the repository
git clone <your-repo-url> marketing-engine
cd marketing-engine

# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend/marketing-admin
npm install

# Install shared package dependencies
cd ../../packages/database
npm install

cd ../types
npm install

cd ../..
```

### Step 2: Set Up Database (Docker)

```bash
# Start PostgreSQL and Redis with Docker Compose
docker-compose up -d

# Wait 10 seconds for services to start
sleep 10

# Verify services are running
docker ps
# You should see containers for postgres and redis
```

**Database will be available at:**
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

### Step 3: Configure Environment Variables

```bash
# Copy environment template
cp .env.example .env

# Edit .env and add your API keys
nano .env  # or use your preferred editor
```

**Minimum required variables:**
```env
# Database (use Docker defaults)
DATABASE_URL="postgresql://postgres:password@localhost:5432/marketing_engine?schema=public"

# Redis (use Docker defaults)
REDIS_URL="redis://localhost:6379"

# JWT Secret (generate a random string)
JWT_SECRET="your-super-secret-jwt-key-change-this"

# Anthropic API (CRITICAL - get from https://console.anthropic.com/)
ANTHROPIC_API_KEY="sk-ant-..."

# Server
NODE_ENV="development"
PORT=3000
```

### Step 4: Set Up Database Schema

```bash
# Navigate to database package
cd packages/database

# Generate Prisma client
npx prisma generate

# Run migrations to create tables
npx prisma migrate deploy

# Optional: Seed with sample data
npm run seed

cd ../..
```

### Step 5: Start Backend Server

```bash
cd backend

# Build the backend
npm run build

# Start in development mode
npm run start:dev

# Backend will be running at http://localhost:3000
```

**Verify backend is running:**
```bash
curl http://localhost:3000/health
# Should return: {"status":"ok"}
```

### Step 6: Start Frontend Dashboard

```bash
# In a new terminal
cd frontend/marketing-admin

# Copy frontend environment
cp .env.production.example .env.local

# Edit to point to local backend
nano .env.local
```

**Frontend environment:**
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_WS_URL=ws://localhost:3000
```

```bash
# Start frontend dev server
npm run dev

# Frontend will be running at http://localhost:3004
```

### Step 7: Access the Dashboard

Open your browser to: **http://localhost:3004**

**Default test credentials** (if seeded):
- Email: `admin@example.com`
- Password: `password123`

---

## 🏗️ Detailed Setup

### Database Setup (Alternative Methods)

#### Option A: Docker (Recommended for Local Dev)
Already covered in Quick Start above.

#### Option B: Railway (Hosted)

1. Create account at [railway.app](https://railway.app)
2. Create new PostgreSQL database
3. Create new Redis instance
4. Copy connection strings to `.env`

```env
DATABASE_URL="postgresql://postgres:password@containers-us-west-123.railway.app:5432/railway"
REDIS_URL="redis://default:password@redis.railway.internal:6379"
```

#### Option C: Local PostgreSQL Installation

```bash
# macOS
brew install postgresql@15
brew services start postgresql@15

# Ubuntu/Debian
sudo apt-get install postgresql-15
sudo systemctl start postgresql

# Create database
createdb marketing_engine

# Update DATABASE_URL in .env
DATABASE_URL="postgresql://postgres@localhost:5432/marketing_engine"
```

### Environment Variables (Complete Reference)

Create `.env` file in project root:

```env
# ======================
# DATABASE
# ======================
DATABASE_URL="postgresql://postgres:password@localhost:5432/marketing_engine?schema=public"

# ======================
# REDIS / QUEUE
# ======================
REDIS_URL="redis://localhost:6379"

# ======================
# SERVER CONFIG
# ======================
NODE_ENV="development"  # development | production
PORT=3000
JWT_SECRET="your-secret-key-change-in-production"

# ======================
# AI SERVICES (CRITICAL)
# ======================
# Anthropic Claude (REQUIRED)
ANTHROPIC_API_KEY="sk-ant-api03-..."

# OpenAI (Optional fallback)
OPENAI_API_KEY="sk-..."

# ======================
# GOOGLE SERVICES (Optional)
# ======================
GOOGLE_API_KEY="your-google-api-key"
GOOGLE_CLIENT_ID="your-client-id"
GOOGLE_CLIENT_SECRET="your-client-secret"

# ======================
# SOCIAL PLATFORM APIs (Optional)
# ======================
# Twitter/X
TWITTER_API_KEY="your-twitter-api-key"
TWITTER_API_SECRET="your-twitter-api-secret"
TWITTER_BEARER_TOKEN="your-bearer-token"

# Facebook
FACEBOOK_APP_ID="your-app-id"
FACEBOOK_APP_SECRET="your-app-secret"

# LinkedIn
LINKEDIN_CLIENT_ID="your-client-id"
LINKEDIN_CLIENT_SECRET="your-client-secret"

# TikTok
TIKTOK_CLIENT_KEY="your-client-key"
TIKTOK_CLIENT_SECRET="your-client-secret"

# ======================
# COMMUNICATION (Optional)
# ======================
# SendGrid (Email)
SENDGRID_API_KEY="SG...."

# Twilio (SMS)
TWILIO_ACCOUNT_SID="your-account-sid"
TWILIO_AUTH_TOKEN="your-auth-token"
TWILIO_PHONE_NUMBER="+1234567890"

# ======================
# CORS & SECURITY
# ======================
ALLOWED_ORIGINS="http://localhost:3004,http://localhost:3000"
CORS_ENABLED="true"

# ======================
# FRONTEND ENV (in frontend/marketing-admin/.env.local)
# ======================
NEXT_PUBLIC_API_URL="http://localhost:3000/api/v1"
NEXT_PUBLIC_WS_URL="ws://localhost:3000"
```

### API Keys Setup Guide

#### 1. Anthropic API Key (CRITICAL)

**Why needed:** Powers all AI content generation (blog posts, campaigns, SEO)

**How to get:**
1. Visit https://console.anthropic.com/
2. Sign up / Log in
3. Navigate to "API Keys"
4. Create new key
5. Copy and add to `.env`: `ANTHROPIC_API_KEY="sk-ant-..."`

**Cost:** ~$0.25-3.00 per 1M tokens (input), ~$1.25-15.00 per 1M tokens (output)

#### 2. PostgreSQL Database (CRITICAL)

**Why needed:** Stores all campaigns, content, users, analytics

**Local (Docker):**
```bash
docker-compose up -d postgres
```

**Hosted (Railway):**
1. Visit https://railway.app
2. Create new project → Add PostgreSQL
3. Copy DATABASE_URL from Variables tab
4. Add to `.env`

**Cost:** Free (local), $5-20/month (hosted)

#### 3. Redis (CRITICAL)

**Why needed:** Background job queue, caching, real-time features

**Local (Docker):**
```bash
docker-compose up -d redis
```

**Hosted (Railway):**
1. In Railway project → Add Redis
2. Copy REDIS_URL
3. Add to `.env`

**Cost:** Free (local), $5-10/month (hosted)

#### 4. OpenAI API Key (Optional)

**Why needed:** Fallback AI, alternative content generation

**How to get:**
1. Visit https://platform.openai.com/
2. Sign up → API Keys
3. Create key
4. Add to `.env`: `OPENAI_API_KEY="sk-..."`

**Cost:** ~$0.50-10.00 per 1M tokens

#### 5. Social Platform APIs (Optional)

Only needed if you want to publish directly to social platforms.

**Twitter/X API:**
- Visit https://developer.twitter.com/
- Apply for developer account
- Create app → Get API keys
- Add to `.env`

**Facebook Graph API:**
- Visit https://developers.facebook.com/
- Create app → Marketing API access
- Get App ID & Secret

**LinkedIn API:**
- Visit https://www.linkedin.com/developers/
- Create app → Request Marketing Developer Platform access

**TikTok for Developers:**
- Visit https://developers.tiktok.com/
- Create app → Request Content Posting API

---

## 🧪 Testing Your Setup

### 1. Test Database Connection

```bash
cd packages/database
npx prisma studio
```

Opens Prisma Studio at http://localhost:5555 to browse database.

### 2. Test Backend API

```bash
# Health check
curl http://localhost:3000/health

# Create test campaign
curl -X POST http://localhost:3000/api/v1/marketing/campaigns \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Campaign", "type": "social"}'
```

### 3. Test AI Integration

```bash
# Test blog generation (requires ANTHROPIC_API_KEY)
curl -X POST http://localhost:3000/api/v1/marketing/blog/generate \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Test Topic",
    "tone": "professional",
    "length": "medium"
  }'
```

### 4. Test Frontend

1. Open http://localhost:3004
2. Navigate to Dashboard
3. Try creating a new campaign
4. Check if AI suggestions appear

---

## 🚢 Production Deployment

### Backend Deployment (Railway)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
cd backend
railway init

# Add environment variables
railway variables set DATABASE_URL="your-railway-postgres-url"
railway variables set REDIS_URL="your-railway-redis-url"
railway variables set ANTHROPIC_API_KEY="your-key"
# ... add all other variables

# Deploy
railway up
```

### Frontend Deployment (Vercel)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd frontend/marketing-admin
vercel

# Set environment variables in Vercel dashboard
# Go to Project Settings → Environment Variables
# Add NEXT_PUBLIC_API_URL, NEXT_PUBLIC_WS_URL
```

### Alternative: Docker Deployment

```bash
# Build backend image
cd backend
docker build -t marketing-engine-backend -f ../infrastructure/docker/Dockerfile.api .

# Build frontend image
cd ../frontend/marketing-admin
docker build -t marketing-engine-frontend -f ../../infrastructure/docker/Dockerfile.web .

# Run with docker-compose
cd ../..
docker-compose -f docker-compose.production.yml up -d
```

---

## 🔧 Troubleshooting

### "Prisma Client not generated"

```bash
cd packages/database
npx prisma generate
```

### "Cannot connect to database"

```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Check connection string format
# Must be: postgresql://user:password@host:port/database
```

### "Redis connection failed"

```bash
# Check if Redis is running
docker ps | grep redis

# Test Redis connection
redis-cli ping
# Should return: PONG
```

### "Anthropic API error"

```bash
# Verify API key is set
echo $ANTHROPIC_API_KEY

# Test API key
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "content-type: application/json" \
  -d '{"model":"claude-3-haiku-20240307","max_tokens":10,"messages":[{"role":"user","content":"Hi"}]}'
```

### "Frontend can't connect to backend"

1. Check backend is running: `curl http://localhost:3000/health`
2. Check CORS settings in `.env`
3. Verify `NEXT_PUBLIC_API_URL` in frontend `.env.local`

### "Module not found" errors

```bash
# Clean install all dependencies
rm -rf node_modules package-lock.json
npm install

# Rebuild backend
cd backend
npm run build
```

---

## 📚 Next Steps

After successful setup:

1. **Read Documentation**: Check `docs/` folder for feature guides
2. **Configure AI Agents**: See `docs/marketing-engine-complete/04-blog-features/`
3. **Set Up Workflows**: See `docs/marketing-engine-complete/01-architecture/`
4. **Deploy to Production**: Follow deployment guides above
5. **Monitor Usage**: Check Anthropic console for API usage

---

## 💡 Development Tips

### Useful Commands

```bash
# Backend
cd backend
npm run start:dev      # Dev server with hot reload
npm run build          # Production build
npm run test          # Run tests
npm run lint          # Lint code

# Frontend
cd frontend/marketing-admin
npm run dev           # Dev server
npm run build         # Production build
npm run storybook     # Component playground

# Database
cd packages/database
npx prisma studio     # Database GUI
npx prisma migrate dev --name description  # Create migration
npx prisma db push    # Push schema changes (dev only)
```

### Recommended VS Code Extensions

- Prisma
- ESLint
- Prettier
- Docker
- GitLens

---

## 📞 Support

For issues, questions, or contributions:
- Check `docs/` folder for detailed documentation
- Review `TROUBLESHOOTING.md` for common issues
- Check API documentation in `docs/marketing-engine-complete/02-api-documentation/`

---

**Setup Complete! 🎉**

Your Marketing Engine is now ready to generate AI-powered content, manage campaigns, and optimize your marketing efforts.

Start by accessing the dashboard at http://localhost:3004 and creating your first campaign!
