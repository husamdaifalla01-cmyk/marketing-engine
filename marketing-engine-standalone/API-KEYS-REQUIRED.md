# Marketing Engine - Required API Keys & Services

> **Complete guide to all external services, API keys, and third-party integrations**

This document lists every API key and external service required or optional for the Marketing Engine, along with setup instructions, costs, and usage limits.

---

## 🔴 CRITICAL (Cannot Run Without These)

### 1. Anthropic API Key

**Service**: Claude AI by Anthropic
**Purpose**: Powers all AI content generation, SEO optimization, campaign planning
**Environment Variable**: `ANTHROPIC_API_KEY`
**Cost**: Pay-as-you-go, ~$3-15 per 1M tokens
**Free Tier**: $5 credit for new users

#### How to Get:
1. Visit [https://console.anthropic.com/](https://console.anthropic.com/)
2. Sign up or log in
3. Navigate to "API Keys" section
4. Click "Create Key"
5. Name it (e.g., "Marketing Engine Production")
6. Copy the key (starts with `sk-ant-api03-...`)
7. Add to `.env`:
   ```env
   ANTHROPIC_API_KEY="sk-ant-api03-..."
   ```

#### Pricing (as of 2024):
- **Claude 3.5 Sonnet**:
  - Input: $3.00 / 1M tokens
  - Output: $15.00 / 1M tokens
- **Claude 3 Haiku** (budget option):
  - Input: $0.25 / 1M tokens
  - Output: $1.25 / 1M tokens

#### Usage Estimation:
- Blog post generation: ~2,000-5,000 tokens ($0.05-0.20 per post)
- Campaign planning: ~1,000-3,000 tokens ($0.03-0.10 per campaign)
- Monthly estimate (100 blog posts): ~$15-50

#### Rate Limits:
- Tier 1 (default): 50 requests/minute
- Tier 2 (after $100 spent): 1,000 requests/minute
- See: https://docs.anthropic.com/claude/reference/rate-limits

---

### 2. PostgreSQL Database

**Service**: PostgreSQL (any provider)
**Purpose**: Primary data storage for all marketing data
**Environment Variable**: `DATABASE_URL`
**Cost**: Varies by provider (free to $20+/month)

#### Recommended Providers:

**Option A: Railway (Easiest)**
1. Visit [https://railway.app](https://railway.app)
2. Sign up with GitHub
3. Create new project → Add PostgreSQL
4. Copy connection string from "Variables" tab
5. Add to `.env`:
   ```env
   DATABASE_URL="postgresql://postgres:password@containers-us-west-123.railway.app:5432/railway"
   ```

**Cost**:
- Free: $5 credit/month (usually enough for dev)
- Paid: $5/month for 1GB, scales up

**Option B: Supabase (Good Free Tier)**
1. Visit [https://supabase.com](https://supabase.com)
2. Create project
3. Go to Project Settings → Database → Connection String
4. Copy and use

**Cost**:
- Free: 500MB database, 2 CPU hrs/day
- Pro: $25/month, 8GB database

**Option C: Neon (Serverless)**
1. Visit [https://neon.tech](https://neon.tech)
2. Create project → Copy connection string

**Cost**:
- Free: 3GB storage, 100 hours compute/month
- Pro: $19/month

**Option D: Local (Docker)**
```bash
docker-compose up -d postgres
```
Connection: `postgresql://postgres:password@localhost:5432/marketing_engine`

**Cost**: Free

#### Database Requirements:
- PostgreSQL version: 14+
- Storage: Minimum 500MB, recommended 2GB+
- Expected growth: ~100MB/month with moderate usage

---

### 3. Redis

**Service**: Redis
**Purpose**: Job queue system, caching, real-time features
**Environment Variable**: `REDIS_URL`
**Cost**: Free (local) to $10/month (hosted)

#### Recommended Setup:

**Option A: Railway**
1. In your Railway project → Add Redis
2. Copy REDIS_URL from Variables
3. Add to `.env`:
   ```env
   REDIS_URL="redis://default:password@redis.railway.internal:6379"
   ```

**Cost**: $5/month for 256MB

**Option B: Upstash (Serverless)**
1. Visit [https://upstash.com](https://upstash.com)
2. Create Redis database
3. Copy connection string

**Cost**:
- Free: 10,000 commands/day
- Pro: $0.20 per 100K commands

**Option C: Local (Docker)**
```bash
docker-compose up -d redis
```
Connection: `redis://localhost:6379`

**Cost**: Free

#### Redis Requirements:
- Version: 6.0+
- Memory: Minimum 256MB, recommended 512MB+
- Persistence: Recommended for production

---

### 4. JWT Secret

**Service**: Self-generated secret key
**Purpose**: Authentication token signing
**Environment Variable**: `JWT_SECRET`
**Cost**: Free

#### How to Generate:

**Option A: OpenSSL**
```bash
openssl rand -base64 32
```

**Option B: Node.js**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Option C: Online**
Visit [https://generate-secret.vercel.app/32](https://generate-secret.vercel.app/32)

Add to `.env`:
```env
JWT_SECRET="your-generated-secret-key-here"
```

⚠️ **IMPORTANT**: Never commit your JWT secret to Git!

---

## 🟡 HIGHLY RECOMMENDED (For Core Features)

### 5. OpenAI API Key

**Service**: OpenAI (GPT-4, GPT-3.5)
**Purpose**: Fallback AI, alternative content generation
**Environment Variable**: `OPENAI_API_KEY`
**Cost**: $0.50-60 per 1M tokens
**Free Tier**: $5 credit for 3 months (new users)

#### How to Get:
1. Visit [https://platform.openai.com/](https://platform.openai.com/)
2. Sign up → API Keys
3. Create new secret key
4. Copy key (starts with `sk-...`)
5. Add to `.env`:
   ```env
   OPENAI_API_KEY="sk-..."
   ```

#### Pricing:
- GPT-4 Turbo: $10/$30 per 1M tokens
- GPT-3.5 Turbo: $0.50/$1.50 per 1M tokens
- GPT-4o: $5/$15 per 1M tokens

#### When Used:
- As fallback when Anthropic is unavailable
- For specific GPT-optimized tasks
- Alternative AI personas

---

### 6. Google API Key

**Service**: Google Cloud Platform
**Purpose**: Google Trends data, YouTube API, Search Console
**Environment Variable**: `GOOGLE_API_KEY`
**Cost**: Free tier available

#### How to Get:
1. Visit [https://console.cloud.google.com/](https://console.cloud.google.com/)
2. Create new project
3. Enable APIs:
   - Google Trends API
   - YouTube Data API v3
   - Google Search Console API
4. Create credentials → API Key
5. Copy and add to `.env`:
   ```env
   GOOGLE_API_KEY="AIza..."
   ```

#### Pricing:
- Trends API: Free
- YouTube API: 10,000 quota units/day free
- Search Console: Free

---

## 🟢 OPTIONAL (For Platform Integrations)

### 7. Twitter/X API

**Service**: Twitter Developer Platform
**Purpose**: Post tweets, analyze trends, monitor mentions
**Environment Variables**:
- `TWITTER_API_KEY`
- `TWITTER_API_SECRET`
- `TWITTER_BEARER_TOKEN`
- `TWITTER_ACCESS_TOKEN`
- `TWITTER_ACCESS_SECRET`

#### How to Get:
1. Visit [https://developer.twitter.com/](https://developer.twitter.com/)
2. Apply for developer account (review takes 1-3 days)
3. Create new app
4. Generate API keys in "Keys and tokens" tab
5. Add to `.env`:
   ```env
   TWITTER_API_KEY="your-api-key"
   TWITTER_API_SECRET="your-api-secret"
   TWITTER_BEARER_TOKEN="your-bearer-token"
   TWITTER_ACCESS_TOKEN="your-access-token"
   TWITTER_ACCESS_SECRET="your-access-secret"
   ```

#### Pricing:
- **Free Tier**: 1,500 tweets/month (read), 50 tweets/month (write)
- **Basic**: $100/month - 10,000 tweets/month (write)
- **Pro**: $5,000/month - Unlimited

#### Required API Access:
- Read and Write permissions
- Elevated access (for media uploads)

---

### 8. Facebook Graph API

**Service**: Facebook for Developers
**Purpose**: Post to Facebook pages, analyze engagement
**Environment Variables**:
- `FACEBOOK_APP_ID`
- `FACEBOOK_APP_SECRET`
- `FACEBOOK_ACCESS_TOKEN`

#### How to Get:
1. Visit [https://developers.facebook.com/](https://developers.facebook.com/)
2. Create new app → Business type
3. Add "Facebook Login" product
4. Get App ID & App Secret from Settings → Basic
5. Generate access token from Graph API Explorer
6. Add to `.env`:
   ```env
   FACEBOOK_APP_ID="your-app-id"
   FACEBOOK_APP_SECRET="your-app-secret"
   FACEBOOK_ACCESS_TOKEN="your-long-lived-token"
   ```

#### Pricing:
- Free for basic posting
- Ads API requires business verification

---

### 9. LinkedIn API

**Service**: LinkedIn Developer Platform
**Purpose**: Post articles, share content, analyze engagement
**Environment Variables**:
- `LINKEDIN_CLIENT_ID`
- `LINKEDIN_CLIENT_SECRET`
- `LINKEDIN_ACCESS_TOKEN`

#### How to Get:
1. Visit [https://www.linkedin.com/developers/](https://www.linkedin.com/developers/)
2. Create new app
3. Request "Marketing Developer Platform" access (requires review)
4. Get Client ID & Secret from "Auth" tab
5. Generate access token via OAuth 2.0 flow
6. Add to `.env`:
   ```env
   LINKEDIN_CLIENT_ID="your-client-id"
   LINKEDIN_CLIENT_SECRET="your-client-secret"
   ```

#### Pricing:
- Free for organic posts
- Marketing API requires partnership approval

---

### 10. TikTok for Developers

**Service**: TikTok Developer Platform
**Purpose**: Post videos, analyze trends, manage content
**Environment Variables**:
- `TIKTOK_CLIENT_KEY`
- `TIKTOK_CLIENT_SECRET`
- `TIKTOK_ACCESS_TOKEN`

#### How to Get:
1. Visit [https://developers.tiktok.com/](https://developers.tiktok.com/)
2. Register as developer
3. Create app → Request "Content Posting API" access
4. Get credentials from app settings
5. Add to `.env`:
   ```env
   TIKTOK_CLIENT_KEY="your-client-key"
   TIKTOK_CLIENT_SECRET="your-client-secret"
   ```

#### Pricing:
- Free for organic content posting
- Rate limits apply

---

### 11. SendGrid (Email)

**Service**: SendGrid
**Purpose**: Send email notifications, reports, campaigns
**Environment Variable**: `SENDGRID_API_KEY`
**Cost**: Free tier available

#### How to Get:
1. Visit [https://sendgrid.com/](https://sendgrid.com/)
2. Sign up → Create API Key
3. Select "Full Access" permissions
4. Copy key (starts with `SG.`)
5. Add to `.env`:
   ```env
   SENDGRID_API_KEY="SG...."
   ```

#### Pricing:
- Free: 100 emails/day
- Essentials: $15/month for 50,000 emails
- Pro: $60/month for 100,000 emails

---

### 12. Twilio (SMS)

**Service**: Twilio
**Purpose**: Send SMS notifications, alerts
**Environment Variables**:
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_PHONE_NUMBER`

#### How to Get:
1. Visit [https://www.twilio.com/](https://www.twilio.com/)
2. Sign up → Get trial account SID & Auth Token
3. Buy a phone number ($1/month)
4. Add to `.env`:
   ```env
   TWILIO_ACCOUNT_SID="AC..."
   TWILIO_AUTH_TOKEN="your-auth-token"
   TWILIO_PHONE_NUMBER="+1234567890"
   ```

#### Pricing:
- Phone number: $1/month
- SMS: $0.0075 per message (US)
- Trial: $15 credit free

---

## 📊 Cost Summary

### Minimum Monthly Cost (Production)
| Service | Cost | Required |
|---------|------|----------|
| Anthropic API | $15-100 | ✅ Critical |
| PostgreSQL (Railway) | $5-20 | ✅ Critical |
| Redis (Railway) | $5-10 | ✅ Critical |
| **Total Minimum** | **$25-130/month** | |

### With Optional Services
| Service | Cost | Optional |
|---------|------|----------|
| OpenAI API | $10-50 | 🟡 Recommended |
| Twitter API | $0-100 | 🟢 Optional |
| SendGrid | $0-15 | 🟢 Optional |
| Twilio | $1-10 | 🟢 Optional |
| **Total with Options** | **$11-175/month** | |

### Development Cost
- Use local Docker: **$0-50/month** (only Anthropic API)
- Small-scale testing: **$5-20/month**

---

## 🔒 Security Best Practices

### DO:
✅ Use environment variables for all secrets
✅ Never commit `.env` file to Git
✅ Use different keys for dev/staging/production
✅ Rotate API keys every 90 days
✅ Monitor API usage for anomalies
✅ Set up billing alerts
✅ Use least-privilege access for service accounts

### DON'T:
❌ Hardcode API keys in source code
❌ Share API keys in chat/email
❌ Use production keys in development
❌ Commit `.env` files to version control
❌ Expose keys in client-side code
❌ Use root credentials for everything

---

## 🧪 Testing Without Real API Keys

For development/testing without spending money:

### Mock Mode
Set in `.env`:
```env
USE_MOCK_AI=true
SKIP_EXTERNAL_APIS=true
```

This enables:
- Mock AI responses (no Anthropic calls)
- Simulated social posting
- Fake trend data
- Local-only operation

### Free Alternatives for Testing
- **Anthropic**: $5 free credit for new users
- **OpenAI**: $5 credit for 3 months
- **PostgreSQL**: Use Docker (free)
- **Redis**: Use Docker (free)

---

## 📚 Reference Links

### Official Documentation
- [Anthropic Docs](https://docs.anthropic.com/)
- [OpenAI Docs](https://platform.openai.com/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [NestJS Docs](https://docs.nestjs.com/)
- [Next.js Docs](https://nextjs.org/docs)

### API Reference
- [Twitter API](https://developer.twitter.com/en/docs)
- [Facebook Graph API](https://developers.facebook.com/docs/graph-api)
- [LinkedIn API](https://learn.microsoft.com/en-us/linkedin/)
- [TikTok API](https://developers.tiktok.com/doc/overview)
- [SendGrid API](https://docs.sendgrid.com/)
- [Twilio API](https://www.twilio.com/docs)

---

## ✅ API Key Checklist

Use this checklist to ensure you have all required keys:

### Critical (Must Have)
- [ ] Anthropic API Key configured
- [ ] PostgreSQL database URL set
- [ ] Redis URL configured
- [ ] JWT Secret generated

### Recommended
- [ ] OpenAI API Key (fallback)
- [ ] Google API Key (trends)

### Optional (Based on Features)
- [ ] Twitter API keys
- [ ] Facebook API keys
- [ ] LinkedIn API keys
- [ ] TikTok API keys
- [ ] SendGrid API key
- [ ] Twilio credentials

### Verification
```bash
# Check all keys are set
env | grep -E '(ANTHROPIC|OPENAI|DATABASE|REDIS|JWT|TWITTER|FACEBOOK)_'

# Test Anthropic connection
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "content-type: application/json" \
  -d '{"model":"claude-3-haiku-20240307","max_tokens":10,"messages":[{"role":"user","content":"Hi"}]}'
```

---

**All set! 🎉** You now have all the information needed to configure API keys for the Marketing Engine.

Next: See [SETUP.md](SETUP.md) for complete installation instructions.
