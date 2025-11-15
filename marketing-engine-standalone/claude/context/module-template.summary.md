# Module Summary Template

**Purpose**: Standard template for creating module context summaries
**Last Updated**: 2025-11-07

---

## How to Use This Template

Copy this template when creating a new module summary. Fill in all sections to provide comprehensive context for Claude Code sessions.

---

## Module Information

**Module Name**: [e.g., Campaign Management]

**Location**: [e.g., `apps/api/src/marketing/services/campaign-management/`]

**Owner/Maintainer**: [Team or person responsible]

**Status**: [Active / Deprecated / Under Development]

**Last Major Update**: [Date]

---

## Purpose

**What**: [What does this module do?]

**Why**: [Why does it exist? What problem does it solve?]

**Who**: [Who uses this module? Other modules? End users?]

---

## Key Files

List the main files in this module with brief descriptions:

### Services
- **`service-name.service.ts`** - [Brief description of what it does]
- **`another-service.service.ts`** - [Brief description]

### Controllers
- **`controller-name.controller.ts`** - [API endpoints it exposes]

### DTOs
- **`create-dto.ts`** - [Input validation for create operations]
- **`update-dto.ts`** - [Input validation for updates]

### Repositories (if applicable)
- **`repository-name.ts`** - [Data access methods]

### Jobs/Workers (if applicable)
- **`job-name.job.ts`** - [Background processing task]

### Tests
- **`service-name.spec.ts`** - [Test coverage: X%]

---

## Architecture

### Data Flow
```
[Input] → [Validation] → [Business Logic] → [Data Access] → [Output]

Example:
Request → Controller → DTO Validation → Service → Repository → Prisma → Database
```

### Dependencies

**Internal Dependencies** (other modules):
- `ModuleA` - [Why it's needed]
- `ModuleB` - [Why it's needed]

**External Dependencies** (npm packages):
- `@nestjs/common` - [Purpose]
- `prisma` - [Purpose]
- `some-package` - [Purpose]

**Services Used**:
- `PrismaService` - [For what]
- `EventEmitter2` - [For what]
- `Queue` - [For what]

---

## Key Patterns

### Pattern 1: [Name]
**When to Use**: [Description]

**Example**:
```typescript
// Code example showing the pattern
```

### Pattern 2: [Name]
**When to Use**: [Description]

**Example**:
```typescript
// Code example
```

---

## API Endpoints

(If this module exposes APIs)

### Endpoint 1
- **Method**: GET/POST/PUT/DELETE
- **Path**: `/api/resource`
- **Purpose**: [What it does]
- **Auth**: Required/Optional
- **Request**: [Example request body]
- **Response**: [Example response]

### Endpoint 2
[Same format]

---

## Database Schema

(If this module owns database tables)

### Table: `table_name`
```prisma
model TableName {
  id        String   @id @default(uuid())
  field1    String
  field2    Int
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

**Key Relationships**:
- Belongs to: [Parent model]
- Has many: [Child models]

---

## Events

### Events Emitted
- **`event.name`** - [When it's emitted, what data it contains]

### Events Listened To
- **`other.event`** - [What this module does when it receives this event]

---

## Configuration

### Environment Variables
- `ENV_VAR_NAME` - [Purpose, default value]
- `ANOTHER_VAR` - [Purpose, default value]

### Feature Flags
- `FEATURE_X_ENABLED` - [What it controls]

---

## Recent Changes

### [Date] - Version X.Y.Z
- [Change description]
- [Another change]

### [Date] - Version X.Y.Z
- [Change description]

---

## Common Tasks

### How to Add a New Feature
1. [Step 1]
2. [Step 2]
3. [Step 3]

### How to Fix Common Issue X
1. [Step 1]
2. [Step 2]

---

## Testing

### Test Coverage
- **Overall**: X%
- **Services**: X%
- **Controllers**: X%

### Key Test Scenarios
- [Scenario 1]
- [Scenario 2]
- [Scenario 3]

### How to Run Tests
```bash
npm run test -- path/to/module
```

---

## Known Issues

- **Issue 1**: [Description, workaround]
- **Issue 2**: [Description, workaround]

---

## Future Improvements

- [ ] [Planned improvement 1]
- [ ] [Planned improvement 2]
- [ ] [Refactoring needed in specific area]

---

## Related Documentation

- [Link to detailed docs in `/docs/`]
- [Link to API documentation]
- [Link to architecture diagrams]

---

## Quick Reference

**Most Used Functions**:
```typescript
// Example of most commonly used function
service.commonMethod(params);
```

**Common Errors**:
- Error code X: [What it means, how to fix]

**Dependencies Tree**:
```
ModuleName
├── Dependency1
├── Dependency2
└── Dependency3
    └── SubDependency
```

---

**Generated with Claude Code** | Last updated: [Date]
