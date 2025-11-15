# Prisma Patterns

**Version**: 1.0.0
**ORM**: Prisma 5.22.0
**Database**: PostgreSQL 15
**Last Updated**: 2025-11-07

---

## Schema Location

**Primary Schema**: `packages/database/prisma/schema.prisma`

The Prisma schema is centralized in the `@dryjets/database` package and shared across all apps.

---

## Common Commands

```bash
# Generate Prisma Client (after schema changes)
cd packages/database
npm run generate

# Create a new migration
npx prisma migrate dev --name <migration-name>

# Apply migrations in production
npx prisma migrate deploy

# Open Prisma Studio (Database GUI)
npx prisma studio

# Seed the database
npm run seed

# Reset database (dev only - WARNING: deletes all data)
npx prisma migrate reset
```

---

## Schema Patterns

### Model Definition
```prisma
model Campaign {
  id          String   @id @default(uuid())
  name        String   @db.VarChar(100)
  description String?  @db.Text
  status      CampaignStatus @default(DRAFT)
  startDate   DateTime
  endDate     DateTime
  budget      Decimal? @db.Decimal(10, 2)

  // Relations
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  offers      Offer[]
  analytics   Analytics[]

  // Timestamps
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Indexes
  @@index([userId, status])
  @@index([startDate, endDate])
  @@map("campaigns")
}

enum CampaignStatus {
  DRAFT
  SCHEDULED
  ACTIVE
  PAUSED
  COMPLETED
}
```

### Key Patterns
- **UUIDs**: Use `@default(uuid())` for primary keys
- **Timestamps**: Always include `createdAt` and `updatedAt`
- **Indexes**: Add indexes for frequently queried fields
- **Relations**: Define bidirectional relationships
- **Table Naming**: Use `@@map("table_name")` for custom table names
- **Enums**: Define enums for status fields

---

## CRUD Operations

### Create
```typescript
// Simple create
const campaign = await prisma.campaign.create({
  data: {
    name: 'Summer Sale',
    description: 'Summer promotion campaign',
    startDate: new Date('2025-06-01'),
    endDate: new Date('2025-08-31'),
    userId: 'user-123',
    status: 'DRAFT',
  },
});

// Create with relations
const campaign = await prisma.campaign.create({
  data: {
    name: 'Summer Sale',
    user: {
      connect: { id: 'user-123' },
    },
    offers: {
      create: [
        { title: '20% Off', discountPercent: 20 },
        { title: '30% Off', discountPercent: 30 },
      ],
    },
  },
  include: {
    offers: true,
  },
});

// CreateMany (no relations allowed)
const campaigns = await prisma.campaign.createMany({
  data: [
    { name: 'Campaign 1', userId: 'user-123', ... },
    { name: 'Campaign 2', userId: 'user-123', ... },
  ],
  skipDuplicates: true,  // Skip if unique constraint fails
});
```

### Read
```typescript
// Find unique (returns null if not found)
const campaign = await prisma.campaign.findUnique({
  where: { id: 'campaign-123' },
  include: {
    user: true,
    offers: true,
  },
});

// Find first (with filter)
const campaign = await prisma.campaign.findFirst({
  where: {
    userId: 'user-123',
    status: 'ACTIVE',
  },
  orderBy: { createdAt: 'desc' },
});

// Find many (with pagination)
const campaigns = await prisma.campaign.findMany({
  where: {
    userId: 'user-123',
    status: { in: ['ACTIVE', 'SCHEDULED'] },
    startDate: { gte: new Date() },
  },
  include: {
    offers: {
      where: { active: true },
    },
  },
  orderBy: { createdAt: 'desc' },
  skip: 20,   // Offset
  take: 10,   // Limit
});

// Count
const count = await prisma.campaign.count({
  where: { status: 'ACTIVE' },
});

// Aggregate
const result = await prisma.campaign.aggregate({
  where: { status: 'COMPLETED' },
  _sum: { budget: true },
  _avg: { budget: true },
  _count: { id: true },
});
```

### Update
```typescript
// Update single record
const campaign = await prisma.campaign.update({
  where: { id: 'campaign-123' },
  data: {
    status: 'ACTIVE',
    startDate: new Date(),
  },
});

// Update with relations
const campaign = await prisma.campaign.update({
  where: { id: 'campaign-123' },
  data: {
    name: 'Updated Name',
    offers: {
      create: { title: 'New Offer', ... },
      update: {
        where: { id: 'offer-123' },
        data: { title: 'Updated Offer' },
      },
      delete: { id: 'offer-456' },
    },
  },
  include: { offers: true },
});

// Update many
const result = await prisma.campaign.updateMany({
  where: {
    endDate: { lt: new Date() },
    status: { not: 'COMPLETED' },
  },
  data: {
    status: 'COMPLETED',
  },
});
// result = { count: 5 }

// Upsert (update if exists, create if not)
const campaign = await prisma.campaign.upsert({
  where: { id: 'campaign-123' },
  update: { name: 'Updated' },
  create: { name: 'New', userId: 'user-123', ... },
});
```

### Delete
```typescript
// Delete single
const campaign = await prisma.campaign.delete({
  where: { id: 'campaign-123' },
});

// Delete many
const result = await prisma.campaign.deleteMany({
  where: {
    status: 'DRAFT',
    createdAt: { lt: new Date('2024-01-01') },
  },
});
// result = { count: 10 }
```

---

## Transactions

### Sequential Operations (Interactive Transactions)
```typescript
const result = await prisma.$transaction(async (tx) => {
  // 1. Create campaign
  const campaign = await tx.campaign.create({
    data: {
      name: 'Black Friday Sale',
      userId: 'user-123',
      ...
    },
  });

  // 2. Create offers
  const offers = await tx.offer.createMany({
    data: [
      { campaignId: campaign.id, title: '50% Off', ... },
      { campaignId: campaign.id, title: '60% Off', ... },
    ],
  });

  // 3. Update user stats
  await tx.user.update({
    where: { id: 'user-123' },
    data: {
      totalCampaigns: { increment: 1 },
    },
  });

  // 4. Log activity
  await tx.activityLog.create({
    data: {
      userId: 'user-123',
      action: 'CAMPAIGN_CREATED',
      entityId: campaign.id,
    },
  });

  return { campaign, offerCount: offers.count };
});
```

### Batch Operations
```typescript
// All succeed or all fail
const [updatedCampaign, deletedOffers, createdAnalytics] = await prisma.$transaction([
  prisma.campaign.update({
    where: { id: 'campaign-123' },
    data: { status: 'ACTIVE' },
  }),
  prisma.offer.deleteMany({
    where: { campaignId: 'campaign-123', active: false },
  }),
  prisma.analytics.create({
    data: { campaignId: 'campaign-123', ... },
  }),
]);
```

### Transaction Options
```typescript
await prisma.$transaction(
  async (tx) => {
    // Operations
  },
  {
    maxWait: 5000,      // Max time to wait for a transaction slot (ms)
    timeout: 10000,     // Max time for transaction to complete (ms)
    isolationLevel: 'ReadCommitted',  // or 'Serializable'
  }
);
```

---

## Advanced Queries

### Nested Relations
```typescript
const campaign = await prisma.campaign.findUnique({
  where: { id: 'campaign-123' },
  include: {
    user: {
      select: {
        id: true,
        name: true,
        email: true,
      },
    },
    offers: {
      include: {
        variants: true,
        analytics: true,
      },
      where: { active: true },
      orderBy: { createdAt: 'desc' },
    },
    analytics: {
      select: {
        impressions: true,
        clicks: true,
        conversions: true,
      },
    },
  },
});
```

### Filtering & Operators
```typescript
const campaigns = await prisma.campaign.findMany({
  where: {
    // AND (default)
    AND: [
      { status: 'ACTIVE' },
      { budget: { gte: 1000 } },
    ],

    // OR
    OR: [
      { status: 'ACTIVE' },
      { status: 'SCHEDULED' },
    ],

    // NOT
    NOT: {
      status: 'COMPLETED',
    },

    // String filters
    name: {
      contains: 'Sale',           // LIKE %Sale%
      startsWith: 'Summer',       // LIKE Summer%
      endsWith: '2025',           // LIKE %2025
      mode: 'insensitive',        // Case-insensitive (PostgreSQL)
    },

    // Number filters
    budget: {
      gte: 1000,    // >=
      lte: 10000,   // <=
      gt: 500,      // >
      lt: 5000,     // <
    },

    // Date filters
    startDate: {
      gte: new Date('2025-01-01'),
      lte: new Date('2025-12-31'),
    },

    // Array filters
    status: {
      in: ['ACTIVE', 'SCHEDULED'],
      notIn: ['DRAFT', 'COMPLETED'],
    },

    // Relation filters
    offers: {
      some: {                 // At least one
        discountPercent: { gte: 50 },
      },
      every: {                // All
        active: true,
      },
      none: {                 // None
        status: 'EXPIRED',
      },
    },

    // Null checks
    description: {
      not: null,
    },
  },
});
```

### Sorting
```typescript
const campaigns = await prisma.campaign.findMany({
  orderBy: [
    { status: 'asc' },
    { createdAt: 'desc' },
  ],
});

// Sort by relation count
const users = await prisma.user.findMany({
  orderBy: {
    campaigns: {
      _count: 'desc',
    },
  },
});
```

### Select vs Include
```typescript
// Include (adds relations to result)
const campaign = await prisma.campaign.findUnique({
  where: { id: 'campaign-123' },
  include: {
    offers: true,
    user: true,
  },
});

// Select (only specific fields)
const campaign = await prisma.campaign.findUnique({
  where: { id: 'campaign-123' },
  select: {
    id: true,
    name: true,
    offers: {
      select: {
        id: true,
        title: true,
      },
    },
  },
});
// Note: Cannot use both include and select at the same level
```

---

## Repository Pattern

### Repository Wrapper
```typescript
@Injectable()
export class CampaignRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Campaign | null> {
    return this.prisma.campaign.findUnique({
      where: { id },
      include: {
        offers: true,
        analytics: true,
      },
    });
  }

  async findByUserId(
    userId: string,
    options?: PaginationOptions,
  ): Promise<Campaign[]> {
    return this.prisma.campaign.findMany({
      where: { userId },
      include: { offers: true },
      orderBy: { createdAt: 'desc' },
      skip: options?.offset,
      take: options?.limit,
    });
  }

  async create(data: CreateCampaignData): Promise<Campaign> {
    return this.prisma.campaign.create({
      data,
      include: { offers: true },
    });
  }

  async update(id: string, data: UpdateCampaignData): Promise<Campaign> {
    return this.prisma.campaign.update({
      where: { id },
      data,
      include: { offers: true },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.campaign.delete({
      where: { id },
    });
  }

  async countByStatus(status: CampaignStatus): Promise<number> {
    return this.prisma.campaign.count({
      where: { status },
    });
  }
}
```

### Benefits of Repository Pattern
- ✅ Encapsulates database logic
- ✅ Easier to test (mock repository, not Prisma)
- ✅ Consistent query patterns
- ✅ Centralized include/select logic
- ✅ Type-safe interfaces

---

## Raw Queries

### When to Use Raw SQL
- Complex queries not supported by Prisma
- Performance-critical operations
- Database-specific features (e.g., full-text search)

```typescript
// Execute raw SQL
const result = await prisma.$executeRaw`
  UPDATE campaigns
  SET status = 'COMPLETED'
  WHERE end_date < NOW() AND status != 'COMPLETED'
`;

// Query raw (returns rows)
const campaigns = await prisma.$queryRaw<Campaign[]>`
  SELECT * FROM campaigns
  WHERE user_id = ${userId}
  AND status = ${status}
  ORDER BY created_at DESC
  LIMIT 10
`;

// Unsafe raw query (for dynamic SQL - be careful!)
const campaigns = await prisma.$queryRawUnsafe(
  `SELECT * FROM campaigns WHERE status = $1`,
  'ACTIVE'
);
```

**⚠️ Security Warning**: Always use parameterized queries (tagged templates) to prevent SQL injection!

---

## Performance Optimization

### Indexes
```prisma
model Campaign {
  // ...fields

  @@index([userId, status])          // Composite index
  @@index([startDate, endDate])
  @@unique([userId, name])           // Unique constraint
  @@fulltext([name, description])    // Full-text search (PostgreSQL)
}
```

### Query Optimization Tips
1. **Use select** to fetch only needed fields
2. **Avoid n+1 queries** - use include/select to fetch relations in one query
3. **Use indexes** on frequently queried fields
4. **Paginate** large datasets
5. **Use aggregations** instead of loading all records
6. **Cache** frequently accessed data

```typescript
// ❌ BAD - N+1 query problem
const campaigns = await prisma.campaign.findMany();
for (const campaign of campaigns) {
  campaign.offers = await prisma.offer.findMany({
    where: { campaignId: campaign.id },
  });
}

// ✅ GOOD - Single query with include
const campaigns = await prisma.campaign.findMany({
  include: { offers: true },
});
```

---

## Seeding

### Seed Script Pattern
```typescript
// packages/database/seed/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clear existing data (dev only)
  await prisma.analytics.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const user = await prisma.user.create({
    data: {
      email: 'test@example.com',
      name: 'Test User',
      password: 'hashed_password',
    },
  });

  // Create campaigns
  const campaign = await prisma.campaign.create({
    data: {
      name: 'Summer Sale',
      userId: user.id,
      status: 'ACTIVE',
      startDate: new Date('2025-06-01'),
      endDate: new Date('2025-08-31'),
      offers: {
        create: [
          { title: '20% Off', discountPercent: 20 },
          { title: '30% Off', discountPercent: 30 },
        ],
      },
    },
  });

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

---

## Error Handling

### Common Prisma Errors
```typescript
import { Prisma } from '@prisma/client';

try {
  await prisma.campaign.create({ data: dto });
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // Unique constraint violation
    if (error.code === 'P2002') {
      throw new ConflictException('Campaign with this name already exists');
    }

    // Record not found
    if (error.code === 'P2025') {
      throw new NotFoundException('Campaign not found');
    }

    // Foreign key constraint failed
    if (error.code === 'P2003') {
      throw new BadRequestException('Invalid user ID');
    }
  }

  throw new InternalServerErrorException('Database operation failed');
}
```

**Common Error Codes**:
- `P2002` - Unique constraint violation
- `P2003` - Foreign key constraint failed
- `P2025` - Record not found
- `P2014` - Required relation violation

---

**Generated with Claude Code** | Last updated: 2025-11-07
