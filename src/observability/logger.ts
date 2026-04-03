import pino, { type Logger, type LoggerOptions } from "pino";

/**
 * 业务与请求维度的结构化日志上下文（可扩展）。
 */
export interface LogContext {
  readonly requestId?: string;
  readonly traceId?: string;
  readonly spanId?: string;
  readonly userId?: string;
  readonly tenantId?: string;
  readonly correlationId?: string;
  readonly [key: string]: string | number | boolean | undefined;
}

const SENSITIVE_PATHS: readonly string[] = [
  "password",
  "*.password",
  "**.*.password",
  "token",
  "*.token",
  "**.*.token",
  "accessToken",
  "refreshToken",
  "authorization",
  "*.authorization",
  "headers.authorization",
  "req.headers.authorization",
  "cookie",
  "*.cookie",
  "headers.cookie",
  "req.headers.cookie",
  "body.password",
  "body.token",
  "body.authorization",
];

const defaultPinoOptions: LoggerOptions = {
  level: process.env.LOG_LEVEL ?? "info",
  redact: {
    paths: [...SENSITIVE_PATHS],
    censor: "[REDACTED]",
    remove: false,
  },
};

let rootLogger: Logger | null = null;

/**
 * 创建带固定上下文的子 logger（pino child）。
 * 首次调用时的 `options` 会用于初始化根实例；后续调用的 `options` 将被忽略。
 */
export function createLogger(name: string, context?: LogContext, options?: LoggerOptions): Logger {
  if (!rootLogger) {
    rootLogger = pino({ ...defaultPinoOptions, ...options });
  }
  return rootLogger.child({
    service: name,
    ...(context ?? {}),
  });
}

export interface ApiRequestLog {
  readonly method: string;
  readonly path: string;
  readonly requestId?: string;
  readonly userAgent?: string;
  readonly query?: Record<string, unknown>;
  readonly body?: unknown;
}

export interface ApiResponseLog {
  readonly method: string;
  readonly path: string;
  readonly statusCode: number;
  readonly durationMs: number;
  readonly requestId?: string;
}

export interface ExternalCallLog {
  readonly target: string;
  readonly operation: string;
  readonly durationMs: number;
  readonly status?: string | number;
  readonly requestId?: string;
}

export interface BusinessEventLog {
  readonly event: string;
  readonly payload?: Record<string, unknown>;
  readonly requestId?: string;
}

export function logApiRequest(logger: Logger, input: ApiRequestLog): void {
  logger.info(
    {
      type: "api_request",
      http: {
        method: input.method,
        path: input.path,
      },
      requestId: input.requestId,
      userAgent: input.userAgent,
      query: input.query,
      body: input.body,
    },
    "api request"
  );
}

export function logApiResponse(logger: Logger, input: ApiResponseLog): void {
  logger.info(
    {
      type: "api_response",
      http: {
        method: input.method,
        path: input.path,
        status_code: input.statusCode,
      },
      durationMs: input.durationMs,
      requestId: input.requestId,
    },
    "api response"
  );
}

export function logExternalCall(logger: Logger, input: ExternalCallLog): void {
  logger.info(
    {
      type: "external_call",
      external: {
        target: input.target,
        operation: input.operation,
        status: input.status,
      },
      durationMs: input.durationMs,
      requestId: input.requestId,
    },
    "external call"
  );
}

export function logBusinessEvent(logger: Logger, input: BusinessEventLog): void {
  logger.info(
    {
      type: "business_event",
      event: input.event,
      payload: input.payload,
      requestId: input.requestId,
    },
    "business event"
  );
}
