# Testing Standards

**Version**: 1.0.0
**Coverage Goal**: ≥ 90%
**Last Updated**: 2025-11-07

---

## Testing Stack

### Backend Testing
- **Framework**: Jest 29
- **API Testing**: Supertest
- **Mocking**: jest.mock, jest.fn()
- **Test Database**: PostgreSQL (test instance)

### Frontend Testing
- **Framework**: Vitest 4.0.5
- **Component Testing**: Testing Library
- **E2E Testing**: Playwright 1.56.1
- **Mocking**: MSW (Mock Service Worker)

---

## Backend Testing (Jest)

### Unit Test Structure

```typescript
// apps/api/src/marketing/services/campaign.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { CampaignService } from './campaign.service';
import { PrismaService } from '@/common/prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('CampaignService', () => {
  let service: CampaignService;
  let prisma: PrismaService;
  let eventEmitter: EventEmitter2;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CampaignService,
        {
          provide: PrismaService,
          useValue: {
            campaign: {
              create: jest.fn(),
              findUnique: jest.fn(),
              findMany: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
        {
          provide: EventEmitter2,
          useValue: {
            emit: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CampaignService>(CampaignService);
    prisma = module.get<PrismaService>(PrismaService);
    eventEmitter = module.get<EventEmitter2>(EventEmitter2);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a campaign successfully', async () => {
      const dto = {
        name: 'Test Campaign',
        description: 'Test Description',
        startDate: new Date('2025-06-01'),
        endDate: new Date('2025-08-31'),
      };

      const expected = {
        id: 'campaign-123',
        ...dto,
        status: 'DRAFT',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(prisma.campaign, 'create').mockResolvedValue(expected);

      const result = await service.create(dto, 'user-123');

      expect(result).toEqual(expected);
      expect(prisma.campaign.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          name: 'Test Campaign',
          userId: 'user-123',
          status: 'DRAFT',
        }),
      });
      expect(eventEmitter.emit).toHaveBeenCalledWith('campaign.created', expected);
    });

    it('should throw BadRequestException for invalid dates', async () => {
      const dto = {
        name: 'Test Campaign',
        startDate: new Date('2025-08-31'),
        endDate: new Date('2025-06-01'),  // Before start date
      };

      await expect(service.create(dto, 'user-123')).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe('findById', () => {
    it('should return a campaign by id', async () => {
      const campaign = {
        id: 'campaign-123',
        name: 'Test Campaign',
        status: 'ACTIVE',
      };

      jest.spyOn(prisma.campaign, 'findUnique').mockResolvedValue(campaign);

      const result = await service.findById('campaign-123');

      expect(result).toEqual(campaign);
      expect(prisma.campaign.findUnique).toHaveBeenCalledWith({
        where: { id: 'campaign-123' },
        include: expect.any(Object),
      });
    });

    it('should throw NotFoundException if campaign not found', async () => {
      jest.spyOn(prisma.campaign, 'findUnique').mockResolvedValue(null);

      await expect(service.findById('non-existent')).rejects.toThrow(
        NotFoundException
      );
    });
  });
});
```

---

## Integration Tests (Supertest)

### API Endpoint Testing

```typescript
// apps/api/test/campaigns.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '@/app.module';
import { PrismaService } from '@/common/prisma/prisma.service';

describe('CampaignsController (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());

    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // Authenticate and get token
    const authResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'test@example.com', password: 'password' });

    authToken = authResponse.body.accessToken;
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  beforeEach(async () => {
    // Clean database before each test
    await prisma.campaign.deleteMany();
  });

  describe('POST /campaigns', () => {
    it('should create a new campaign', async () => {
      const dto = {
        name: 'Test Campaign',
        description: 'Test Description',
        startDate: '2025-06-01',
        endDate: '2025-08-31',
      };

      const response = await request(app.getHttpServer())
        .post('/campaigns')
        .set('Authorization', `Bearer ${authToken}`)
        .send(dto)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        name: 'Test Campaign',
        status: 'DRAFT',
      });

      // Verify in database
      const campaign = await prisma.campaign.findUnique({
        where: { id: response.body.id },
      });
      expect(campaign).toBeDefined();
    });

    it('should return 400 for invalid data', async () => {
      const dto = {
        name: 'Te',  // Too short
      };

      const response = await request(app.getHttpServer())
        .post('/campaigns')
        .set('Authorization', `Bearer ${authToken}`)
        .send(dto)
        .expect(400);

      expect(response.body.message).toContain('validation');
    });

    it('should return 401 without auth token', async () => {
      const dto = { name: 'Test Campaign' };

      await request(app.getHttpServer())
        .post('/campaigns')
        .send(dto)
        .expect(401);
    });
  });

  describe('GET /campaigns/:id', () => {
    it('should return a campaign by id', async () => {
      // Create campaign first
      const campaign = await prisma.campaign.create({
        data: {
          name: 'Test Campaign',
          userId: 'user-123',
          startDate: new Date('2025-06-01'),
          endDate: new Date('2025-08-31'),
        },
      });

      const response = await request(app.getHttpServer())
        .get(`/campaigns/${campaign.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: campaign.id,
        name: 'Test Campaign',
      });
    });

    it('should return 404 for non-existent campaign', async () => {
      await request(app.getHttpServer())
        .get('/campaigns/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });
});
```

---

## Frontend Testing (Vitest)

### Component Unit Tests

```typescript
// apps/marketing-admin/src/components/campaign/CampaignCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { CampaignCard } from './CampaignCard';
import type { Campaign } from '@/types';

describe('CampaignCard', () => {
  const mockCampaign: Campaign = {
    id: 'campaign-123',
    name: 'Test Campaign',
    description: 'Test Description',
    status: 'ACTIVE',
    startDate: new Date('2025-06-01'),
    endDate: new Date('2025-08-31'),
  };

  it('renders campaign information', () => {
    render(<CampaignCard campaign={mockCampaign} />);

    expect(screen.getByText('Test Campaign')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
    expect(screen.getByText('ACTIVE')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    const onEdit = vi.fn();

    render(<CampaignCard campaign={mockCampaign} onEdit={onEdit} />);

    const editButton = screen.getByRole('button', { name: /edit/i });
    fireEvent.click(editButton);

    expect(onEdit).toHaveBeenCalledWith('campaign-123');
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it('calls onDelete when delete button is clicked', () => {
    const onDelete = vi.fn();

    render(<CampaignCard campaign={mockCampaign} onDelete={onDelete} />);

    const deleteButton = screen.getByRole('button', { name: /delete/i });
    fireEvent.click(deleteButton);

    expect(onDelete).toHaveBeenCalledWith('campaign-123');
  });

  it('displays correct badge variant based on status', () => {
    const { rerender } = render(<CampaignCard campaign={mockCampaign} />);

    expect(screen.getByText('ACTIVE')).toHaveClass('badge-success');

    rerender(<CampaignCard campaign={{ ...mockCampaign, status: 'DRAFT' }} />);

    expect(screen.getByText('DRAFT')).toHaveClass('badge-default');
  });
});
```

### Form Testing with React Hook Form

```typescript
// apps/marketing-admin/src/components/campaign/CampaignForm.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { CampaignForm } from './CampaignForm';

describe('CampaignForm', () => {
  it('submits form with valid data', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    render(<CampaignForm onSubmit={onSubmit} />);

    // Fill in form
    await user.type(screen.getByLabelText(/name/i), 'Test Campaign');
    await user.type(screen.getByLabelText(/description/i), 'Test Description');
    await user.type(screen.getByLabelText(/start date/i), '2025-06-01');
    await user.type(screen.getByLabelText(/end date/i), '2025-08-31');

    // Submit form
    await user.click(screen.getByRole('button', { name: /create/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        name: 'Test Campaign',
        description: 'Test Description',
        startDate: '2025-06-01',
        endDate: '2025-08-31',
      });
    });
  });

  it('shows validation errors for invalid data', async () => {
    const user = userEvent.setup();

    render(<CampaignForm onSubmit={vi.fn()} />);

    // Try to submit with short name
    await user.type(screen.getByLabelText(/name/i), 'Te');
    await user.click(screen.getByRole('button', { name: /create/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/name must be at least 3 characters/i)
      ).toBeInTheDocument();
    });
  });

  it('disables submit button while submitting', async () => {
    const user = userEvent.setup();

    render(<CampaignForm onSubmit={async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    }} />);

    const submitButton = screen.getByRole('button', { name: /create/i });

    await user.type(screen.getByLabelText(/name/i), 'Test Campaign');
    await user.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/creating/i)).toBeInTheDocument();
  });
});
```

---

## Mock Service Worker (MSW)

### API Mocking Setup

```typescript
// apps/marketing-admin/src/test/mocks/handlers.ts
import { http, HttpResponse } from 'msw';

export const handlers = [
  // Get campaigns
  http.get('/api/campaigns', () => {
    return HttpResponse.json({
      campaigns: [
        {
          id: 'campaign-1',
          name: 'Test Campaign 1',
          status: 'ACTIVE',
        },
        {
          id: 'campaign-2',
          name: 'Test Campaign 2',
          status: 'DRAFT',
        },
      ],
      total: 2,
    });
  }),

  // Get single campaign
  http.get('/api/campaigns/:id', ({ params }) => {
    const { id } = params;

    if (id === 'non-existent') {
      return new HttpResponse(null, { status: 404 });
    }

    return HttpResponse.json({
      id,
      name: 'Test Campaign',
      status: 'ACTIVE',
    });
  }),

  // Create campaign
  http.post('/api/campaigns', async ({ request }) => {
    const body = await request.json();

    return HttpResponse.json(
      {
        id: 'campaign-123',
        ...body,
        status: 'DRAFT',
      },
      { status: 201 }
    );
  }),
];
```

```typescript
// apps/marketing-admin/src/test/setup.ts
import { beforeAll, afterEach, afterAll } from 'vitest';
import { setupServer } from 'msw/node';
import { handlers } from './mocks/handlers';

const server = setupServer(...handlers);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

---

## E2E Testing with Playwright

### Test Configuration

```typescript
// apps/marketing-admin/playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

### E2E Test Example

```typescript
// apps/marketing-admin/e2e/campaigns.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Campaign Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'password');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
  });

  test('should create a new campaign', async ({ page }) => {
    // Navigate to campaigns
    await page.goto('/campaigns');
    await page.click('text=New Campaign');

    // Fill in form
    await page.fill('[name="name"]', 'E2E Test Campaign');
    await page.fill('[name="description"]', 'Created by E2E test');
    await page.fill('[name="startDate"]', '2025-06-01');
    await page.fill('[name="endDate"]', '2025-08-31');

    // Submit
    await page.click('button[type="submit"]');

    // Verify success
    await expect(page.locator('text=Campaign created successfully')).toBeVisible();
    await expect(page).toHaveURL(/\/campaigns\/[\w-]+/);
    await expect(page.locator('h1')).toContainText('E2E Test Campaign');
  });

  test('should filter campaigns by status', async ({ page }) => {
    await page.goto('/campaigns');

    // Apply filter
    await page.selectOption('select[name="status"]', 'ACTIVE');

    // Wait for results
    await page.waitForResponse((response) =>
      response.url().includes('/api/campaigns') && response.status() === 200
    );

    // Verify filtered results
    const badges = page.locator('.badge');
    await expect(badges).toHaveCount(await badges.count());
    for (let i = 0; i < await badges.count(); i++) {
      await expect(badges.nth(i)).toContainText('ACTIVE');
    }
  });

  test('should delete a campaign', async ({ page }) => {
    await page.goto('/campaigns');

    // Click delete on first campaign
    const firstDeleteButton = page.locator('button:has-text("Delete")').first();
    await firstDeleteButton.click();

    // Confirm deletion
    await page.click('button:has-text("Confirm")');

    // Verify success message
    await expect(page.locator('text=Campaign deleted successfully')).toBeVisible();
  });
});
```

---

## Test Coverage

### Generate Coverage Reports

```bash
# Backend coverage
cd apps/api
npm run test:cov

# Frontend coverage
cd apps/marketing-admin
npm run test:coverage
```

### Coverage Configuration

```typescript
// apps/api/jest.config.js
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: [
    '**/*.(t|j)s',
    '!**/*.module.(t|j)s',
    '!**/main.ts',
    '!**/index.ts',
  ],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  coverageThresholds: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
};
```

---

## Mocking Strategies

### Mock External APIs

```typescript
// Mock Anthropic Claude API
jest.mock('@anthropic-ai/sdk', () => ({
  Anthropic: jest.fn().mockImplementation(() => ({
    messages: {
      create: jest.fn().mockResolvedValue({
        content: [{ type: 'text', text: 'Mocked AI response' }],
      }),
    },
  })),
}));

// Mock Redis
jest.mock('ioredis', () => {
  const RedisMock = require('ioredis-mock');
  return RedisMock;
});
```

### Mock Prisma Client

```typescript
// Test setup
const mockPrisma = {
  campaign: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

const module = await Test.createTestingModule({
  providers: [
    CampaignService,
    {
      provide: PrismaService,
      useValue: mockPrisma,
    },
  ],
}).compile();
```

---

**Generated with Claude Code** | Last updated: 2025-11-07
