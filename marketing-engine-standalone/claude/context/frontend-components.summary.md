# Frontend Components Summary

**Purpose**: Quick reference for frontend structure and components
**Location**: `apps/marketing-admin/src/`
**Last Updated**: 2025-11-07
**Framework**: Next.js 14 (App Router) + React 18

---

## Architecture Overview

```
apps/marketing-admin/src/
├── app/                    # Next.js App Router (Pages)
│   ├── workflows/
│   ├── campaigns/
│   ├── analytics/
│   ├── content/
│   ├── settings/
│   └── layout.tsx
├── components/             # 20+ Component Directories
│   ├── dashboard/
│   ├── editor/
│   ├── marketing/
│   └── ui/
├── lib/                    # Utilities & Hooks
│   ├── api/                # API Client
│   ├── hooks/              # Custom Hooks
│   ├── stores/             # Zustand State
│   └── utils/              # Helper Functions
├── types/                  # TypeScript Definitions
└── stories/                # Storybook Stories (13+)
```

---

## Page Structure (App Router)

### 1. Workflows (`/workflows`)

**Location**: `app/workflows/`

**Pages**:
- `/workflows` - Workflow list page
- `/workflows/new` - Create new workflow
- `/workflows/[id]` - View workflow details
- `/workflows/[id]/edit` - Edit workflow

**Key Components**:
- `WorkflowList` - Grid of workflow cards
- `WorkflowBuilder` - Visual workflow editor
- `WorkflowCanvas` - Drag-and-drop canvas
- `WorkflowNode` - Individual workflow step

---

### 2. Campaigns (`/campaigns`)

**Location**: `app/campaigns/`

**Pages**:
- `/campaigns` - Campaign list page
- `/campaigns/new` - Create campaign wizard
- `/campaigns/[id]` - Campaign dashboard
- `/campaigns/[id]/edit` - Edit campaign
- `/campaigns/[id]/analytics` - Campaign analytics

**Key Components**:
- `CampaignList` - Paginated campaign grid
- `CampaignCard` - Individual campaign card
- `CampaignForm` - Create/edit form
- `CampaignDashboard` - Overview dashboard
- `CampaignFilters` - Filter sidebar

---

### 3. Analytics (`/analytics`)

**Location**: `app/analytics/`

**Pages**:
- `/analytics` - Main analytics dashboard
- `/analytics/campaigns` - Campaign-specific analytics
- `/analytics/trends` - Trend analysis
- `/analytics/audience` - Audience insights

**Key Components**:
- `AnalyticsDashboard` - Main dashboard
- `MetricsCard` - KPI cards
- `PerformanceChart` - Recharts integration
- `TrendChart` - Trend visualization
- `AudienceSegments` - Audience breakdown

**Real-time Updates**:
```typescript
// WebSocket connection for live analytics
const socket = io(API_URL);
socket.on('campaign-update', (data) => {
  updateMetrics(data);
});
```

---

### 4. Content (`/content`)

**Location**: `app/content/`

**Pages**:
- `/content` - Content library
- `/content/blog` - Blog posts
- `/content/social` - Social media posts
- `/content/new` - Generate new content

**Key Components**:
- `ContentLibrary` - Content grid
- `ContentEditor` - Tiptap rich text editor
- `ContentGenerator` - AI content generation form
- `ContentPreview` - Preview before publishing

---

### 5. Settings (`/settings`)

**Location**: `app/settings/`

**Pages**:
- `/settings/profile` - User profile
- `/settings/integrations` - API integrations
- `/settings/team` - Team management
- `/settings/billing` - Subscription & billing

---

## Component Hierarchy (Atomic Design)

### Atoms (Basic UI Elements)

**Location**: `components/ui/`

**Components** (Radix UI + Custom):
- `Button` - Button variants (default, outline, ghost, destructive)
- `Input` - Form input
- `Label` - Form label
- `Badge` - Status badges
- `Card` - Container card
- `Avatar` - User avatar
- `Tooltip` - Tooltips
- `Switch` - Toggle switch
- `Checkbox` - Checkboxes
- `Radio` - Radio buttons
- `Select` - Dropdown select
- `Slider` - Range slider

**Usage**:
```typescript
import { Button } from '@/components/ui/button';

<Button variant="default" size="md" onClick={handleClick}>
  Click Me
</Button>
```

---

### Molecules (Simple Components)

**Location**: `components/<domain>/`

**Examples**:
- `CampaignCard` - Campaign information card
- `MetricsCard` - KPI display card
- `UserMenu` - User dropdown menu
- `SearchBar` - Search input with icon
- `DateRangePicker` - Date range selector
- `StatusBadge` - Status indicator with color
- `LoadingSpinner` - Loading state
- `EmptyState` - Empty list placeholder

**Example**:
```typescript
// components/campaign/campaign-card.tsx
export function CampaignCard({ campaign }: CampaignCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{campaign.name}</CardTitle>
        <StatusBadge status={campaign.status} />
      </CardHeader>
      <CardContent>{campaign.description}</CardContent>
      <CardFooter>
        <Button onClick={() => onEdit(campaign.id)}>Edit</Button>
      </CardFooter>
    </Card>
  );
}
```

---

### Organisms (Complex Components)

**Location**: `components/<domain>/`

**Examples**:
- `CampaignList` - Full campaign listing with filters, pagination
- `AnalyticsDashboard` - Complete analytics view
- `WorkflowBuilder` - Visual workflow editor
- `ContentEditor` - Rich text editor with toolbar
- `NavigationBar` - App navigation
- `Sidebar` - App sidebar with menu

**Example**:
```typescript
'use client';

export function CampaignList() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({});

  const { data, isLoading } = useQuery({
    queryKey: ['campaigns', page, filters],
    queryFn: () => getCampaigns({ page, ...filters }),
  });

  return (
    <div className="space-y-4">
      <CampaignFilters onChange={setFilters} />

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {data?.campaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      )}

      <Pagination
        currentPage={page}
        totalPages={data?.totalPages ?? 1}
        onPageChange={setPage}
      />
    </div>
  );
}
```

---

### Templates (Page Layouts)

**Location**: `app/`

**Layout Types**:
- `layout.tsx` - Root layout (navigation, sidebar)
- `loading.tsx` - Loading state for route
- `error.tsx` - Error boundary
- `not-found.tsx` - 404 page

**Example Layout**:
```typescript
export default function RootLayout({ children }: LayoutProps) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="flex">
            <Sidebar />
            <main className="flex-1">
              <NavigationBar />
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
```

---

## State Management

### 1. React Query (TanStack Query)

**Purpose**: Server state management

**Location**: Used throughout components

**Pattern**:
```typescript
// Fetch data
const { data, isLoading, error } = useQuery({
  queryKey: ['campaigns'],
  queryFn: getCampaigns,
  staleTime: 60 * 1000,
});

// Mutate data
const mutation = useMutation({
  mutationFn: createCampaign,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['campaigns'] });
  },
});
```

---

### 2. Zustand Stores

**Purpose**: Client-side global state

**Location**: `lib/stores/`

**Stores**:
- `useCampaignStore` - Campaign selection state
- `useUserStore` - User preferences
- `useUIStore` - UI state (sidebar open/closed, theme)

**Pattern**:
```typescript
// lib/stores/campaign-store.ts
export const useCampaignStore = create<CampaignState>()((set) => ({
  campaigns: [],
  selectedCampaign: null,
  setCampaigns: (campaigns) => set({ campaigns }),
  selectCampaign: (campaign) => set({ selectedCampaign: campaign }),
}));

// Usage in component
const campaigns = useCampaignStore((state) => state.campaigns);
const selectCampaign = useCampaignStore((state) => state.selectCampaign);
```

---

## Custom Hooks

**Location**: `lib/hooks/`

**Key Hooks**:

### useDebounce
```typescript
const debouncedValue = useDebounce(searchTerm, 500);
```

### useLocalStorage
```typescript
const [value, setValue] = useLocalStorage('key', defaultValue);
```

### useMediaQuery
```typescript
const isMobile = useMediaQuery('(max-width: 768px)');
```

### useCopyToClipboard
```typescript
const [copiedText, copy] = useCopyToClipboard();
```

---

## API Client

**Location**: `lib/api/`

**Structure**:
```
lib/api/
├── campaigns.ts        # Campaign API methods
├── analytics.ts        # Analytics API methods
├── content.ts          # Content API methods
├── workflows.ts        # Workflow API methods
└── client.ts           # Base API client
```

**Pattern**:
```typescript
// lib/api/campaigns.ts
export async function getCampaigns(params?: PaginationParams): Promise<CampaignResponse> {
  const response = await api.get('/campaigns', { params });
  return response.data;
}

export async function createCampaign(dto: CreateCampaignDto): Promise<Campaign> {
  const response = await api.post('/campaigns', dto);
  return response.data;
}
```

---

## Forms

**Pattern**: React Hook Form + Zod

**Example**:
```typescript
const schema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const form = useForm<FormData>({
  resolver: zodResolver(schema),
});

const onSubmit = async (data: FormData) => {
  await createCampaign(data);
};

<form onSubmit={form.handleSubmit(onSubmit)}>
  <Input {...form.register('name')} />
  {form.formState.errors.name && <p>{form.formState.errors.name.message}</p>}
</form>
```

---

## Rich Text Editor

**Library**: Tiptap

**Location**: `components/editor/`

**Features**:
- Bold, italic, underline
- Headings (H1-H6)
- Lists (bullet, numbered)
- Links
- Code blocks
- Images

**Usage**:
```typescript
import { RichTextEditor } from '@/components/editor';

<RichTextEditor
  content={content}
  onChange={setContent}
/>
```

---

## Charts & Visualizations

**Library**: Recharts

**Location**: `components/analytics/charts/`

**Chart Types**:
- `LineChart` - Trend over time
- `BarChart` - Comparisons
- `PieChart` - Proportions
- `AreaChart` - Cumulative data

**Example**:
```typescript
import { LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';

<LineChart data={data}>
  <XAxis dataKey="date" />
  <YAxis />
  <Tooltip />
  <Line type="monotone" dataKey="value" stroke="#8884d8" />
</LineChart>
```

---

## Styling

### Tailwind CSS

**Configuration**: `tailwind.config.js`

**Custom Theme**:
```javascript
theme: {
  extend: {
    colors: {
      primary: {...},
      secondary: {...},
    },
  },
}
```

### Dark Mode

**Provider**: `next-themes`

**Usage**:
```typescript
import { useTheme } from 'next-themes';

const { theme, setTheme } = useTheme();

<button onClick={() => setTheme('dark')}>Dark Mode</button>
```

---

## Testing

### Component Tests (Vitest)

**Location**: `__tests__/` or `.test.tsx` files

**Pattern**:
```typescript
import { render, screen } from '@testing-library/react';
import { CampaignCard } from './CampaignCard';

describe('CampaignCard', () => {
  it('renders campaign name', () => {
    const campaign = { id: '1', name: 'Test', ... };
    render(<CampaignCard campaign={campaign} />);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });
});
```

### E2E Tests (Playwright)

**Location**: `e2e/`

**Pattern**:
```typescript
test('should create campaign', async ({ page }) => {
  await page.goto('/campaigns');
  await page.click('text=New Campaign');
  await page.fill('[name="name"]', 'Test Campaign');
  await page.click('button[type="submit"]');
  await expect(page.locator('text=Campaign created')).toBeVisible();
});
```

---

## Storybook

**Location**: `stories/`

**Stories**: 13+ component stories

**Run Storybook**:
```bash
npm run storybook
```

**Example Story**:
```typescript
export default {
  title: 'Components/CampaignCard',
  component: CampaignCard,
};

export const Default = {
  args: {
    campaign: {
      id: '1',
      name: 'Test Campaign',
      status: 'ACTIVE',
    },
  },
};
```

---

## Component Index

**Total Components**: 50+

| Category | Count | Examples |
|----------|-------|----------|
| UI Atoms | 15+ | Button, Input, Badge, Card |
| Molecules | 20+ | CampaignCard, MetricsCard, SearchBar |
| Organisms | 15+ | CampaignList, Dashboard, WorkflowBuilder |

---

**Generated with Claude Code** | Last updated: 2025-11-07
