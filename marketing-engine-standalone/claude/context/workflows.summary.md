# Workflows Index Summary

**Purpose**: Quick reference index of all workflow definitions
**Last Updated**: 2025-11-07
**Total Workflows**: 5

---

## Workflows Quick Reference Table

| Workflow | Size | Steps | Use When | Typical Duration |
|----------|------|-------|----------|------------------|
| `feature-dev.md` | 3.2 KB | 7 steps | New features | 2-8 hours |
| `bug-fix.md` | 2.8 KB | 8 steps | Fixing defects | 30 min - 4 hours |
| `release.md` | 3.0 KB | 10 steps | Versioning & deploying | 1-2 hours |
| `refactor.md` | 2.6 KB | 8 steps | Improving code | 1-4 hours |
| `code-review.md` | 2.9 KB | 7 steps | Reviewing PRs | 15-60 min |

---

## Workflow Selection Decision Tree

```
What are you doing?

├─ Adding new functionality?
│  └─ Use: feature-dev.md
│
├─ Something broken/not working?
│  └─ Use: bug-fix.md
│
├─ Ready to deploy new version?
│  └─ Use: release.md
│
├─ Code works but could be better?
│  └─ Use: refactor.md
│
└─ Reviewing someone's PR?
   └─ Use: code-review.md
```

---

## 1. Feature Development Workflow

**File**: `/claude/workflows/feature-dev.md`

**Purpose**: Standard process for implementing new features

**Steps**:
1. **SCAN** - Understand requirements, gather context
2. **PLAN** - Design architecture, create todo list
3. **EXECUTE** - Write code (backend → frontend order)
4. **VALIDATE** - Run tests (≥90% coverage)
5. **DOCUMENT** - Update docs, add comments
6. **COMMIT** - Create semantic commit
7. **DEPLOY** - Create PR, merge, deploy to staging

**Key Points**:
- Always create todo list for multi-step features
- Follow DDD layers: Controller → Service → Repository
- Write tests as you code
- Update skills if new patterns emerge

**Typical Commits**: `feat(scope): description`

**Use When**:
- User requests new feature
- Adding new module/service
- Expanding existing capabilities
- Implementing integrations

---

## 2. Bug Fix Workflow

**File**: `/claude/workflows/bug-fix.md`

**Purpose**: Systematic approach to fixing defects

**Steps**:
1. **REPRODUCE** - Confirm bug exists, document steps
2. **ISOLATE** - Find root cause, check recent changes
3. **TEST** - Write failing test that reproduces bug
4. **FIX** - Implement minimal fix
5. **VERIFY** - Ensure test passes, all tests still pass
6. **DOCUMENT** - Explain root cause and fix
7. **COMMIT** - Create fix commit
8. **DEPLOY** - Merge and deploy (hotfix if critical)

**Severity Levels**:
- **P0 (Critical)**: Production outage → Hotfix immediately
- **P1 (High)**: Major feature broken → Fix within 24h
- **P2 (Medium)**: Minor feature → Fix within 1 week
- **P3 (Low)**: Cosmetic → Fix when convenient

**Key Points**:
- Always write test that reproduces bug first
- Minimal fix - don't refactor in bug fix PR
- Document root cause for future reference

**Typical Commits**: `fix(scope): description`

**Use When**:
- User reports bug
- Tests failing
- Production errors
- Unexpected behavior

---

## 3. Release Workflow

**File**: `/claude/workflows/release.md`

**Purpose**: Version bumping and deployment process

**Steps**:
1. **PREPARE** - Ensure all tests pass, staging tested
2. **VERSION** - Bump version numbers (SemVer)
3. **CHANGELOG** - Update CHANGELOG.md with all changes
4. **TAG** - Create annotated git tag
5. **BUILD** - Build production artifacts
6. **DEPLOY** - Deploy to production (Railway + Vercel)
7. **VERIFY** - Health checks, smoke tests
8. **COMMUNICATE** - Announce release, update docs
9. **MONITOR** - Watch for issues (24-48 hours)
10. **DOCUMENT** - Update release context summary

**Versioning (SemVer)**:
- **PATCH** (x.x.1): Bug fixes only
- **MINOR** (x.1.0): New features, backwards-compatible
- **MAJOR** (2.0.0): Breaking changes

**Key Points**:
- Always test in staging first
- Run full test suite before release
- Update CHANGELOG with user-facing changes
- Monitor closely after deployment

**Typical Tags**: `v1.2.3`

**Use When**:
- Ready to deploy new version
- Accumulated features/fixes ready
- Regular release cycle (every 2-4 weeks)

---

## 4. Refactoring Workflow

**File**: `/claude/workflows/refactor.md`

**Purpose**: Improve code quality without changing behavior

**Steps**:
1. **IDENTIFY** - Find code that needs improvement
2. **ENSURE TESTS** - Verify test coverage exists
3. **PLAN** - Design better structure
4. **REFACTOR** - Make small, incremental changes
5. **TEST** - Verify behavior unchanged
6. **REVIEW** - Self-review before commit
7. **COMMIT** - Create refactor commit
8. **DOCUMENT** - Update skills if new pattern

**Code Smells to Refactor**:
- Duplication
- Long functions (> 50 lines)
- Large classes (multiple responsibilities)
- Long parameter lists (> 4 params)
- Deep nesting
- Magic numbers/strings
- Dead code

**Refactoring Patterns**:
- Extract function
- Extract service/class
- Rename for clarity
- Replace conditionals with polymorphism
- Introduce parameter object

**Key Points**:
- Never refactor without tests!
- Small steps, test after each
- Commit frequently
- No behavior changes

**Typical Commits**: `refactor(scope): description`

**Use When**:
- Code is hard to understand
- Duplication exists
- Before adding feature (clean up area first)
- After understanding code

---

## 5. Code Review Workflow

**File**: `/claude/workflows/code-review.md`

**Purpose**: Quality assurance for pull requests

**Steps**:
1. **AUTOMATED** - CI/CD checks (tests, lint, build)
2. **SELF-REVIEW** - Author reviews own code
3. **PEER REVIEW** - Team member reviews
4. **FEEDBACK** - Provide constructive comments
5. **RESPOND** - Author addresses feedback
6. **APPROVE** - Final approval when ready
7. **MERGE** - Integrate into main branch

**Review Categories**:
- 🔴 **Must Fix** (Blocking): Security, bugs, test failures
- 🟡 **Should Fix** (Important): Code quality, performance
- 🟢 **Nice to Have** (Suggestions): Refactoring, alternatives
- 💡 **Learning**: Teaching opportunities
- ❓ **Question**: Clarifications

**Key Review Areas**:
- Architecture & design
- Code quality & readability
- Correctness & logic
- Testing adequacy
- Security vulnerabilities
- Performance concerns
- Documentation completeness

**Review Time Estimates**:
- Small PR (< 100 lines): 15-25 min
- Medium PR (100-500 lines): 45-75 min
- Large PR (> 500 lines): 1-2 hours (consider breaking up)

**Key Points**:
- Automated checks must pass first
- Be constructive, not critical
- Focus on important issues
- Explain the "why" behind feedback

**Use When**:
- PR created (peer review)
- Before creating PR (self-review)
- Automated review (CI/CD)

---

## Workflow Combinations

Some tasks require multiple workflows:

**Feature + Review**:
1. Use `feature-dev.md` to build feature
2. Use `code-review.md` (self-review) before creating PR
3. Team uses `code-review.md` (peer review)

**Bug Fix + Hotfix**:
1. Use `bug-fix.md` to fix critical bug
2. Use `release.md` (emergency release section) to hotfix

**Refactor + Feature**:
1. Use `refactor.md` to clean up area first
2. Use `feature-dev.md` to add feature to cleaned code

---

## Common Workflow Patterns

### Full Feature Cycle
```
1. feature-dev.md (build feature)
2. code-review.md (self-review)
3. code-review.md (peer review)
4. feature-dev.md (address feedback)
5. release.md (when ready to deploy)
```

### Bug Fix Cycle
```
1. bug-fix.md (fix the bug)
2. code-review.md (quick review)
3. release.md (deploy - or hotfix if critical)
```

### Refactoring Cycle
```
1. refactor.md (improve code)
2. code-review.md (ensure no behavior change)
3. Commit to main (or PR if large)
```

---

## Workflow Metrics

Track these to improve processes:

**Feature Development**:
- Average time from SCAN to DEPLOY
- Test coverage achieved
- Number of review iterations
- Bugs found post-deployment

**Bug Fixes**:
- Time to reproduce
- Time to fix
- Recurrence rate
- Severity distribution

**Releases**:
- Release frequency
- Issues per release
- Rollback rate
- Time to production

**Code Reviews**:
- Average review time
- Comments per PR
- Approval rate
- Change request rate

---

## Workflow Updates

Update workflows when:
- Process improvements discovered
- Pain points identified
- Team feedback received
- Tools/platforms change

**Keep workflows ≤ 3 KB each for quick loading**

---

## Quick Workflow Commands

```bash
# Feature Development
git checkout -b feature/my-feature
# ... develop ...
git commit -m "feat(scope): description"
git push origin feature/my-feature

# Bug Fix
git checkout -b fix/bug-description
# ... fix ...
git commit -m "fix(scope): description"

# Hotfix
git checkout -b hotfix/v1.0.1 v1.0.0
# ... emergency fix ...
git tag v1.0.1
git push origin main --tags

# Release
npm version minor  # or patch, major
git push origin main --tags
# CI/CD deploys automatically

# Refactor
git checkout -b refactor/improve-service
# ... refactor ...
git commit -m "refactor(scope): description"
```

---

**Generated with Claude Code** | Last updated: 2025-11-07
