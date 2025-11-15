# Feature Development Workflow

**Version**: 1.0.0
**Purpose**: Standard workflow for developing new features
**Last Updated**: 2025-11-07

---

## Trigger Conditions

This workflow applies when:
- User requests a new feature
- Adding new functionality to existing modules
- Expanding capabilities of the platform
- Implementing new integrations

---

## Workflow Steps

### 1️⃣ SCAN - Understand Requirements

**Objective**: Gather context and understand the full scope

**Actions**:
- Read `/CLAUDE.md` for architecture overview
- Review relevant skill modules from `/docs/skills/`
- Understand existing code patterns in affected modules
- Identify dependencies and integration points
- Check if similar features exist

**Questions to Answer**:
- What problem does this feature solve?
- Which modules/services are affected?
- Are there existing patterns to follow?
- What are the technical constraints?
- What APIs or integrations are needed?

---

### 2️⃣ PLAN - Design the Solution

**Objective**: Create a comprehensive implementation plan

**Actions**:
- **Create Todo List**: Break down feature into discrete tasks using TodoWrite tool
- **Design Architecture**:
  - Database schema changes (if needed)
  - New services, controllers, or repositories
  - Frontend components and pages
  - API endpoints and contracts
- **Define Data Models**:
  - Prisma schema additions
  - TypeScript interfaces
  - DTOs for validation
- **Plan Testing Strategy**:
  - Unit tests to write
  - Integration tests needed
  - E2E test scenarios
- **Estimate Scope**: Time, complexity, and potential risks

**Deliverables**:
- Architecture diagram (mental model or documented)
- List of files to create/modify
- Database migration plan
- Test coverage plan
- Todo list with all tasks

---

### 3️⃣ EXECUTE - Implement the Feature

**Objective**: Write production-ready code following established patterns

**Backend Implementation Order**:
1. **Database Schema** (if needed)
   - Update `packages/database/prisma/schema.prisma`
   - Create migration: `npx prisma migrate dev --name <feature-name>`
   - Generate Prisma client: `npx prisma generate`

2. **DTOs** (Data Transfer Objects)
   - Create request/response DTOs in `apps/api/src/marketing/dto/`
   - Add validation decorators (class-validator)
   - Export from index.ts

3. **Entities/Interfaces**
   - Define TypeScript interfaces in `apps/api/src/marketing/interfaces/`
   - Add to shared types package if needed

4. **Repository** (if needed)
   - Create repository in service directory
   - Implement data access methods
   - Use Prisma client with proper error handling

5. **Service**
   - Create service in `apps/api/src/marketing/services/`
   - Implement business logic
   - Use dependency injection
   - Add error handling and logging
   - Emit events for cross-service communication

6. **Controller**
   - Create controller in `apps/api/src/marketing/controllers/`
   - Define routes and HTTP methods
   - Add authentication/authorization guards
   - Add Swagger/OpenAPI decorators
   - Wire up with service

7. **Queue Jobs** (if async processing needed)
   - Create job processor in `apps/api/src/marketing/jobs/`
   - Configure BullMQ queue
   - Add job scheduling logic

8. **Module Registration**
   - Update module imports/exports
   - Register new providers
   - Configure dependencies

**Frontend Implementation Order**:
1. **Types**
   - Add TypeScript interfaces in `apps/marketing-admin/src/types/`
   - Mirror backend DTOs for type safety

2. **API Client**
   - Add API functions in `apps/marketing-admin/src/lib/api/`
   - Use fetch or axios with proper error handling

3. **Components** (Atomic Design)
   - **Atoms**: Basic UI elements (buttons, inputs, badges)
   - **Molecules**: Simple components (form fields, cards)
   - **Organisms**: Complex components (forms, lists, modals)

4. **Pages**
   - Create page in `apps/marketing-admin/src/app/`
   - Use Server Components by default
   - Add Client Components where interactivity needed

5. **State Management** (if needed)
   - Create Zustand store in `apps/marketing-admin/src/lib/stores/`
   - Define state, actions, and selectors

6. **Forms** (if needed)
   - Use React Hook Form + Zod
   - Add validation schema
   - Implement submit handler

**Code Quality Standards**:
- ✅ Strict TypeScript typing (no `any`)
- ✅ Proper error handling
- ✅ Logging at appropriate levels
- ✅ Input validation on all endpoints
- ✅ Clean, readable code with comments for complex logic
- ✅ Follow existing naming conventions
- ✅ Use dependency injection
- ✅ Keep functions small and focused

---

### 4️⃣ VALIDATE - Test Thoroughly

**Objective**: Ensure feature works correctly and doesn't break existing functionality

**Testing Checklist**:

**Backend Tests**:
- [ ] **Unit Tests** for all services
  - Test happy path
  - Test error cases
  - Test edge cases
  - Mock external dependencies
  - Target: ≥90% coverage

- [ ] **Integration Tests** for controllers
  - Test API endpoints with Supertest
  - Test authentication/authorization
  - Test validation errors
  - Test database interactions

- [ ] **Run Test Suite**
  ```bash
  cd apps/api
  npm run test
  npm run test:cov  # Check coverage
  ```

**Frontend Tests**:
- [ ] **Component Tests**
  - Test rendering
  - Test user interactions
  - Test edge cases
  - Mock API calls with MSW

- [ ] **E2E Tests** (for critical flows)
  - Test complete user journey
  - Use Playwright

- [ ] **Run Test Suite**
  ```bash
  cd apps/marketing-admin
  npm run test
  npm run test:e2e
  ```

**Manual Testing**:
- [ ] Test in local development environment
- [ ] Test all user flows
- [ ] Test error states
- [ ] Test loading states
- [ ] Test with different data scenarios
- [ ] Test responsive design (mobile, tablet, desktop)

**Quality Checks**:
- [ ] **Type Check**: `npm run type-check`
- [ ] **Linting**: `npm run lint`
- [ ] **Build**: `npm run build:all`
- [ ] **Security**: `npm audit` (fix critical vulnerabilities)

---

### 5️⃣ DOCUMENT - Update Documentation

**Objective**: Ensure feature is well-documented for future reference

**Documentation Updates**:

- [ ] **API Documentation**
  - Swagger/OpenAPI annotations complete
  - Request/response examples
  - Error codes documented

- [ ] **Code Comments**
  - JSDoc for public methods
  - Inline comments for complex logic
  - TODO comments removed or addressed

- [ ] **Skills Update** (if new patterns)
  - Update relevant skill module in `/docs/skills/`
  - Add examples of new patterns
  - Document lessons learned

- [ ] **README/SETUP** (if needed)
  - Update setup instructions
  - Add new environment variables to `.env.example`
  - Document new dependencies

- [ ] **CHANGELOG** (for significant features)
  - Add entry under "Unreleased" section
  - Describe feature from user perspective

---

### 6️⃣ COMMIT - Version Control

**Objective**: Create clean, semantic commits

**Commit Process**:

1. **Review Changes**
   ```bash
   git status
   git diff
   ```

2. **Stage Files**
   ```bash
   git add <files>
   # Or stage all changes
   git add .
   ```

3. **Create Semantic Commit**
   ```bash
   git commit -m "feat(scope): description

   Detailed explanation of what this commit does.

   - Key change 1
   - Key change 2
   - Key change 3

   Closes #issue-number

   🤖 Generated with Claude Code

   Co-Authored-By: Claude <noreply@anthropic.com>"
   ```

**Commit Message Format**:
- **Type**: `feat` for new features
- **Scope**: Module or component affected (e.g., `campaign`, `analytics`, `ui`)
- **Description**: Concise summary (imperative mood)
- **Body**: Detailed explanation, bullet points for key changes
- **Footer**: Issue references, breaking changes

**Examples**:
```
feat(campaign): add multi-channel orchestration service

Implement CampaignOrchestrationService to coordinate content
distribution across multiple marketing channels.

- Add queue job for async channel posting
- Implement retry logic with exponential backoff
- Add comprehensive test coverage (95%)
- Add Swagger documentation for new endpoints

Closes #123

🤖 Generated with Claude Code

Co-Authored-By: Claude <noreply@anthropic.com>
```

---

### 7️⃣ DEPLOY - Create Pull Request

**Objective**: Get code reviewed and merged

**PR Process**:

1. **Push to Remote**
   ```bash
   git push origin feature/<feature-name>
   ```

2. **Create Pull Request**
   - Use GitHub PR template (if exists)
   - Add descriptive title
   - Fill in description with:
     - **What**: What does this feature do?
     - **Why**: Why is this needed?
     - **How**: How is it implemented?
     - **Testing**: How was it tested?
     - **Screenshots**: For UI changes
     - **Checklist**: All items checked

3. **PR Description Template**:
   ```markdown
   ## Description
   Brief description of the feature

   ## Changes
   - Change 1
   - Change 2
   - Change 3

   ## Testing
   - [ ] Unit tests pass (≥90% coverage)
   - [ ] Integration tests pass
   - [ ] E2E tests pass (if applicable)
   - [ ] Manual testing completed
   - [ ] Type checking passes
   - [ ] Linting passes

   ## Screenshots (if UI changes)
   [Add screenshots]

   ## Breaking Changes
   None / [Describe breaking changes]

   ## Related Issues
   Closes #123
   ```

4. **Wait for CI/CD**
   - All tests must pass
   - Build must succeed
   - No linting errors
   - Coverage maintained or improved

5. **Address Review Comments**
   - Make requested changes
   - Push additional commits
   - Re-request review

6. **Merge**
   - Squash and merge (or merge commit, based on team preference)
   - Delete feature branch after merge

---

## Success Criteria

Feature is considered complete when:

- ✅ All planned functionality implemented
- ✅ Tests written and passing (≥90% coverage)
- ✅ No TypeScript errors
- ✅ No linting errors
- ✅ Build succeeds
- ✅ Documentation updated
- ✅ Code reviewed and approved
- ✅ Merged to main branch
- ✅ Deployed to staging (automatic)
- ✅ Smoke tested in staging
- ✅ Skills updated (if new patterns)

---

## Rollback Plan

If issues arise post-deployment:

1. **Identify Issue**
   - Check error logs (Sentry)
   - Check health endpoints
   - Review deployment logs

2. **Quick Fix or Rollback?**
   - **Quick Fix**: If trivial, fix and redeploy
   - **Rollback**: If complex, rollback to previous version

3. **Rollback Steps**:
   ```bash
   # Railway rollback
   railway rollback

   # Or git revert
   git revert <commit-hash>
   git push origin main
   ```

4. **Post-Mortem**
   - Document what went wrong
   - Update tests to catch the issue
   - Update skills with lessons learned

---

## Tips for Effective Feature Development

1. **Start Small**: Begin with minimal viable implementation
2. **Test Early**: Write tests as you write code
3. **Commit Often**: Small, focused commits are easier to review
4. **Ask Questions**: Clarify requirements before coding
5. **Follow Patterns**: Look at existing code for examples
6. **Think About Edge Cases**: Handle errors gracefully
7. **Keep It Simple**: Don't over-engineer
8. **Document Assumptions**: If something is unclear, document it

---

**Generated with Claude Code** | Last updated: 2025-11-07
