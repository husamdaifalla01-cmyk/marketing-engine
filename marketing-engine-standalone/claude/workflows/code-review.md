# Code Review Workflow

**Version**: 1.0.0
**Purpose**: Automated and manual code review checklist
**Last Updated**: 2025-11-07

---

## Purpose of Code Review

Code review ensures:
- ✅ **Quality**: Code meets standards
- ✅ **Correctness**: Logic is sound
- ✅ **Security**: No vulnerabilities introduced
- ✅ **Maintainability**: Code is readable and documented
- ✅ **Knowledge Sharing**: Team learns from each other
- ✅ **Consistency**: Follows project patterns

---

## Review Types

### 1. Self-Review
**When**: Before creating PR
**Who**: Original author
**Goal**: Catch obvious issues before others review

### 2. Peer Review
**When**: PR created
**Who**: Team member(s)
**Goal**: Verify correctness and quality

### 3. Automated Review
**When**: PR created or updated
**Who**: CI/CD pipeline
**Goal**: Catch issues tools can detect

---

## Workflow Steps

### 1️⃣ AUTOMATED - CI/CD Checks

**Objective**: Let tools catch what they can

**Automated Checks** (runs on every PR):

- [ ] **Type Checking**
  ```bash
  npm run type-check
  ```
  - No TypeScript errors
  - Strict mode compliance

- [ ] **Linting**
  ```bash
  npm run lint
  ```
  - ESLint rules pass
  - Code style consistent
  - No console.log in production code

- [ ] **Tests**
  ```bash
  npm run test
  ```
  - All tests pass
  - Coverage ≥ 90%
  - No flaky tests

- [ ] **Build**
  ```bash
  npm run build:all
  ```
  - Production build succeeds
  - No build warnings

- [ ] **Security Scan**
  ```bash
  npm audit
  ```
  - No critical vulnerabilities
  - High/medium vulns documented

**If Any Automated Check Fails**:
- ❌ PR cannot be merged
- Author must fix issues
- Re-run checks

---

### 2️⃣ SELF-REVIEW - Author Review

**Objective**: Catch issues before peer review

**Self-Review Checklist**:

**Code Quality**:
- [ ] Code is clean and readable
- [ ] No commented-out code
- [ ] No debug statements (console.log, debugger)
- [ ] No hardcoded values that should be config
- [ ] No TODO comments without issue number
- [ ] Functions are small and focused (< 50 lines)
- [ ] Variables/functions have descriptive names

**Functionality**:
- [ ] Code does what it's supposed to do
- [ ] Edge cases handled
- [ ] Error handling in place
- [ ] Input validation on all endpoints
- [ ] Loading states handled (frontend)
- [ ] Empty states handled (frontend)

**Testing**:
- [ ] Unit tests for all new functions
- [ ] Integration tests for API endpoints
- [ ] Component tests for UI
- [ ] Tests cover edge cases
- [ ] Mock external dependencies
- [ ] Tests are not flaky

**Documentation**:
- [ ] JSDoc for complex functions
- [ ] README updated (if needed)
- [ ] API docs updated (if API changes)
- [ ] CHANGELOG updated (if user-facing)

**Security**:
- [ ] No secrets in code
- [ ] SQL injection prevented (using Prisma)
- [ ] XSS prevention in place
- [ ] CSRF protection for forms
- [ ] Authentication/authorization checked
- [ ] Rate limiting on public endpoints

**Performance**:
- [ ] No N+1 queries
- [ ] Database queries optimized
- [ ] Indexes used appropriately
- [ ] Pagination for large datasets
- [ ] Images optimized (if applicable)

**Git Hygiene**:
- [ ] Commit messages are semantic
- [ ] No merge commits (rebase if needed)
- [ ] No unrelated changes
- [ ] Branch is up to date with main

---

### 3️⃣ PEER REVIEW - Team Review

**Objective**: Get fresh eyes on the code

**Review Areas**:

### Architecture & Design
- [ ] **Follows existing patterns**
  - Similar to other modules?
  - Uses DDD layers correctly?
  - Dependency injection used?

- [ ] **Appropriate abstractions**
  - Not over-engineered
  - Not under-engineered
  - Right level of abstraction

- [ ] **Single Responsibility**
  - Each class/function does one thing
  - No god classes or god functions

### Code Quality
- [ ] **Readability**
  - Code tells a story
  - Easy to understand
  - Minimal comments needed

- [ ] **Naming**
  - Variables describe content
  - Functions describe action
  - Classes describe entity

- [ ] **Complexity**
  - Not too complex
  - Cyclomatic complexity reasonable
  - No deep nesting (max 3 levels)

### Correctness
- [ ] **Logic is sound**
  - Algorithm correct
  - Conditions correct
  - Edge cases handled

- [ ] **Data handling**
  - Types are correct
  - Nulls handled
  - Defaults make sense

### Testing
- [ ] **Adequate coverage**
  - New code tested
  - ≥90% coverage
  - Important paths covered

- [ ] **Quality tests**
  - Tests test behavior, not implementation
  - Tests are clear
  - Tests are maintainable

### Security
- [ ] **No vulnerabilities**
  - OWASP top 10 considered
  - Authentication/authorization correct
  - Input validation thorough

- [ ] **Data protection**
  - No PII logged
  - Sensitive data encrypted
  - Secrets in environment variables

### Performance
- [ ] **No obvious bottlenecks**
  - Database queries efficient
  - No blocking operations on main thread
  - Caching used appropriately

- [ ] **Scalability**
  - Will it scale?
  - Resource usage reasonable

### Documentation
- [ ] **Code is self-documenting**
  - Good naming
  - Clear structure
  - Minimal comments needed

- [ ] **Complex logic explained**
  - Why, not what
  - Edge cases documented
  - Assumptions stated

---

### 4️⃣ FEEDBACK - Provide Constructive Comments

**Objective**: Help author improve code

**Comment Categories**:

**🔴 Must Fix (Blocking)**:
- Security vulnerabilities
- Bugs or incorrect logic
- Breaking changes without migration
- Test failures
- Build failures

**🟡 Should Fix (Non-blocking but important)**:
- Code quality issues
- Missing tests
- Performance concerns
- Unclear naming

**🟢 Nice to Have (Suggestions)**:
- Refactoring opportunities
- Alternative approaches
- Style preferences

**💡 Learning Opportunity**:
- Teach a better pattern
- Share knowledge
- Point to resources

**❓ Question**:
- Clarify intent
- Understand approach
- Discuss alternatives

**Comment Template**:
```markdown
## [Category] Description

**Issue**: [What's the problem]

**Why**: [Why it's a problem]

**Suggestion**: [How to fix]

**Example**:
```code
// Your suggested fix
```

**References**: [Link to docs/examples]
```

**Good Comment Examples**:

```markdown
🔴 SQL Injection Risk

**Issue**: User input is directly interpolated into SQL query

**Why**: Attackers can inject malicious SQL

**Suggestion**: Use Prisma's parameterized queries

**Example**:
```typescript
// ❌ Bad
await prisma.$queryRaw(`SELECT * FROM users WHERE id = ${userId}`);

// ✅ Good
await prisma.user.findUnique({ where: { id: userId } });
```
```

```markdown
🟡 Missing Error Handling

**Issue**: API call doesn't handle errors

**Why**: Will crash if API is down

**Suggestion**: Wrap in try/catch and return error state

**Example**:
```typescript
try {
  const data = await fetchData();
  return { data, error: null };
} catch (error) {
  logger.error('Fetch failed', error);
  return { data: null, error: 'Failed to fetch data' };
}
```
```

```markdown
💡 Consider Using React Query

**Issue**: Manual loading/error state management

**Why**: React Query handles this automatically

**Suggestion**: Consider using useQuery hook

**Example**:
```typescript
const { data, isLoading, error } = useQuery({
  queryKey: ['campaigns'],
  queryFn: getCampaigns,
});
```

**References**: https://tanstack.com/query/latest
```

---

### 5️⃣ RESPOND - Author Responds to Feedback

**Objective**: Address all review comments

**Response Options**:

**1. Fix and Push**
- Make requested change
- Push new commit
- Resolve conversation

**2. Explain Why Not**
- Provide reasoning
- Offer alternative
- Discuss with reviewer

**3. Create Follow-up Issue**
- If fix is large
- If not urgent
- Document for later

**Response Etiquette**:
- ✅ Thank reviewer
- ✅ Ask questions if unclear
- ✅ Explain decisions
- ✅ Be open to feedback
- ❌ Defensive
- ❌ Dismissive
- ❌ Argumentative

**Example Responses**:

```markdown
> 🟡 Consider extracting this to a separate function

Good point! I've extracted it to `validateCampaignDates()`. Thanks!
```

```markdown
> 💡 Could use array.map() instead of forEach

Great suggestion, but I need the side effects here. forEach is more semantic for this use case. What do you think?
```

```markdown
> 🔴 Missing null check

You're absolutely right. Fixed in commit abc123. Also added a test for this case.
```

---

### 6️⃣ APPROVE - Final Approval

**Objective**: Ensure PR is ready to merge

**Approval Criteria**:

- [ ] All automated checks pass
- [ ] All blocking comments addressed
- [ ] Code quality meets standards
- [ ] Tests adequate
- [ ] Documentation complete
- [ ] No security concerns
- [ ] Performance acceptable

**Approval States**:

**✅ Approve**:
- Ready to merge
- All concerns addressed
- Meets all criteria

**💬 Comment**:
- Feedback provided
- Not ready to approve yet
- Waiting for changes

**❌ Request Changes**:
- Blocking issues found
- Must be fixed before merge
- Re-review needed

---

### 7️⃣ MERGE - Integrate Changes

**Objective**: Merge approved PR

**Pre-Merge Checklist**:
- [ ] All reviews approved
- [ ] All checks pass
- [ ] Branch up to date with main
- [ ] No merge conflicts
- [ ] Squash commits (if needed)

**Merge Strategies**:

**Squash and Merge** (Recommended):
- Combines all commits into one
- Clean git history
- Easier to revert

**Merge Commit**:
- Preserves all commits
- Full history
- More verbose log

**Rebase and Merge**:
- Linear history
- No merge commits
- Rewrites history

**Post-Merge**:
- [ ] Delete feature branch
- [ ] Close related issues
- [ ] Update project board
- [ ] Deploy to staging (automatic)

---

## Review Timing

### How Long Should Review Take?

**Small PR** (< 100 lines):
- Self-review: 5-10 minutes
- Peer review: 10-15 minutes
- Total: 15-25 minutes

**Medium PR** (100-500 lines):
- Self-review: 15-30 minutes
- Peer review: 30-45 minutes
- Total: 45-75 minutes

**Large PR** (> 500 lines):
- Self-review: 30-60 minutes
- Peer review: 60-120 minutes
- Consider breaking into smaller PRs

**When to Review**:
- Within 24 hours of PR creation
- Prioritize blocking PRs
- Block time for reviews daily

---

## Common Review Pitfalls

### As Author
- ❌ **Too large**: Break into smaller PRs
- ❌ **No description**: Explain what and why
- ❌ **Defensive**: Be open to feedback
- ❌ **Rushed**: Take time to self-review

### As Reviewer
- ❌ **Nitpicky**: Focus on important issues
- ❌ **Vague**: Be specific in feedback
- ❌ **Harsh**: Be kind and constructive
- ❌ **Rubber stamp**: Actually review, don't just approve

---

## Review Checklist Template

Copy this for each PR review:

```markdown
## Code Review Checklist

### Automated
- [ ] Tests pass
- [ ] Type check passes
- [ ] Lint passes
- [ ] Build succeeds

### Functionality
- [ ] Code works as intended
- [ ] Edge cases handled
- [ ] Error handling in place

### Code Quality
- [ ] Readable and maintainable
- [ ] Follows existing patterns
- [ ] No code smells

### Testing
- [ ] Adequate test coverage (≥90%)
- [ ] Tests are clear and maintainable
- [ ] Edge cases tested

### Security
- [ ] No vulnerabilities
- [ ] Input validated
- [ ] Auth/authz correct

### Performance
- [ ] No obvious bottlenecks
- [ ] Database queries optimized
- [ ] Scalable

### Documentation
- [ ] Code is self-documenting
- [ ] Complex logic explained
- [ ] API docs updated (if needed)

### Overall
- [ ] Approve / Request Changes / Comment
```

---

## Automated Review Tools

### Tools to Use
- **ESLint**: Code style and common errors
- **TypeScript**: Type safety
- **Prettier**: Code formatting
- **Jest**: Test coverage
- **CodeQL**: Security scanning (GitHub)
- **Codecov**: Coverage reports
- **SonarQube**: Code quality metrics (optional)

### What Tools Can't Catch
- Business logic errors
- Poor architecture decisions
- Unclear naming
- Missing edge case handling
- Performance issues
- UX problems

**That's why human review is essential!**

---

**Generated with Claude Code** | Last updated: 2025-11-07
