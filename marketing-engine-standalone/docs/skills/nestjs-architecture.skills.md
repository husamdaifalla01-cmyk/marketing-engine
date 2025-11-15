# NestJS Architecture Patterns

**Version**: 1.0.0
**Framework**: NestJS 10
**Last Updated**: 2025-11-07

---

## Core Architecture Pattern

### Request Flow: Controller → Service → Repository

```
HTTP Request
    ↓
Global Guards (Auth, Rate Limiting)
    ↓
Controller (Routing, Validation)
    ↓
Service (Business Logic)
    ↓
Repository (Data Access)
    ↓
Prisma Client
    ↓
PostgreSQL Database
    ↓
Response
```

---

## Module Organization

### Module Structure
```typescript
@Module({
  imports: [
    PrismaModule,           // Database access
    BullModule.registerQueue({
      name: 'campaign-queue',
    }),
  ],
  controllers: [
    CampaignController,
    OfferController,
  ],
  providers: [
    CampaignService,
    OfferService,
    CampaignRepository,
  ],
  exports: [
    CampaignService,       // Export for other modules
  ],
})
export class CampaignModule {}
```

### Module Best Practices
1. **Single Responsibility**: Each module handles one domain
2. **Exports**: Only export what other modules need
3. **Imports**: Import only required modules
4. **Providers**: Services, repositories, and utilities

---

## Controllers

### Controller Patterns

**✅ GOOD - Proper Controller**:
```typescript
@Controller('campaigns')
@UseGuards(JwtAuthGuard)
@ApiTags('Campaigns')
export class CampaignController {
  constructor(
    private readonly campaignService: CampaignService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new campaign' })
  @ApiResponse({ status: 201, type: Campaign })
  async create(
    @Body() dto: CreateCampaignDto,
    @CurrentUser() user: User,
  ): Promise<Campaign> {
    return await this.campaignService.create(dto, user.id);
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: 'string' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Campaign> {
    return await this.campaignService.findById(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCampaignDto,
  ): Promise<Campaign> {
    return await this.campaignService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.campaignService.remove(id);
  }
}
```

**❌ BAD - Business Logic in Controller**:
```typescript
@Controller('campaigns')
export class CampaignController {
  @Post()
  async create(@Body() dto: any) {
    // ❌ Don't do business logic here
    const campaign = await this.prisma.campaign.create({ data: dto });
    await this.redis.set(`campaign:${campaign.id}`, campaign);
    await this.queue.add('notify', { campaignId: campaign.id });
    return campaign;
  }
}
```

### Controller Responsibilities
- ✅ Route definitions and HTTP methods
- ✅ Request validation (via DTOs)
- ✅ Response transformation
- ✅ Authentication/authorization guards
- ❌ Business logic
- ❌ Direct database access
- ❌ Complex calculations

---

## Services

### Service Patterns

**✅ GOOD - Well-Structured Service**:
```typescript
@Injectable()
export class CampaignService {
  private readonly logger = new Logger(CampaignService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
    @InjectQueue('campaign-execution') private readonly queue: Queue,
  ) {}

  async create(dto: CreateCampaignDto, userId: string): Promise<Campaign> {
    this.logger.log(`Creating campaign: ${dto.name}`);

    // Validate business rules
    await this.validateCampaignDates(dto.startDate, dto.endDate);

    // Create campaign
    const campaign = await this.prisma.campaign.create({
      data: {
        ...dto,
        userId,
        status: CampaignStatus.DRAFT,
      },
    });

    // Emit event for other services
    this.eventEmitter.emit('campaign.created', campaign);

    // Queue async processing
    if (dto.autoStart) {
      await this.queue.add('execute-campaign', { campaignId: campaign.id });
    }

    return campaign;
  }

  async findById(id: string): Promise<Campaign> {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id },
      include: {
        offers: true,
        analytics: true,
      },
    });

    if (!campaign) {
      throw new NotFoundException(`Campaign ${id} not found`);
    }

    return campaign;
  }

  private async validateCampaignDates(
    startDate: Date,
    endDate: Date,
  ): Promise<void> {
    if (startDate >= endDate) {
      throw new BadRequestException('End date must be after start date');
    }

    if (startDate < new Date()) {
      throw new BadRequestException('Start date cannot be in the past');
    }
  }
}
```

### Service Best Practices
1. **Single Responsibility**: One service per domain entity
2. **Dependency Injection**: Constructor injection for all dependencies
3. **Error Handling**: Throw appropriate HTTP exceptions
4. **Logging**: Log important operations
5. **Transactions**: Use Prisma transactions for multi-step operations
6. **Events**: Emit events for cross-module communication

---

## Dependency Injection

### Constructor Injection Pattern
```typescript
@Injectable()
export class ComplexService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: LoggerService,
    private readonly config: ConfigService,
    private readonly eventEmitter: EventEmitter2,
    @InjectQueue('my-queue') private readonly queue: Queue,
    @Inject('CACHE_MANAGER') private readonly cache: Cache,
  ) {}
}
```

### Custom Providers
```typescript
// Value provider
{
  provide: 'API_KEY',
  useValue: process.env.ANTHROPIC_API_KEY,
}

// Factory provider
{
  provide: 'ASYNC_CONNECTION',
  useFactory: async (config: ConfigService) => {
    const connection = await createConnection(config.get('DB_URL'));
    return connection;
  },
  inject: [ConfigService],
}

// Class provider
{
  provide: 'ICampaignService',
  useClass: CampaignService,
}
```

---

## Data Transfer Objects (DTOs)

### DTO Validation Pattern

```typescript
import { IsString, IsDate, IsOptional, IsEnum, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCampaignDto {
  @ApiProperty({ description: 'Campaign name', example: 'Summer Sale 2025' })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: 'Campaign description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Campaign start date' })
  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @ApiProperty({ description: 'Campaign end date' })
  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @ApiProperty({
    description: 'Marketing channels',
    enum: MarketingChannel,
    isArray: true,
  })
  @IsEnum(MarketingChannel, { each: true })
  channels: MarketingChannel[];

  @ApiProperty({ description: 'Budget in dollars', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  budget?: number;
}
```

### DTO Inheritance
```typescript
// Base DTO
export class CreateCampaignDto {
  // ... properties
}

// Update DTO inherits and makes all fields optional
export class UpdateCampaignDto extends PartialType(CreateCampaignDto) {}

// Omit specific fields
export class PublicCampaignDto extends OmitType(Campaign, ['userId', 'budget']) {}

// Pick specific fields
export class CampaignSummaryDto extends PickType(Campaign, ['id', 'name', 'status']) {}
```

---

## Global Exception Filter

### Standard Error Response

```typescript
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: any = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object') {
        message = (exceptionResponse as any).message || message;
        errors = (exceptionResponse as any).errors;
      } else {
        message = exceptionResponse as string;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    // Log error
    this.logger.error(
      `${request.method} ${request.url} - ${status} - ${message}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    // Send response
    response.status(status).json({
      statusCode: status,
      message,
      errors,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}

// Register globally in main.ts
app.useGlobalFilters(new AllExceptionsFilter());
```

---

## Interceptors

### Logging Interceptor
```typescript
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body } = request;
    const now = Date.now();

    this.logger.log(`${method} ${url} - Body: ${JSON.stringify(body)}`);

    return next.handle().pipe(
      tap(() => {
        const responseTime = Date.now() - now;
        this.logger.log(`${method} ${url} - ${responseTime}ms`);
      }),
    );
  }
}
```

### Transform Interceptor
```typescript
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    return next.handle().pipe(
      map(data => ({
        success: true,
        data,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}

interface Response<T> {
  success: boolean;
  data: T;
  timestamp: string;
}
```

---

## Guards

### JWT Auth Guard
```typescript
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      throw err || new UnauthorizedException('Invalid token');
    }
    return user;
  }
}
```

### Role-Based Guard
```typescript
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some(role => user.roles?.includes(role));
  }
}

// Usage with decorator
@SetMetadata('roles', [Role.ADMIN])
@UseGuards(JwtAuthGuard, RolesGuard)
@Get('admin')
async adminOnly() {
  return 'Admin access granted';
}
```

---

## Pipes

### Custom Validation Pipe
```typescript
@Injectable()
export class ParseObjectIdPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (!Types.ObjectId.isValid(value)) {
      throw new BadRequestException('Invalid ObjectId');
    }
    return value;
  }
}

// Usage
@Get(':id')
async findOne(@Param('id', ParseObjectIdPipe) id: string) {
  return this.service.findOne(id);
}
```

---

## Event-Driven Architecture

### Event Emitter Pattern
```typescript
// Emit events
this.eventEmitter.emit('campaign.created', {
  campaignId: campaign.id,
  userId: user.id,
  timestamp: new Date(),
});

// Listen to events
@OnEvent('campaign.created')
async handleCampaignCreated(payload: CampaignCreatedEvent) {
  this.logger.log(`Campaign created: ${payload.campaignId}`);
  await this.notificationService.notifyStakeholders(payload);
}

// Async event handling
@OnEvent('campaign.updated', { async: true })
async handleCampaignUpdated(payload: CampaignUpdatedEvent) {
  // Handle asynchronously
}
```

---

## WebSocket Gateways

### Gateway Pattern
```typescript
@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class AnalyticsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(AnalyticsGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('subscribe-campaign')
  handleSubscribe(
    @MessageBody() data: { campaignId: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.join(`campaign:${data.campaignId}`);
    return { event: 'subscribed', data: { campaignId: data.campaignId } };
  }

  // Emit to specific room
  emitCampaignUpdate(campaignId: string, data: any) {
    this.server.to(`campaign:${campaignId}`).emit('campaign-update', data);
  }
}
```

---

## Testing

### Service Unit Test
```typescript
describe('CampaignService', () => {
  let service: CampaignService;
  let prisma: PrismaService;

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
            },
          },
        },
      ],
    }).compile();

    service = module.get<CampaignService>(CampaignService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should create a campaign', async () => {
    const dto: CreateCampaignDto = { name: 'Test', ... };
    const expected = { id: '1', ...dto };

    jest.spyOn(prisma.campaign, 'create').mockResolvedValue(expected);

    const result = await service.create(dto, 'user-1');

    expect(result).toEqual(expected);
    expect(prisma.campaign.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ name: 'Test' }),
    });
  });
});
```

---

**Generated with Claude Code** | Last updated: 2025-11-07
