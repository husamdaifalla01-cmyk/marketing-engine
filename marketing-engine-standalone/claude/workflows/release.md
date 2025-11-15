# Release Workflow

**Version**: 1.0.0
**Purpose**: Standard workflow for versioning and releasing software
**Last Updated**: 2025-11-07

---

## Versioning Strategy

### Semantic Versioning (SemVer)

Format: `MAJOR.MINOR.PATCH` (e.g., `v1.2.3`)

- **MAJOR** (1.x.x): Breaking changes, incompatible API changes
- **MINOR** (x.2.x): New features, backwards-compatible
- **PATCH** (x.x.3): Bug fixes, backwards-compatible

**Examples**:
- `v1.0.0` → `v1.0.1`: Bug fix
- `v1.0.1` → `v1.1.0`: New feature added
- `v1.1.0` → `v2.0.0`: Breaking API change

---

## Release Types

### Patch Release (v1.0.x)
- Bug fixes only
- Security patches
- Documentation updates
- No new features
- No breaking changes
- **Frequency**: As needed (hotfixes)

### Minor Release (v1.x.0)
- New features
- Improvements to existing features
- Deprecations (with warnings)
- Bug fixes
- No breaking changes
- **Frequency**: Every 2-4 weeks

### Major Release (vx.0.0)
- Breaking changes
- Major architectural changes
- API redesigns
- Removal of deprecated features
- **Frequency**: Rare (6-12 months)

---

## Workflow Steps

### 1️⃣ PREPARE - Release Preparation

**Objective**: Ensure codebase is ready for release

**Pre-Release Checklist**:

- [ ] **All planned features merged**
  - Check project board
  - Verify all PRs merged
  - No pending critical issues

- [ ] **All tests passing**
  ```bash
  npm run test
  ```

- [ ] **No TypeScript errors**
  ```bash
  npm run type-check
  ```

- [ ] **No linting errors**
  ```bash
  npm run lint
  ```

- [ ] **Build succeeds**
  ```bash
  npm run build:all
  ```

- [ ] **Dependencies up to date**
  ```bash
  npm outdated
  npm audit  # Fix critical vulnerabilities
  ```

- [ ] **Staging environment tested**
  - Deploy to staging
  - Run smoke tests
  - Test critical user flows

---

### 2️⃣ VERSION - Update Version Numbers

**Objective**: Bump version in all necessary files

**Files to Update**:

1. **Root package.json**
   ```bash
   npm version patch  # or minor, or major
   # This creates a git tag automatically
   ```

2. **App package.json files**
   ```json
   // apps/api/package.json
   {
     "version": "1.2.3"
   }

   // apps/marketing-admin/package.json
   {
     "version": "1.2.3"
   }
   ```

3. **Shared packages** (if published to npm)
   ```json
   // packages/database/package.json
   {
     "version": "1.2.3"
   }
   ```

**Version Bump Commands**:
```bash
# Patch release (1.0.0 → 1.0.1)
npm version patch

# Minor release (1.0.1 → 1.1.0)
npm version minor

# Major release (1.1.0 → 2.0.0)
npm version major

# Pre-release (1.0.0 → 1.0.1-beta.0)
npm version prepatch --preid=beta
```

---

### 3️⃣ CHANGELOG - Generate Release Notes

**Objective**: Document all changes in this release

**CHANGELOG.md Format**:

```markdown
# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2025-11-15

### Added
- Multi-channel campaign orchestration (#123)
- A/B testing for offer variants (#145)
- Real-time analytics dashboard (#156)
- Export analytics to CSV (#167)

### Changed
- Improved AI content generation speed by 40% (#134)
- Updated campaign status flow for better UX (#142)

### Fixed
- Campaign creation with null description (#178)
- Memory leak in real-time analytics (#189)
- Timezone handling in scheduled campaigns (#192)

### Deprecated
- Legacy campaign API endpoints (use v2 endpoints, will be removed in v2.0.0)

### Security
- Updated dependencies with security vulnerabilities
- Added rate limiting to public endpoints (#201)

## [1.1.0] - 2025-11-01

### Added
- Social media integration (Twitter, Facebook, LinkedIn)
- Blog post generation with AI
- Campaign scheduling

### Fixed
- Various bug fixes and performance improvements

## [1.0.0] - 2025-10-15

### Added
- Initial release
- Campaign management
- Basic analytics
- User authentication
```

**Automated CHANGELOG Generation**:

```bash
# Install conventional-changelog
npm install -g conventional-changelog-cli

# Generate CHANGELOG from commits
conventional-changelog -p angular -i CHANGELOG.md -s

# Or use git log
git log v1.1.0..HEAD --pretty=format:"- %s (%h)" --reverse
```

---

### 4️⃣ TAG - Create Git Tag

**Objective**: Mark release point in git history

**Create Annotated Tag**:
```bash
# Create tag with message
git tag -a v1.2.0 -m "Release version 1.2.0

Features:
- Multi-channel orchestration
- A/B testing
- Real-time analytics

Bug Fixes:
- Fixed campaign creation issues
- Fixed memory leaks
"

# Verify tag created
git tag -l
git show v1.2.0
```

**Push Tag to Remote**:
```bash
# Push specific tag
git push origin v1.2.0

# Or push all tags
git push origin --tags
```

---

### 5️⃣ BUILD - Prepare Release Artifacts

**Objective**: Build production-ready artifacts

**Backend Build**:
```bash
cd apps/api
npm run build

# Verify build
ls dist/
node dist/main.js --version
```

**Frontend Build**:
```bash
cd apps/marketing-admin
npm run build

# Verify build
ls .next/
```

**Docker Images** (if using Docker):
```bash
# Build backend image
docker build -f infrastructure/docker/Dockerfile.api -t dryjets/api:1.2.0 .
docker tag dryjets/api:1.2.0 dryjets/api:latest

# Build frontend image
docker build -f infrastructure/docker/Dockerfile.web -t dryjets/web:1.2.0 .
docker tag dryjets/web:1.2.0 dryjets/web:latest

# Push to registry (if applicable)
docker push dryjets/api:1.2.0
docker push dryjets/web:1.2.0
```

---

### 6️⃣ DEPLOY - Release to Production

**Objective**: Deploy new version to production

**Deployment Process**:

1. **Trigger CI/CD Pipeline**
   - Push tag triggers deployment workflow
   - GitHub Actions runs tests, builds, and deploys

2. **Railway Deployment (Backend)**
   ```bash
   # Automatic deployment on tag push
   # Or manual:
   railway up --service api
   ```

3. **Vercel Deployment (Frontend)**
   ```bash
   # Automatic deployment on tag push
   # Or manual:
   vercel --prod
   ```

4. **Database Migrations**
   ```bash
   # Run migrations (usually automatic in Railway)
   cd packages/database
   npx prisma migrate deploy
   ```

5. **Monitor Deployment**
   - Watch deployment logs
   - Check health endpoints
   - Monitor error rates (Sentry)

---

### 7️⃣ VERIFY - Post-Deployment Checks

**Objective**: Ensure release deployed successfully

**Health Checks**:

- [ ] **API Health**
  ```bash
  curl https://api.yourdomain.com/health
  # Expected: { "status": "ok", "database": "up", "redis": "up" }
  ```

- [ ] **Frontend Accessible**
  ```bash
  curl -I https://yourdomain.com
  # Expected: 200 OK
  ```

- [ ] **Version Endpoint**
  ```bash
  curl https://api.yourdomain.com/version
  # Expected: { "version": "1.2.0" }
  ```

**Smoke Tests**:

- [ ] User authentication works
- [ ] Campaign creation works
- [ ] Dashboard loads
- [ ] Analytics display correctly
- [ ] No JavaScript errors in console
- [ ] No 500 errors in logs

**Monitoring**:

- [ ] Check error rates (should not spike)
- [ ] Check response times (should not degrade)
- [ ] Check memory usage (should be stable)
- [ ] Check database connections

---

### 8️⃣ COMMUNICATE - Announce Release

**Objective**: Notify stakeholders of new release

**Release Announcement Channels**:

1. **GitHub Release**
   - Go to https://github.com/org/repo/releases
   - Click "Draft a new release"
   - Select tag: `v1.2.0`
   - Title: `Release v1.2.0`
   - Description: Copy from CHANGELOG
   - Attach release artifacts (if any)
   - Publish release

2. **Team Slack**
   ```
   🚀 Release v1.2.0 is now live!

   ✨ New Features:
   - Multi-channel campaign orchestration
   - A/B testing for offers
   - Real-time analytics dashboard

   🐛 Bug Fixes:
   - Fixed campaign creation issues
   - Fixed memory leaks

   📖 Full changelog: https://github.com/org/repo/releases/tag/v1.2.0
   ```

3. **User Documentation**
   - Update docs with new features
   - Add migration guides (if breaking changes)
   - Update API documentation

4. **Email (for major releases)**
   - Send to users/customers
   - Highlight key features
   - Link to documentation

---

### 9️⃣ MONITOR - Post-Release Monitoring

**Objective**: Watch for issues in first 24-48 hours

**Monitoring Checklist**:

- [ ] **Error Rates** (Sentry)
  - Should remain stable
  - Investigate any spikes

- [ ] **Performance Metrics**
  - Response times
  - Database query times
  - API latency

- [ ] **User Feedback**
  - Support tickets
  - User reports
  - Social media mentions

- [ ] **System Resources**
  - CPU usage
  - Memory usage
  - Database connections
  - Redis memory

**Alert Thresholds**:
- Error rate > 1%: Investigate
- Response time > 2x baseline: Investigate
- Memory usage > 80%: Scale up

---

### 🔟 DOCUMENT - Update Context

**Objective**: Record release for future reference

**Update Files**:

- [ ] **claude/context/release.summary.md**
  ```markdown
  # Latest Release: v1.2.0

  Released: 2025-11-15

  ## Key Changes
  - Multi-channel orchestration
  - A/B testing
  - Real-time analytics

  ## Lessons Learned
  - Migration process smooth
  - Memory optimization needed for analytics
  - Users love real-time features

  ## Next Release (v1.3.0)
  - Planned for 2025-12-01
  - Focus: Mobile responsiveness
  ```

- [ ] **Update Skills** (if new patterns)
  - Document new patterns in relevant skill modules
  - Update best practices

---

## Rollback Procedure

### When to Rollback
- Critical bugs in production
- Performance severely degraded
- Data integrity issues
- Security vulnerabilities introduced

### Rollback Steps

1. **Assess Situation**
   - Severity of issue
   - Impact on users
   - Can it be hotfixed quickly?

2. **Decision: Hotfix vs Rollback**
   - **Hotfix**: If fix is simple and can be deployed in < 30 min
   - **Rollback**: If complex or impact is severe

3. **Execute Rollback**
   ```bash
   # Railway
   railway rollback --service api

   # Vercel
   vercel rollback

   # Or redeploy previous tag
   git checkout v1.1.0
   railway up --service api
   ```

4. **Database Rollback** (if needed - DANGEROUS!)
   ```bash
   # Only if schema changes broke things
   cd packages/database
   npx prisma migrate resolve --rolled-back <migration-name>
   ```

5. **Verify Rollback**
   - Check health endpoints
   - Run smoke tests
   - Monitor errors

6. **Communicate**
   - Notify team
   - Update status page (if public)
   - Post-mortem after

---

## Release Checklist

Print and check for each release:

### Pre-Release
- [ ] All planned features merged
- [ ] All tests passing
- [ ] No TypeScript errors
- [ ] No linting errors
- [ ] Build succeeds
- [ ] Dependencies up to date
- [ ] Security vulnerabilities fixed
- [ ] Staging tested

### Versioning
- [ ] Version bumped in package.json files
- [ ] CHANGELOG.md updated
- [ ] Git tag created with annotation
- [ ] Tag pushed to remote

### Deployment
- [ ] Production build created
- [ ] Deployed to production (Railway + Vercel)
- [ ] Database migrations run
- [ ] Health checks pass
- [ ] Smoke tests pass

### Communication
- [ ] GitHub release created
- [ ] Team notified (Slack)
- [ ] Documentation updated
- [ ] Release notes published

### Post-Release
- [ ] Monitoring setup for 24-48 hours
- [ ] Error rates normal
- [ ] Performance metrics normal
- [ ] User feedback reviewed
- [ ] Context summaries updated

---

## Emergency Release (Hotfix)

For critical production issues:

1. **Verify Severity**: Confirms need for emergency release
2. **Create Hotfix Branch**: `git checkout -b hotfix/v1.2.1`
3. **Apply Minimal Fix**: Only fix the critical issue
4. **Test Quickly**: Run tests, manual verification
5. **Bump Patch Version**: `npm version patch`
6. **Deploy Immediately**: Don't wait for full release process
7. **Monitor Closely**: Watch for 1-2 hours
8. **Document**: Update CHANGELOG after the fact

---

**Generated with Claude Code** | Last updated: 2025-11-07
