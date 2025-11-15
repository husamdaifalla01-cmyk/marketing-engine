# Bug Fix Workflow

**Version**: 1.0.0
**Purpose**: Standard workflow for fixing defects and issues
**Last Updated**: 2025-11-07

---

## Trigger Conditions

This workflow applies when:
- User reports a bug or defect
- Automated tests are failing
- Production errors detected
- Unexpected behavior observed
- Security vulnerabilities discovered

---

## Bug Severity Classification

### Critical (P0) - Fix Immediately
- Production outage or major functionality broken
- Security vulnerability
- Data loss or corruption
- Affects all users

### High (P1) - Fix within 24 hours
- Major feature not working
- Significant user impact
- Workaround exists but difficult

### Medium (P2) - Fix within 1 week
- Minor feature not working
- Affects subset of users
- Easy workaround available

### Low (P3) - Fix when convenient
- Cosmetic issues
- Minor UX problems
- Edge case scenarios

---

## Workflow Steps

### 1️⃣ REPRODUCE - Confirm the Bug

**Objective**: Verify the bug exists and understand how to trigger it

**Actions**:
- [ ] **Read bug report carefully**
  - What is the expected behavior?
  - What is the actual behavior?
  - What are the steps to reproduce?
  - What environment (browser, device, OS)?

- [ ] **Attempt to reproduce locally**
  ```bash
  # Set up local environment matching bug report
  git checkout main
  git pull
  npm install
  npm run dev:all
  ```

- [ ] **Document reproduction steps**
  - Exact steps to trigger the bug
  - Required data or configuration
  - Environment details

- [ ] **Gather diagnostic information**
  - Error messages
  - Stack traces
  - Network requests (if frontend)
  - Database state (if backend)
  - Logs from production (if available)

**If Cannot Reproduce**:
- Ask for more details from reporter
- Try different environments
- Check if already fixed in newer version
- Document inability to reproduce

---

### 2️⃣ ISOLATE - Identify Root Cause

**Objective**: Find the exact source of the bug

**Investigation Techniques**:

1. **Review Recent Changes**
   ```bash
   # Check recent commits that might have introduced the bug
   git log --oneline --since="2 weeks ago"
   git log --grep="<related-feature>"
   ```

2. **Binary Search** (if unsure when introduced)
   ```bash
   git bisect start
   git bisect bad  # Current version has the bug
   git bisect good <commit-hash>  # Known good version
   # Test each commit git bisect suggests
   git bisect reset  # When done
   ```

3. **Add Debug Logging**
   ```typescript
   // Backend
   this.logger.debug('Variable state:', { variable });

   // Frontend
   console.log('[DEBUG]', { variable });
   ```

4. **Check Related Code**
   - Services that interact with buggy code
   - Database queries
   - External API calls
   - Event handlers

5. **Review Error Logs**
   - Check Sentry for stack traces
   - Check application logs
   - Check database logs

**Root Cause Analysis**:
- What code is causing the issue?
- Why is it happening?
- What assumption was incorrect?
- Are there similar bugs elsewhere?

---

### 3️⃣ TEST - Write Failing Test

**Objective**: Create a test that reproduces the bug

**Why Write Test First?**
- Proves you understand the bug
- Ensures fix actually works
- Prevents regression in future
- Documents expected behavior

**Test Examples**:

**Backend Unit Test**:
```typescript
describe('CampaignService', () => {
  it('should handle null description gracefully', async () => {
    const dto = {
      name: 'Test Campaign',
      description: null,  // This triggers the bug
      startDate: new Date(),
      endDate: new Date(),
    };

    // This should NOT throw an error
    const result = await service.create(dto, 'user-123');

    expect(result).toBeDefined();
    expect(result.description).toBeNull();
  });
});
```

**Frontend Component Test**:
```typescript
it('should display empty state when no campaigns exist', () => {
  render(<CampaignList campaigns={[]} />);

  expect(screen.getByText(/no campaigns found/i)).toBeInTheDocument();
  expect(screen.queryByRole('list')).not.toBeInTheDocument();
});
```

**Run Test to Confirm It Fails**:
```bash
npm run test -- <test-file>
```

---

### 4️⃣ FIX - Patch the Code

**Objective**: Implement the minimal fix that resolves the bug

**Fix Principles**:
- ✅ **Minimal Change**: Fix only what's broken
- ✅ **Don't Refactor**: Save refactoring for separate PR
- ✅ **Preserve Behavior**: Don't change unrelated functionality
- ✅ **Add Guards**: Add null checks, validation, error handling
- ✅ **Follow Patterns**: Use existing error handling patterns

**Common Fix Patterns**:

**Null/Undefined Handling**:
```typescript
// Before (buggy)
const name = user.profile.name;

// After (fixed)
const name = user?.profile?.name ?? 'Anonymous';
```

**Error Handling**:
```typescript
// Before (buggy)
const data = await fetchData();

// After (fixed)
try {
  const data = await fetchData();
} catch (error) {
  this.logger.error('Failed to fetch data', error);
  throw new InternalServerErrorException('Data fetch failed');
}
```

**Validation**:
```typescript
// Before (buggy)
async create(dto: CreateDto) {
  return this.prisma.create({ data: dto });
}

// After (fixed)
async create(dto: CreateDto) {
  if (!dto.name || dto.name.trim().length === 0) {
    throw new BadRequestException('Name is required');
  }
  return this.prisma.create({ data: dto });
}
```

**Async Race Condition**:
```typescript
// Before (buggy)
onClick={async () => {
  await action1();
  await action2();  // Might run when component unmounted
}}

// After (fixed)
const isMounted = useRef(true);
useEffect(() => () => { isMounted.current = false; }, []);

onClick={async () => {
  await action1();
  if (!isMounted.current) return;
  await action2();
}}
```

---

### 5️⃣ VERIFY - Test the Fix

**Objective**: Confirm the fix works and doesn't break anything

**Verification Checklist**:

- [ ] **Failing test now passes**
  ```bash
  npm run test -- <test-file>
  ```

- [ ] **Manual reproduction no longer works**
  - Follow exact steps from reproduction
  - Verify expected behavior

- [ ] **All existing tests still pass**
  ```bash
  npm run test
  ```

- [ ] **No new TypeScript errors**
  ```bash
  npm run type-check
  ```

- [ ] **No new linting errors**
  ```bash
  npm run lint
  ```

- [ ] **Related functionality still works**
  - Test features that use the same code
  - Test edge cases

- [ ] **Performance not degraded**
  - Check if fix adds overhead
  - Profile if needed

---

### 6️⃣ DOCUMENT - Explain the Fix

**Objective**: Document root cause and prevention

**Documentation Checklist**:

- [ ] **Add code comment** (if logic is non-obvious)
  ```typescript
  // Fix for bug #123: Handle null description
  // Campaign description is optional, so null should be allowed
  if (dto.description === null) {
    dto.description = undefined;  // Prisma prefers undefined over null
  }
  ```

- [ ] **Update issue/ticket**
  - Root cause analysis
  - How it was fixed
  - Testing performed

- [ ] **Add to CHANGELOG** (for user-facing bugs)
  ```markdown
  ### Fixed
  - Campaign creation now handles null descriptions correctly (#123)
  ```

- [ ] **Update documentation** (if behavior changed)
  - API documentation
  - User guides
  - README

- [ ] **Create follow-up tasks** (if needed)
  - Similar bugs in other modules
  - Refactoring to prevent recurrence
  - Additional tests needed

---

### 7️⃣ COMMIT - Create Fix Commit

**Objective**: Create semantic commit for the fix

**Commit Message Format**:
```bash
git commit -m "fix(scope): description

Root Cause:
[Explain what caused the bug]

Fix:
[Explain how the fix works]

Testing:
- Added test that reproduces the bug
- Verified fix resolves the issue
- All existing tests pass

Closes #issue-number

🤖 Generated with Claude Code

Co-Authored-By: Claude <noreply@anthropic.com>"
```

**Example**:
```
fix(campaign): handle null description in campaign creation

Root Cause:
Campaign creation failed when description was explicitly set to null
because Prisma client expected undefined for optional fields.

Fix:
- Convert null to undefined before passing to Prisma
- Add validation to CreateCampaignDto to accept null
- Update tests to cover null description scenario

Testing:
- Added unit test with null description (previously failing)
- Verified campaign creation works with null, undefined, and string
- All existing tests pass

Closes #456

🤖 Generated with Claude Code

Co-Authored-By: Claude <noreply@anthropic.com>
```

---

### 8️⃣ DEPLOY - Release the Fix

**Objective**: Get fix to production quickly and safely

**Deployment Strategy Based on Severity**:

**Critical (P0)**:
1. Create hotfix branch from production
   ```bash
   git checkout -b hotfix/critical-bug-fix
   ```
2. Apply minimal fix
3. Test thoroughly but quickly
4. Deploy directly to production
5. Cherry-pick to main branch

**High/Medium/Low (P1-P3)**:
1. Create fix branch
   ```bash
   git checkout -b fix/bug-description
   ```
2. Push and create PR
3. Get quick review
4. Merge to main
5. Deploy via normal CI/CD

**Post-Deployment**:
- [ ] Monitor error rates (Sentry)
- [ ] Check health endpoints
- [ ] Verify fix in production
- [ ] Notify stakeholders
- [ ] Close related issues

---

## Hotfix Process (Critical Bugs Only)

### When to Use Hotfix
- Production is broken
- Critical security issue
- Data loss risk
- Can't wait for normal release cycle

### Hotfix Steps

1. **Create hotfix branch from production tag**
   ```bash
   git checkout -b hotfix/v1.0.1 v1.0.0
   ```

2. **Apply minimal fix**
   - Only fix the critical issue
   - No feature additions
   - No refactoring

3. **Test thoroughly**
   ```bash
   npm run test
   npm run build:all
   ```

4. **Bump patch version**
   - Update version in package.json
   - Create CHANGELOG entry

5. **Merge to main and production**
   ```bash
   git checkout main
   git merge hotfix/v1.0.1
   git tag v1.0.1
   git push origin main --tags
   ```

6. **Deploy immediately**
   ```bash
   railway up --service api
   ```

7. **Monitor closely**
   - Watch error rates
   - Check health endpoints
   - Verify fix works

---

## Prevention Strategies

### Prevent Similar Bugs

After fixing, consider:

- [ ] **Add validation** where it was missing
- [ ] **Add error handling** for edge cases
- [ ] **Add tests** for similar scenarios
- [ ] **Update type definitions** to prevent invalid states
- [ ] **Add linting rules** to catch pattern
- [ ] **Refactor** fragile code (separate PR)
- [ ] **Document** gotchas in skill modules

### Update Skills

If bug revealed a gap in knowledge:
- Update relevant skill module
- Add "Common Pitfalls" section
- Document the pattern to avoid

---

## Bug Fix Checklist

Use this checklist for every bug fix:

- [ ] Bug reproduced locally
- [ ] Root cause identified
- [ ] Failing test written
- [ ] Fix implemented (minimal change)
- [ ] Test now passes
- [ ] All existing tests pass
- [ ] Manual testing performed
- [ ] Code commented (if complex)
- [ ] Issue updated with root cause
- [ ] Semantic commit created
- [ ] PR created and reviewed (or hotfix if critical)
- [ ] Deployed and verified
- [ ] Stakeholders notified
- [ ] Prevention measures considered

---

## Common Bug Types & Solutions

### Null/Undefined Errors
**Symptom**: `Cannot read property 'x' of undefined`
**Solution**: Optional chaining `?.` and nullish coalescing `??`

### Async Race Conditions
**Symptom**: Stale data, actions on unmounted components
**Solution**: Cleanup in useEffect, AbortController for fetch

### Type Mismatches
**Symptom**: Runtime errors despite TypeScript
**Solution**: Runtime validation with Zod or class-validator

### Memory Leaks
**Symptom**: Performance degradation over time
**Solution**: Cleanup listeners, clear timers, unsubscribe

### API Errors Not Handled
**Symptom**: Unhandled promise rejections
**Solution**: try/catch, error boundaries, proper HTTP error handling

---

**Generated with Claude Code** | Last updated: 2025-11-07
