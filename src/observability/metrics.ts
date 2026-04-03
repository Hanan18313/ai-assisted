import { metrics, type Attributes, type Counter, type Histogram, type UpDownCounter } from "@opentelemetry/api";
import type { IncomingMessage, ServerResponse } from "node:http";

const METER_NAME = "ai-collab-governance";
const METER_VERSION = "1.0.0";

function getMeter() {
  return metrics.getMeter(METER_NAME, METER_VERSION);
}

function createInstruments() {
  const meter = getMeter();

  const httpRequestsTotal: Counter = meter.createCounter("http.server.requests.total", {
    description: "HTTP 请求总数",
    unit: "1",
  });

  const httpRequestDuration: Histogram = meter.createHistogram("http.server.request.duration", {
    description: "HTTP 请求耗时",
    unit: "ms",
  });

  const externalCallDuration: Histogram = meter.createHistogram("external.call.duration", {
    description: "外部依赖调用耗时",
    unit: "ms",
  });

  const activeConnections: UpDownCounter = meter.createUpDownCounter("app.connections.active", {
    description: "当前活跃连接数（示例语义，可按实际连接池调整）",
    unit: "1",
  });

  const businessEventsTotal: Counter = meter.createCounter("business.events.total", {
    description: "业务事件总数",
    unit: "1",
  });

  const errorsTotal: Counter = meter.createCounter("app.errors.total", {
    description: "错误总数",
    unit: "1",
  });

  return {
    httpRequestsTotal,
    httpRequestDuration,
    externalCallDuration,
    activeConnections,
    businessEventsTotal,
    errorsTotal,
  };
}

const instruments = createInstruments();

export const httpRequestsTotal: Counter = instruments.httpRequestsTotal;
export const httpRequestDuration: Histogram = instruments.httpRequestDuration;
export const externalCallDuration: Histogram = instruments.externalCallDuration;
export const activeConnections: UpDownCounter = instruments.activeConnections;
export const businessEventsTotal: Counter = instruments.businessEventsTotal;
export const errorsTotal: Counter = instruments.errorsTotal;

export type MetricsMiddlewareNext = () => void;

/**
 * Node HTTP 风格中间件：在 `response` `finish` 时记录请求量与耗时。
 */
export function metricsMiddleware(
  req: IncomingMessage,
  res: ServerResponse,
  next: MetricsMiddlewareNext
): void {
  const start = process.hrtime.bigint();
  const method = req.method ?? "GET";
  const path = safePath(req);

  res.on("finish", () => {
    const durationNs = process.hrtime.bigint() - start;
    const durationMs = Number(durationNs) / 1e6;
    const statusCode = String(res.statusCode ?? 0);
    const attrs: Attributes = {
      "http.method": method,
      "http.route": path,
      "http.status_code": statusCode,
    };
    httpRequestsTotal.add(1, attrs);
    httpRequestDuration.record(durationMs, attrs);
  });

  next();
}

function safePath(req: IncomingMessage): string {
  const raw = req.url ?? "/";
  const q = raw.indexOf("?");
  return q === -1 ? raw : raw.slice(0, q);
}

/**
 * 记录外部调用耗时（由调用方在完成后 invoke）。
 */
export function recordExternalCallDuration(
  target: string,
  operation: string,
  durationMs: number,
  attributes?: Attributes
): void {
  externalCallDuration.record(durationMs, {
    "peer.service": target,
    operation,
    ...attributes,
  });
}

/**
 * 记录业务事件计数。
 */
export function recordBusinessEvent(eventName: string, attributes?: Attributes): void {
  businessEventsTotal.add(1, {
    "event.name": eventName,
    ...attributes,
  });
}

/**
 * 记录错误计数。
 */
export function recordError(errorType: string, attributes?: Attributes): void {
  errorsTotal.add(1, {
    "error.type": errorType,
    ...attributes,
  });
}
