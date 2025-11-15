# AI Integration Skills

**Version**: 1.0.0
**Primary AI**: Anthropic Claude 3.5 Sonnet
**Fallback**: OpenAI GPT-4
**Last Updated**: 2025-11-07

---

## AI Provider Architecture

### Two-Tier Strategy

```
Request
    ↓
AiOrchestrationService
    ↓
Try: ClaudeService (Primary)
    ↓ (on failure)
Fallback: OpenAIService
    ↓
Response
```

---

## Claude Service (Primary Provider)

### Setup & Configuration

```typescript
// apps/api/src/marketing/ai/claude.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';

@Injectable()
export class ClaudeService {
  private readonly logger = new Logger(ClaudeService.name);
  private readonly client: Anthropic;
  private readonly model = 'claude-3-5-sonnet-20241022';

  constructor(private readonly config: ConfigService) {
    this.client = new Anthropic({
      apiKey: config.get<string>('ANTHROPIC_API_KEY'),
    });
  }

  async generate(prompt: string, options?: GenerateOptions): Promise<string> {
    try {
      this.logger.log(`Generating content with Claude (${this.model})`);

      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: options?.maxTokens ?? 4096,
        temperature: options?.temperature ?? 0.7,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        system: options?.systemPrompt,
      });

      const content = response.content[0];
      if (content.type === 'text') {
        return content.text;
      }

      throw new Error('Unexpected response format from Claude');
    } catch (error) {
      this.logger.error(`Claude generation failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  async generateWithTools(
    prompt: string,
    tools: Tool[],
    options?: GenerateOptions
  ): Promise<GenerateWithToolsResponse> {
    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: options?.maxTokens ?? 4096,
      temperature: options?.temperature ?? 0.7,
      messages: [{ role: 'user', content: prompt }],
      tools: tools.map(tool => ({
        name: tool.name,
        description: tool.description,
        input_schema: tool.inputSchema,
      })),
    });

    return {
      content: response.content,
      stopReason: response.stop_reason,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };
  }

  async generateStream(
    prompt: string,
    options?: GenerateOptions
  ): Promise<AsyncIterable<string>> {
    const stream = await this.client.messages.stream({
      model: this.model,
      max_tokens: options?.maxTokens ?? 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    return this.processStream(stream);
  }

  private async *processStream(
    stream: any
  ): AsyncIterable<string> {
    for await (const chunk of stream) {
      if (
        chunk.type === 'content_block_delta' &&
        chunk.delta.type === 'text_delta'
      ) {
        yield chunk.delta.text;
      }
    }
  }
}

interface GenerateOptions {
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
}
```

---

## OpenAI Service (Fallback Provider)

### Setup & Configuration

```typescript
// apps/api/src/marketing/ai/openai.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class OpenAIService {
  private readonly logger = new Logger(OpenAIService.name);
  private readonly client: OpenAI;
  private readonly model = 'gpt-4-turbo-preview';

  constructor(private readonly config: ConfigService) {
    this.client = new OpenAI({
      apiKey: config.get<string>('OPENAI_API_KEY'),
    });
  }

  async generate(prompt: string, options?: GenerateOptions): Promise<string> {
    try {
      this.logger.log(`Generating content with OpenAI (${this.model})`);

      const response = await this.client.chat.completions.create({
        model: this.model,
        max_tokens: options?.maxTokens ?? 4096,
        temperature: options?.temperature ?? 0.7,
        messages: [
          ...(options?.systemPrompt
            ? [{ role: 'system' as const, content: options.systemPrompt }]
            : []),
          { role: 'user' as const, content: prompt },
        ],
      });

      return response.choices[0].message.content ?? '';
    } catch (error) {
      this.logger.error(`OpenAI generation failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  async generateStream(
    prompt: string,
    options?: GenerateOptions
  ): Promise<AsyncIterable<string>> {
    const stream = await this.client.chat.completions.create({
      model: this.model,
      max_tokens: options?.maxTokens ?? 4096,
      messages: [{ role: 'user', content: prompt }],
      stream: true,
    });

    return this.processStream(stream);
  }

  private async *processStream(stream: any): AsyncIterable<string> {
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  }
}
```

---

## AI Orchestration Service

### Provider Selection & Fallback Logic

```typescript
// apps/api/src/marketing/ai/ai-orchestration.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ClaudeService } from './claude.service';
import { OpenAIService } from './openai.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AiOrchestrationService {
  private readonly logger = new Logger(AiOrchestrationService.name);
  private claudeFailureCount = 0;
  private readonly maxFailuresBeforeFallback = 3;

  constructor(
    private readonly claudeService: ClaudeService,
    private readonly openAIService: OpenAIService,
    private readonly config: ConfigService,
  ) {}

  async generate(prompt: string, options?: GenerateOptions): Promise<AiResponse> {
    const startTime = Date.now();

    // Try Claude first (unless it's failed too many times)
    if (this.claudeFailureCount < this.maxFailuresBeforeFallback) {
      try {
        const content = await this.claudeService.generate(prompt, options);
        this.claudeFailureCount = 0; // Reset on success

        return {
          content,
          provider: 'claude',
          model: 'claude-3-5-sonnet-20241022',
          latency: Date.now() - startTime,
        };
      } catch (error) {
        this.claudeFailureCount++;
        this.logger.warn(
          `Claude failed (${this.claudeFailureCount}/${this.maxFailuresBeforeFallback}): ${error.message}`
        );

        // If we haven't hit the limit, don't fallback yet
        if (this.claudeFailureCount < this.maxFailuresBeforeFallback) {
          throw error;
        }
      }
    }

    // Fallback to OpenAI
    this.logger.log('Falling back to OpenAI');

    try {
      const content = await this.openAIService.generate(prompt, options);

      return {
        content,
        provider: 'openai',
        model: 'gpt-4-turbo-preview',
        latency: Date.now() - startTime,
      };
    } catch (error) {
      this.logger.error('Both AI providers failed', error.stack);
      throw new Error('AI generation failed: All providers unavailable');
    }
  }

  async generateStream(
    prompt: string,
    options?: GenerateOptions
  ): Promise<AsyncIterable<AiStreamChunk>> {
    try {
      const stream = await this.claudeService.generateStream(prompt, options);
      return this.wrapStream(stream, 'claude');
    } catch (error) {
      this.logger.warn('Claude streaming failed, falling back to OpenAI');
      const stream = await this.openAIService.generateStream(prompt, options);
      return this.wrapStream(stream, 'openai');
    }
  }

  private async *wrapStream(
    stream: AsyncIterable<string>,
    provider: 'claude' | 'openai'
  ): AsyncIterable<AiStreamChunk> {
    for await (const chunk of stream) {
      yield {
        content: chunk,
        provider,
      };
    }
  }
}

interface AiResponse {
  content: string;
  provider: 'claude' | 'openai';
  model: string;
  latency: number;
}

interface AiStreamChunk {
  content: string;
  provider: 'claude' | 'openai';
}
```

---

## Content Generation Patterns

### Blog Post Generation

```typescript
// apps/api/src/marketing/services/content-generation/blog-post-generation.service.ts
@Injectable()
export class BlogPostGenerationService {
  constructor(
    private readonly aiOrchestration: AiOrchestrationService,
    private readonly antiHallucination: AntiHallucinationService,
  ) {}

  async generateBlogPost(request: GenerateBlogPostDto): Promise<BlogPost> {
    // 1. Generate blog post outline
    const outline = await this.generateOutline(request);

    // 2. Generate full content
    const content = await this.generateContent(outline, request);

    // 3. Validate for hallucinations
    const validation = await this.antiHallucination.validate(content);

    if (!validation.isValid) {
      // Regenerate with stricter constraints
      return this.regenerateWithConstraints(request, validation.issues);
    }

    // 4. Generate SEO metadata
    const seo = await this.generateSEO(content);

    return {
      title: outline.title,
      content,
      outline,
      seo,
      metadata: {
        provider: 'claude',
        generatedAt: new Date(),
      },
    };
  }

  private async generateOutline(request: GenerateBlogPostDto): Promise<Outline> {
    const prompt = `
Generate a detailed blog post outline for the following topic:

Topic: ${request.topic}
Target Audience: ${request.targetAudience}
Tone: ${request.tone}
Keywords: ${request.keywords.join(', ')}

Requirements:
- Create 5-7 main sections
- Each section should have 2-3 subsections
- Include a compelling introduction and conclusion
- Incorporate SEO keywords naturally

Format the outline as JSON with the following structure:
{
  "title": "Blog Post Title",
  "sections": [
    {
      "heading": "Section Title",
      "subsections": ["Subsection 1", "Subsection 2"]
    }
  ]
}
`;

    const response = await this.aiOrchestration.generate(prompt, {
      temperature: 0.7,
      maxTokens: 2000,
    });

    return JSON.parse(response);
  }

  private async generateContent(
    outline: Outline,
    request: GenerateBlogPostDto
  ): Promise<string> {
    const prompt = `
Write a complete blog post based on the following outline:

${JSON.stringify(outline, null, 2)}

Requirements:
- Target audience: ${request.targetAudience}
- Tone: ${request.tone}
- Word count: ${request.wordCount ?? 1500} words
- Include practical examples and actionable insights
- Use subheadings (H2, H3) for structure
- Write in markdown format
- Include a compelling introduction that hooks the reader
- End with a strong call-to-action

Additional context:
${request.context ?? 'N/A'}
`;

    const response = await this.aiOrchestration.generate(prompt, {
      temperature: 0.8,
      maxTokens: 4096,
    });

    return response;
  }
}
```

---

## Anti-Hallucination Service

### Content Validation & Fact-Checking

```typescript
// apps/api/src/marketing/services/validation/anti-hallucination.service.ts
@Injectable()
export class AntiHallucinationService {
  private readonly logger = new Logger(AntiHallucinationService.name);

  constructor(
    private readonly aiOrchestration: AiOrchestrationService,
  ) {}

  async validate(content: string): Promise<ValidationResult> {
    // 1. Extract factual claims
    const claims = await this.extractClaims(content);

    if (claims.length === 0) {
      return {
        isValid: true,
        confidence: 1.0,
        flaggedClaims: [],
      };
    }

    // 2. Verify each claim
    const verifications = await Promise.all(
      claims.map(claim => this.verifyClaim(claim))
    );

    // 3. Calculate confidence score
    const verifiedCount = verifications.filter(v => v.verified).length;
    const confidence = verifiedCount / verifications.length;

    // 4. Flag unverified claims
    const flaggedClaims = verifications
      .filter(v => !v.verified)
      .map(v => ({
        claim: v.claim,
        reason: v.reason,
        confidence: v.confidence,
      }));

    return {
      isValid: confidence >= 0.8,  // 80% threshold
      confidence,
      flaggedClaims,
      totalClaims: claims.length,
      verifiedClaims: verifiedCount,
    };
  }

  private async extractClaims(content: string): Promise<string[]> {
    const prompt = `
Analyze the following content and extract all factual claims that can be verified:

${content}

Return a JSON array of claims. Focus on:
- Statistics and numbers
- Historical facts
- Scientific claims
- Product features or capabilities
- Definitive statements about tools, technologies, or companies

Format: ["claim 1", "claim 2", ...]
`;

    const response = await this.aiOrchestration.generate(prompt, {
      temperature: 0.3,  // Low temperature for consistency
      maxTokens: 2000,
    });

    try {
      return JSON.parse(response);
    } catch (error) {
      this.logger.warn('Failed to parse claims, returning empty array');
      return [];
    }
  }

  private async verifyClaim(claim: string): Promise<ClaimVerification> {
    const prompt = `
Evaluate the following claim for factual accuracy:

Claim: "${claim}"

Provide a verification analysis with:
1. Confidence level (0.0 to 1.0)
2. Whether the claim is verified (true/false)
3. Reasoning for your assessment

Format as JSON:
{
  "verified": boolean,
  "confidence": number,
  "reason": "explanation"
}
`;

    const response = await this.aiOrchestration.generate(prompt, {
      temperature: 0.2,
      maxTokens: 500,
    });

    try {
      const result = JSON.parse(response);
      return {
        claim,
        ...result,
      };
    } catch (error) {
      this.logger.warn(`Failed to verify claim: ${claim}`);
      return {
        claim,
        verified: false,
        confidence: 0,
        reason: 'Verification failed',
      };
    }
  }
}

interface ValidationResult {
  isValid: boolean;
  confidence: number;
  flaggedClaims: FlaggedClaim[];
  totalClaims?: number;
  verifiedClaims?: number;
}

interface ClaimVerification {
  claim: string;
  verified: boolean;
  confidence: number;
  reason: string;
}
```

---

## Token Optimization

### Cost Management Strategies

```typescript
@Injectable()
export class TokenOptimizationService {
  private readonly logger = new Logger(TokenOptimizationService.name);

  // Estimate tokens (rough approximation: 1 token ≈ 4 characters)
  estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }

  // Truncate content to fit token limit
  truncateToTokenLimit(text: string, maxTokens: number): string {
    const estimatedTokens = this.estimateTokens(text);

    if (estimatedTokens <= maxTokens) {
      return text;
    }

    const ratio = maxTokens / estimatedTokens;
    const targetLength = Math.floor(text.length * ratio * 0.95); // 5% buffer

    return text.substring(0, targetLength) + '...';
  }

  // Calculate cost estimate
  calculateCost(inputTokens: number, outputTokens: number, provider: 'claude' | 'openai'): number {
    const costs = {
      claude: {
        input: 0.003 / 1000,   // $0.003 per 1K input tokens
        output: 0.015 / 1000,  // $0.015 per 1K output tokens
      },
      openai: {
        input: 0.01 / 1000,    // $0.01 per 1K input tokens
        output: 0.03 / 1000,   // $0.03 per 1K output tokens
      },
    };

    const rate = costs[provider];
    return (inputTokens * rate.input) + (outputTokens * rate.output);
  }

  // Log usage for monitoring
  logUsage(usage: UsageStats): void {
    const cost = this.calculateCost(usage.inputTokens, usage.outputTokens, usage.provider);

    this.logger.log(
      `AI Usage - Provider: ${usage.provider}, ` +
      `Input: ${usage.inputTokens}, Output: ${usage.outputTokens}, ` +
      `Cost: $${cost.toFixed(4)}, Latency: ${usage.latency}ms`
    );
  }
}
```

---

## Prompt Engineering Best Practices

### Effective Prompt Structure

```typescript
// ✅ GOOD - Clear, structured prompt
const prompt = `
Task: Generate a marketing email for a product launch

Product Details:
- Name: DryJets Marketing Platform
- Target Audience: Small business owners
- Key Features: AI-powered content generation, multi-channel campaigns, analytics
- Price: $99/month

Requirements:
- Subject line (max 60 characters)
- Email body (300-400 words)
- Tone: Professional yet friendly
- Include 1-2 compelling benefits
- End with clear call-to-action

Format as JSON:
{
  "subject": "...",
  "body": "...",
  "cta": "..."
}
`;

// ❌ BAD - Vague, unstructured prompt
const prompt = 'Write a marketing email for our product';
```

---

## Rate Limiting & Error Handling

```typescript
@Injectable()
export class AiRateLimiter {
  private readonly requests = new Map<string, number[]>();
  private readonly limit = 50; // requests per hour per user

  async checkLimit(userId: string): Promise<boolean> {
    const now = Date.now();
    const userRequests = this.requests.get(userId) ?? [];

    // Remove requests older than 1 hour
    const recentRequests = userRequests.filter(
      timestamp => now - timestamp < 3600000
    );

    if (recentRequests.length >= this.limit) {
      throw new TooManyRequestsException(
        `Rate limit exceeded: ${this.limit} requests per hour`
      );
    }

    // Add current request
    recentRequests.push(now);
    this.requests.set(userId, recentRequests);

    return true;
  }
}
```

---

**Generated with Claude Code** | Last updated: 2025-11-07
