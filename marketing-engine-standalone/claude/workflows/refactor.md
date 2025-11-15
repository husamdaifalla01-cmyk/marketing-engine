# Refactoring Workflow

**Version**: 1.0.0
**Purpose**: Standard workflow for improving code quality without changing behavior
**Last Updated**: 2025-11-07

---

## What is Refactoring?

**Refactoring** is the process of restructuring existing code without changing its external behavior.

**Goals**:
- Improve code readability
- Reduce complexity
- Eliminate duplication
- Improve maintainability
- Optimize performance
- Make code easier to test

**NOT Refactoring**:
- Adding new features
- Fixing bugs
- Changing behavior
- Updating dependencies (that's maintenance)

---

## When to Refactor

### Good Times to Refactor
- ✅ **Before adding a feature**: Clean up area you'll be working in
- ✅ **After understanding code**: Once you know what it does
- ✅ **When you see duplication**: DRY (Don't Repeat Yourself)
- ✅ **When tests are green**: Safety net in place
- ✅ **When you have time**: Don't rush refactoring

### Bad Times to Refactor
- ❌ **When tests are failing**: Fix tests first
- ❌ **In a bug fix PR**: Keep bug fixes focused
- ❌ **Under tight deadline**: Refactor later
- ❌ **Without understanding code**: Learn first, refactor second
- ❌ **When adding features**: Separate concerns

---

## Code Smells (When to Refactor)

### Duplication
**Symptom**: Same or similar code in multiple places
**Solution**: Extract to shared function/component/service

### Long Functions/Methods
**Symptom**: Function > 50 lines
**Solution**: Break into smaller functions

### Large Classes
**Symptom**: Service with many responsibilities
**Solution**: Split into multiple services

### Long Parameter Lists
**Symptom**: Function takes > 4 parameters
**Solution**: Use object/DTO parameter

### Nested Conditionals
**Symptom**: Deep if/else nesting
**Solution**: Early returns, guard clauses

### Magic Numbers/Strings
**Symptom**: Unexplained literal values
**Solution**: Named constants

### Comments Explaining Code
**Symptom**: Comments needed to understand code
**Solution**: Rename variables/functions to be self-documenting

### Dead Code
**Symptom**: Unused variables, functions, imports
**Solution**: Delete it

---

## Workflow Steps

### 1️⃣ IDENTIFY - Find Refactoring Opportunity

**Objective**: Identify code that needs improvement

**How to Find Candidates**:

1. **During Code Review**
   - Note areas that are hard to understand
   - Flag duplicated code
   - Mark complex functions

2. **When Adding Features**
   - Notice areas that make new feature hard
   - Identify code that violates DRY

3. **Static Analysis Tools**
   ```bash
   # Check complexity
   npm run lint

   # Code coverage gaps
   npm run test:cov
   ```

4. **Performance Profiling**
   - Slow functions
   - Memory leaks
   - Inefficient queries

**Document the Smell**:
- What code needs refactoring?
- Why is it problematic?
- What would improvement look like?

---

### 2️⃣ ENSURE TESTS - Verify Test Coverage

**Objective**: Ensure refactoring won't break anything

**Critical Rule**: **Never refactor without tests!**

**Test Coverage Checklist**:

- [ ] **Existing tests cover the code**
  ```bash
  npm run test:cov
  # Check coverage for specific file
  ```

- [ ] **All tests passing**
  ```bash
  npm run test
  ```

- [ ] **Add tests if missing**
  - Test current behavior
  - Cover edge cases
  - Aim for ≥90% coverage

**If No Tests Exist**:
1. Write tests for current behavior FIRST
2. Ensure they pass
3. THEN refactor
4. Tests should still pass after refactoring

---

### 3️⃣ PLAN - Design Better Structure

**Objective**: Plan the refactored code structure

**Planning Questions**:
- What pattern should we use instead?
- How will this improve the code?
- Are there side effects to consider?
- Will this require updating other code?
- What's the risk level?

**Common Refactoring Patterns**:

**Extract Function**:
```typescript
// Before
function processOrder(order) {
  // Validate order (10 lines)
  // Calculate total (15 lines)
  // Apply discounts (20 lines)
  // Save to database (5 lines)
}

// After
function processOrder(order) {
  validateOrder(order);
  const total = calculateTotal(order);
  const finalPrice = applyDiscounts(total, order.discounts);
  saveOrder(order, finalPrice);
}
```

**Extract Service/Class**:
```typescript
// Before: God class with many responsibilities
class CampaignService {
  // Campaign CRUD
  // Email sending
  // Analytics
  // Social media posting
  // AI content generation
}

// After: Single Responsibility
class CampaignService { /* CRUD only */ }
class EmailService { /* Email only */ }
class AnalyticsService { /* Analytics only */ }
class SocialMediaService { /* Social only */ }
class ContentGenerationService { /* AI content */ }
```

**Replace Conditional with Polymorphism**:
```typescript
// Before
function getDiscount(customer) {
  if (customer.type === 'regular') {
    return order.total * 0.05;
  } else if (customer.type === 'premium') {
    return order.total * 0.10;
  } else if (customer.type === 'vip') {
    return order.total * 0.20;
  }
}

// After
interface CustomerType {
  getDiscount(total: number): number;
}

class RegularCustomer implements CustomerType {
  getDiscount(total: number) { return total * 0.05; }
}

class PremiumCustomer implements CustomerType {
  getDiscount(total: number) { return total * 0.10; }
}

class VIPCustomer implements CustomerType {
  getDiscount(total: number) { return total * 0.20; }
}
```

---

### 4️⃣ REFACTOR - Make Small, Incremental Changes

**Objective**: Improve code step-by-step

**Refactoring Principles**:

1. **Small Steps**: One small change at a time
2. **Run Tests After Each Step**: Ensure nothing broke
3. **Commit Often**: Each successful refactor
4. **Keep It Working**: Code should always be in working state

**Example Refactoring Session**:

**Step 1**: Extract magic number
```typescript
// Before
if (user.age >= 18) { /* ... */ }

// After
const MINIMUM_AGE = 18;
if (user.age >= MINIMUM_AGE) { /* ... */ }

// Run tests ✓
// Commit: "refactor: extract minimum age constant"
```

**Step 2**: Rename variable
```typescript
// Before
const MINIMUM_AGE = 18;
if (user.age >= MINIMUM_AGE) {
  const x = user.age - MINIMUM_AGE;
}

// After
const MINIMUM_AGE = 18;
if (user.age >= MINIMUM_AGE) {
  const yearsAboveMinimum = user.age - MINIMUM_AGE;
}

// Run tests ✓
// Commit: "refactor: rename variable for clarity"
```

**Step 3**: Extract function
```typescript
// Before
if (user.age >= MINIMUM_AGE) {
  const yearsAboveMinimum = user.age - MINIMUM_AGE;
  // 20 more lines of logic
}

// After
if (isEligible(user)) {
  processEligibleUser(user);
}

function isEligible(user: User): boolean {
  return user.age >= MINIMUM_AGE;
}

function processEligibleUser(user: User): void {
  const yearsAboveMinimum = user.age - MINIMUM_AGE;
  // 20 lines of logic
}

// Run tests ✓
// Commit: "refactor: extract eligibility check and processing"
```

---

### 5️⃣ TEST - Verify Behavior Unchanged

**Objective**: Prove refactoring didn't break anything

**Testing Checklist**:

- [ ] **All existing tests pass**
  ```bash
  npm run test
  ```

- [ ] **No new TypeScript errors**
  ```bash
  npm run type-check
  ```

- [ ] **Linting passes**
  ```bash
  npm run lint
  ```

- [ ] **Build succeeds**
  ```bash
  npm run build
  ```

- [ ] **Manual testing** (if UI changes)
  - Test affected features
  - Check for visual regressions
  - Verify performance

- [ ] **Code coverage maintained or improved**
  ```bash
  npm run test:cov
  ```

**If Tests Fail**:
- Revert the change
- Review what broke
- Fix the refactoring
- Try again

---

### 6️⃣ REVIEW - Self-Review Before Commit

**Objective**: Ensure quality before committing

**Self-Review Checklist**:

- [ ] **Code is simpler**
  - Easier to read?
  - Less complex?
  - More maintainable?

- [ ] **No behavior changes**
  - Same inputs → same outputs
  - No new features snuck in
  - No bug fixes mixed in

- [ ] **Consistent style**
  - Follows existing patterns
  - Naming conventions
  - Formatting

- [ ] **No dead code**
  - Removed unused imports
  - Removed commented code
  - Deleted unreachable code

- [ ] **Documentation updated** (if needed)
  - Comments reflect new structure
  - README updated if public API changed

---

### 7️⃣ COMMIT - Create Refactor Commit

**Objective**: Record the refactoring in version control

**Commit Message Format**:
```bash
git commit -m "refactor(scope): description

What was refactored:
- [List changes]

Why:
- [Reason for refactoring]

Impact:
- No behavior changes
- Improved readability/performance/maintainability

🤖 Generated with Claude Code

Co-Authored-By: Claude <noreply@anthropic.com>"
```

**Examples**:

```
refactor(campaign): extract validation logic to separate service

What was refactored:
- Moved validation logic from CampaignService to new ValidationService
- Extracted 5 validation functions
- Reduced CampaignService from 500 to 300 lines

Why:
- CampaignService was too large (violating SRP)
- Validation logic is reusable across services
- Easier to test validation in isolation

Impact:
- No behavior changes
- Improved testability
- Reduced complexity
```

```
refactor(analytics): replace nested conditionals with strategy pattern

What was refactored:
- Replaced 4-level nested if/else with strategy pattern
- Created AnalyticsStrategy interface
- Implemented 3 concrete strategy classes

Why:
- Nested conditionals were hard to read and maintain
- Adding new analytics types required modifying core logic
- Strategy pattern follows Open/Closed Principle

Impact:
- No behavior changes
- Cyclomatic complexity reduced from 15 to 3
- Easier to add new analytics types
```

---

### 8️⃣ DOCUMENT - Update Knowledge Base

**Objective**: Share refactoring patterns with team

**Update Skills** (if new pattern):
- Add to relevant skill module
- Document the pattern
- Explain when to use it
- Provide before/after examples

**Example Skill Module Update**:
```markdown
## Refactoring Pattern: Extract Service

### When to Use
- Service class > 500 lines
- Class has multiple responsibilities
- Violates Single Responsibility Principle

### How to Refactor
1. Identify distinct responsibilities
2. Create new service for each responsibility
3. Move related methods to new service
4. Update dependency injection
5. Update tests

### Example
[Before/After code example]
```

---

## Refactoring Techniques

### Extract Function
**When**: Function > 50 lines or does multiple things
**How**: Move logic to new function with descriptive name

### Inline Function
**When**: Function is too simple, adds no value
**How**: Replace function call with function body

### Rename
**When**: Name doesn't describe what it does
**How**: Rename variable/function/class to be descriptive

### Extract Variable
**When**: Complex expression
**How**: Assign to well-named variable

### Remove Dead Code
**When**: Unused code found
**How**: Delete it (it's in git history if needed)

### Introduce Parameter Object
**When**: Function has > 4 parameters
**How**: Group parameters into object/DTO

### Replace Magic Number with Constant
**When**: Unexplained literal values
**How**: Create named constant

### Simplify Conditional
**When**: Complex boolean logic
**How**: Extract to well-named function

---

## Common Refactoring Scenarios

### Refactoring React Components

**Before**:
```typescript
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 50 lines of data fetching logic
  }, [userId]);

  // 100 lines of render logic
}
```

**After**:
```typescript
function UserProfile({ userId }) {
  const { user, posts, loading } = useUserData(userId);

  if (loading) return <LoadingSpinner />;
  if (!user) return <UserNotFound />;

  return (
    <>
      <UserHeader user={user} />
      <UserPosts posts={posts} />
    </>
  );
}

// Extracted custom hook
function useUserData(userId) {
  // Data fetching logic
}
```

### Refactoring NestJS Services

**Before**:
```typescript
class CampaignService {
  async create(dto, userId) {
    // 30 lines of validation
    // 20 lines of business logic
    // 15 lines of database operations
    // 10 lines of notification logic
  }
}
```

**After**:
```typescript
class CampaignService {
  constructor(
    private validator: CampaignValidator,
    private repository: CampaignRepository,
    private notifier: NotificationService,
  ) {}

  async create(dto, userId) {
    await this.validator.validate(dto);
    const campaign = await this.repository.create(dto, userId);
    await this.notifier.notifyCampaignCreated(campaign);
    return campaign;
  }
}
```

---

## Refactoring Checklist

Use for every refactoring session:

- [ ] Tests exist and pass before refactoring
- [ ] Identified code smell
- [ ] Planned refactoring approach
- [ ] Made small, incremental changes
- [ ] Ran tests after each change
- [ ] Committed frequently
- [ ] All tests still pass
- [ ] No behavior changes
- [ ] Code is simpler/better
- [ ] Self-reviewed changes
- [ ] Updated documentation
- [ ] Semantic commit created

---

**Generated with Claude Code** | Last updated: 2025-11-07
