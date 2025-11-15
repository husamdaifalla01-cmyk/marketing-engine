# Frontend Patterns

**Version**: 1.0.0
**Framework**: Next.js 14 (App Router)
**UI Library**: React 18
**Last Updated**: 2025-11-07

---

## Next.js 14 App Router

### Directory Structure
```
src/app/
├── layout.tsx                    # Root layout
├── page.tsx                      # Home page
├── error.tsx                     # Error boundary
├── loading.tsx                   # Loading UI
├── not-found.tsx                 # 404 page
├── workflows/
│   ├── page.tsx                  # /workflows
│   ├── [id]/
│   │   ├── page.tsx              # /workflows/:id
│   │   └── edit/page.tsx         # /workflows/:id/edit
│   └── new/page.tsx              # /workflows/new
├── campaigns/
│   ├── page.tsx
│   └── [id]/page.tsx
└── api/
    └── route.ts                  # API route handler
```

---

## Server Components (Default)

### When to Use Server Components
- ✅ Data fetching from API
- ✅ Direct database access (if using Prisma)
- ✅ Reading environment variables
- ✅ Keeping sensitive logic on server
- ✅ Reducing client bundle size

```typescript
// Server Component (default)
import { getCampaign } from '@/lib/api/campaigns';

interface CampaignPageProps {
  params: { id: string };
}

export default async function CampaignPage({ params }: CampaignPageProps) {
  // Direct async data fetching
  const campaign = await getCampaign(params.id);

  return (
    <div>
      <h1>{campaign.name}</h1>
      <p>{campaign.description}</p>
    </div>
  );
}

// Generate metadata
export async function generateMetadata({ params }: CampaignPageProps) {
  const campaign = await getCampaign(params.id);

  return {
    title: campaign.name,
    description: campaign.description,
  };
}
```

---

## Client Components

### When to Use Client Components
- ✅ Event listeners (onClick, onChange, etc.)
- ✅ State management (useState, useReducer)
- ✅ Effects (useEffect)
- ✅ Browser APIs (localStorage, window, etc.)
- ✅ Custom hooks
- ✅ Interactive components

```typescript
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createCampaign } from '@/lib/api/campaigns';

export default function CampaignForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const campaign = await createCampaign({ name });
      router.push(`/campaigns/${campaign.id}`);
    } catch (error) {
      console.error('Failed to create campaign', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Campaign name"
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create Campaign'}
      </button>
    </form>
  );
}
```

---

## Server Actions

### Form Mutations with Server Actions
```typescript
// Server Action (in separate file or component)
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const CreateCampaignSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
});

export async function createCampaign(formData: FormData) {
  // Validate input
  const validated = CreateCampaignSchema.parse({
    name: formData.get('name'),
    description: formData.get('description'),
    startDate: formData.get('startDate'),
    endDate: formData.get('endDate'),
  });

  // Call API
  const response = await fetch(`${process.env.API_URL}/campaigns`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(validated),
  });

  if (!response.ok) {
    throw new Error('Failed to create campaign');
  }

  const campaign = await response.json();

  // Revalidate cache
  revalidatePath('/campaigns');

  // Redirect to new campaign
  redirect(`/campaigns/${campaign.id}`);
}

// Usage in Client Component
'use client';

import { useFormStatus } from 'react-dom';
import { createCampaign } from '@/app/actions/campaigns';

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Creating...' : 'Create Campaign'}
    </button>
  );
}

export default function CampaignForm() {
  return (
    <form action={createCampaign}>
      <input name="name" placeholder="Campaign name" required />
      <input name="description" placeholder="Description" />
      <input name="startDate" type="date" required />
      <input name="endDate" type="date" required />
      <SubmitButton />
    </form>
  );
}
```

---

## Data Fetching with React Query

### Setup
```typescript
// app/providers.tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,  // 1 minute
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

### Query Hook
```typescript
'use client';

import { useQuery } from '@tanstack/react-query';
import { getCampaigns } from '@/lib/api/campaigns';

export function CampaignList() {
  const {
    data: campaigns,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['campaigns'],
    queryFn: getCampaigns,
  });

  if (isLoading) return <div>Loading campaigns...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <ul>
      {campaigns.map((campaign) => (
        <li key={campaign.id}>{campaign.name}</li>
      ))}
    </ul>
  );
}
```

### Mutation Hook
```typescript
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createCampaign } from '@/lib/api/campaigns';
import { toast } from 'sonner';

export function CampaignForm() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createCampaign,
    onSuccess: () => {
      // Invalidate and refetch campaigns list
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Campaign created successfully!');
    },
    onError: (error) => {
      toast.error(`Failed to create campaign: ${error.message}`);
    },
  });

  const handleSubmit = (data: CreateCampaignDto) => {
    mutation.mutate(data);
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(data); }}>
      {/* form fields */}
      <button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? 'Creating...' : 'Create'}
      </button>
    </form>
  );
}
```

---

## Component Hierarchy (Atomic Design)

### Atoms (Basic Building Blocks)
```typescript
// components/ui/button.tsx
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'default',
  size = 'md',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium transition-colors',
        {
          'bg-primary text-white hover:bg-primary/90': variant === 'default',
          'bg-destructive text-white hover:bg-destructive/90': variant === 'destructive',
          'border border-input hover:bg-accent': variant === 'outline',
          'hover:bg-accent hover:text-accent-foreground': variant === 'ghost',
        },
        {
          'h-9 px-3 text-sm': size === 'sm',
          'h-10 px-4': size === 'md',
          'h-11 px-8 text-lg': size === 'lg',
        },
        className
      )}
      {...props}
    />
  );
}
```

### Molecules (Simple Components)
```typescript
// components/campaign/campaign-card.tsx
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Campaign } from '@/types';

interface CampaignCardProps {
  campaign: Campaign;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function CampaignCard({ campaign, onEdit, onDelete }: CampaignCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{campaign.name}</CardTitle>
          <Badge variant={campaign.status === 'ACTIVE' ? 'success' : 'default'}>
            {campaign.status}
          </Badge>
        </div>
        <CardDescription>{campaign.description}</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button variant="outline" size="sm" onClick={() => onEdit(campaign.id)}>
          Edit
        </Button>
        <Button variant="destructive" size="sm" onClick={() => onDelete(campaign.id)}>
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}
```

### Organisms (Complex Components)
```typescript
// components/campaign/campaign-list.tsx
'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CampaignCard } from './campaign-card';
import { CampaignFilters } from './campaign-filters';
import { Pagination } from '@/components/ui/pagination';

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
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

## State Management with Zustand

### Store Definition
```typescript
// lib/stores/campaign-store.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { Campaign } from '@/types';

interface CampaignState {
  campaigns: Campaign[];
  selectedCampaign: Campaign | null;
  setCampaigns: (campaigns: Campaign[]) => void;
  selectCampaign: (campaign: Campaign | null) => void;
  addCampaign: (campaign: Campaign) => void;
  updateCampaign: (id: string, updates: Partial<Campaign>) => void;
  removeCampaign: (id: string) => void;
}

export const useCampaignStore = create<CampaignState>()(
  devtools(
    persist(
      (set) => ({
        campaigns: [],
        selectedCampaign: null,

        setCampaigns: (campaigns) => set({ campaigns }),

        selectCampaign: (campaign) => set({ selectedCampaign: campaign }),

        addCampaign: (campaign) =>
          set((state) => ({
            campaigns: [...state.campaigns, campaign],
          })),

        updateCampaign: (id, updates) =>
          set((state) => ({
            campaigns: state.campaigns.map((c) =>
              c.id === id ? { ...c, ...updates } : c
            ),
          })),

        removeCampaign: (id) =>
          set((state) => ({
            campaigns: state.campaigns.filter((c) => c.id !== id),
          })),
      }),
      { name: 'campaign-store' }
    )
  )
);
```

### Usage in Components
```typescript
'use client';

import { useCampaignStore } from '@/lib/stores/campaign-store';

export function CampaignSelector() {
  const campaigns = useCampaignStore((state) => state.campaigns);
  const selectCampaign = useCampaignStore((state) => state.selectCampaign);

  return (
    <select onChange={(e) => {
      const campaign = campaigns.find((c) => c.id === e.target.value);
      selectCampaign(campaign ?? null);
    }}>
      <option value="">Select a campaign</option>
      {campaigns.map((campaign) => (
        <option key={campaign.id} value={campaign.id}>
          {campaign.name}
        </option>
      ))}
    </select>
  );
}
```

---

## Styling with Tailwind CSS

### Utility Classes
```typescript
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
  <h2 className="text-2xl font-bold text-gray-900">Campaign Name</h2>
  <span className="px-3 py-1 text-sm font-medium text-green-800 bg-green-100 rounded-full">
    Active
  </span>
</div>
```

### Using cn() Helper
```typescript
import { cn } from '@/lib/utils';

function Button({ active, className }: { active: boolean; className?: string }) {
  return (
    <button
      className={cn(
        'px-4 py-2 rounded-md font-medium transition-colors',
        active ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800',
        className
      )}
    >
      Click me
    </button>
  );
}
```

---

## Forms with React Hook Form + Zod

### Form Setup
```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const campaignSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
  budget: z.number().min(0).optional(),
});

type CampaignFormData = z.infer<typeof campaignSchema>;

export function CampaignForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CampaignFormData>({
    resolver: zodResolver(campaignSchema),
  });

  const onSubmit = async (data: CampaignFormData) => {
    await createCampaign(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="name">Campaign Name</label>
        <input
          id="name"
          {...register('name')}
          className="border rounded px-3 py-2 w-full"
        />
        {errors.name && (
          <p className="text-red-500 text-sm">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          {...register('description')}
          className="border rounded px-3 py-2 w-full"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        {isSubmitting ? 'Creating...' : 'Create Campaign'}
      </button>
    </form>
  );
}
```

---

## Tiptap Rich Text Editor

### Editor Setup
```typescript
'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

export function RichTextEditor({ content, onChange }: {
  content: string;
  onChange: (html: string) => void;
}) {
  const editor = useEditor({
    extensions: [StarterKit],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  return (
    <div className="border rounded-lg">
      <div className="border-b p-2 flex gap-2">
        <button
          onClick={() => editor?.chain().focus().toggleBold().run()}
          className={editor?.isActive('bold') ? 'bg-gray-200' : ''}
        >
          Bold
        </button>
        <button
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          className={editor?.isActive('italic') ? 'bg-gray-200' : ''}
        >
          Italic
        </button>
      </div>
      <EditorContent editor={editor} className="p-4" />
    </div>
  );
}
```

---

**Generated with Claude Code** | Last updated: 2025-11-07
