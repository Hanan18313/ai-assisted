# 常用代码模式

> 以下模式是项目中已验证的标准做法。AI 生成代码时应遵循这些模式。

## 前端页面模式

### 列表页标准结构

```typescript
export function OrderListPage() {
  const [filters, setFilters] = useState<OrderFilters>({});
  const { data, pagination, setPage } = usePaginatedQuery(
    orderKeys.list(filters),
    (tenantId) => orderService.list(tenantId, filters),
  );

  return (
    <>
      <PageHeader title="订单管理" actions={<CreateOrderButton />} />
      <OrderFilters value={filters} onChange={setFilters} />
      <DataTable
        data={data}
        columns={orderColumns}
        pagination={pagination}
        onPageChange={setPage}
      />
    </>
  );
}
```

### 详情页标准结构

```typescript
export function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { data: order, isLoading } = useQueryWithTenant(
    orderKeys.detail(orderId),
    (tenantId) => orderService.getById(tenantId, orderId),
  );

  if (isLoading) return <DetailSkeleton />;
  if (!order) return <NotFound />;

  return (
    <>
      <PageHeader title={`订单 ${order.orderNo}`} />
      <OrderInfo order={order} />
      <OrderItems items={order.items} />
      <OrderTimeline orderId={orderId} />
    </>
  );
}
```

## 后端 CRUD 模式

### Service 层标准 CRUD

```typescript
export class OrderService {
  constructor(
    private readonly repo: OrderRepository,
    private readonly eventBus: EventBus,
  ) {}

  async create(tenantId: string, input: CreateOrderInput): Promise<Order> {
    const order = await this.repo.create(tenantId, input);
    await this.eventBus.emit(new OrderCreatedEvent(order));
    return order;
  }

  async getById(tenantId: string, id: string): Promise<Order> {
    const order = await this.repo.findById(tenantId, id);
    if (!order) throw new NotFoundError('Order', id);
    return order;
  }

  async update(tenantId: string, id: string, input: UpdateOrderInput): Promise<Order> {
    const order = await this.getById(tenantId, id);
    return this.repo.update(tenantId, id, input);
  }

  async delete(tenantId: string, id: string): Promise<void> {
    await this.getById(tenantId, id);
    await this.repo.softDelete(tenantId, id);
  }
}
```

### Controller 层标准路由

```typescript
export async function orderRoutes(app: FastifyInstance) {
  app.get('/orders', { preHandler: [requireAuth] }, async (req, reply) => {
    const query = listOrdersSchema.parse(req.query);
    const result = await orderService.list(req.tenantId, query);
    return reply.send(result);
  });

  app.post('/orders', { preHandler: [requireAuth, requirePermission('orders:write')] },
    async (req, reply) => {
      const input = createOrderSchema.parse(req.body);
      const order = await orderService.create(req.tenantId, input);
      return reply.status(201).send({ data: order });
    },
  );
}
```

## 错误处理模式

### 后端全局错误处理

```typescript
app.setErrorHandler((error, request, reply) => {
  if (error instanceof AppError) {
    logger.warn('Business error', { code: error.code, message: error.message, requestId: request.id });
    return reply.status(error.statusCode).send({
      code: error.code,
      message: error.message,
      details: error.details,
    });
  }

  logger.error('Unexpected error', { error, requestId: request.id });
  return reply.status(500).send({
    code: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred',
  });
});
```

## TanStack Query Key 工厂模式

```typescript
export const orderKeys = {
  all: ['orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (filters: OrderFilters) => [...orderKeys.lists(), filters] as const,
  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
};
```
