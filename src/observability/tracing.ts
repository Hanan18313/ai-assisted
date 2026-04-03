import {
  context,
  diag,
  DiagConsoleLogger,
  DiagLogLevel,
  trace,
  SpanStatusCode,
  type Context,
  type Span,
  type SpanOptions,
  type Tracer,
} from "@opentelemetry/api";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { Resource } from "@opentelemetry/resources";
import { ConsoleMetricExporter, PeriodicExportingMetricReader } from "@opentelemetry/sdk-metrics";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { ConsoleSpanExporter } from "@opentelemetry/sdk-trace-node";

const TRACER_NAME = "ai-collab-governance";

export interface TracingInitOptions {
  readonly serviceName?: string;
  readonly diagEnabled?: boolean;
}

let sdk: NodeSDK | null = null;

/**
 * 初始化 OpenTelemetry Node SDK（Trace + Metrics）。
 * 若设置 `OTEL_EXPORTER_OTLP_ENDPOINT` 或分端点环境变量，则使用 OTLP HTTP；否则 Trace/Metrics 分别回退到控制台导出。
 */
export function initTracing(options?: TracingInitOptions): NodeSDK {
  if (sdk) {
    return sdk;
  }

  if (options?.diagEnabled) {
    diag.setLogger(new DiagConsoleLogger(), DiagLogLevel.INFO);
  }

  const serviceName =
    options?.serviceName ?? process.env.OTEL_SERVICE_NAME ?? "ai-collab-governance";

  const resource = new Resource({
    "service.name": serviceName,
    "service.version": process.env.npm_package_version ?? "0.0.0",
  });

  const otlpBase = (process.env.OTEL_EXPORTER_OTLP_ENDPOINT ?? "").replace(/\/$/, "");
  const tracesEndpoint = process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;
  const metricsEndpoint = process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT;

  const traceExporter =
    tracesEndpoint || otlpBase
      ? new OTLPTraceExporter({
          url: tracesEndpoint ?? `${otlpBase}/v1/traces`,
        })
      : new ConsoleSpanExporter();

  const metricsExporter =
    metricsEndpoint || otlpBase
      ? new OTLPMetricExporter({
          url: metricsEndpoint ?? `${otlpBase}/v1/metrics`,
        })
      : new ConsoleMetricExporter();

  const metricReader = new PeriodicExportingMetricReader({
    exporter: metricsExporter,
  });

  sdk = new NodeSDK({
    resource,
    traceExporter,
    metricReader,
  });

  sdk.start();
  return sdk;
}

export async function shutdownTracing(): Promise<void> {
  if (!sdk) {
    return;
  }
  await sdk.shutdown();
  sdk = null;
}

export function getTracer(name: string = TRACER_NAME): Tracer {
  return trace.getTracer(name, "1.0.0");
}

export interface WithSpanOptions {
  readonly attributes?: Readonly<Record<string, string | number | boolean>>;
  readonly spanOptions?: SpanOptions;
  readonly context?: Context;
}

/**
 * 在活跃 Span 内执行函数；自动记录异常并将 Span 标记为 ERROR，成功时为 OK。
 */
export function withSpan<T>(
  name: string,
  fn: (span: Span) => T | Promise<T>,
  options?: WithSpanOptions
): Promise<T> {
  const tracer = getTracer();
  const parentCtx = options?.context ?? context.active();

  return tracer.startActiveSpan(
    name,
    options?.spanOptions ?? {},
    parentCtx,
    async (span: Span): Promise<T> => {
      try {
        if (options?.attributes) {
          span.setAttributes(options.attributes);
        }
        const result = await Promise.resolve(fn(span));
        span.setStatus({ code: SpanStatusCode.OK });
        return result;
      } catch (err: unknown) {
        const error = err instanceof Error ? err : new Error(String(err));
        span.recordException(error);
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: error.message,
        });
        throw err;
      } finally {
        span.end();
      }
    }
  );
}
