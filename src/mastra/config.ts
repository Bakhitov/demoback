import {
  CloudExporter,
  DefaultExporter,
  type AITracingExporter,
  SamplingStrategyType,
  SensitiveDataFilter,
  type SamplingStrategy,
  type ObservabilityRegistryConfig,
} from "@mastra/core/ai-tracing";
import type { LogLevel as MastraLogLevel } from "@mastra/core/logger";
import type { OtelConfig } from "@mastra/core/telemetry";
import { LogLevel } from "@mastra/core/logger";
import { PinoLogger } from "@mastra/loggers";

const connectionString =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL ??
  process.env.POSTGRES_PRISMA_URL;

if (!connectionString) {
  throw new Error(
    "A Postgres connection string is required. Set DATABASE_URL in your environment."
  );
}

export const postgresConnectionString = connectionString;

const serviceName = process.env.MASTRA_SERVICE_NAME ?? "mastra";
const logLevel = resolveLogLevel(process.env.MASTRA_LOG_LEVEL);

export const mastraLogger = new PinoLogger({
  name: serviceName,
  level: logLevel,
});

const observabilitySampleRate = Number(
  process.env.MASTRA_OBSERVABILITY_SAMPLE_RATE
);

const observabilitySampling: SamplingStrategy =
  Number.isFinite(observabilitySampleRate) &&
  observabilitySampleRate >= 0 &&
  observabilitySampleRate <= 1
    ? {
        type: SamplingStrategyType.RATIO,
        probability: observabilitySampleRate,
      }
    : {
        type: SamplingStrategyType.ALWAYS,
      };

const enableObservability =
  process.env.MASTRA_OBSERVABILITY_ENABLED !== "false";

const enableCloudExporter =
  process.env.MASTRA_OBSERVABILITY_CLOUD_ENABLED !== "false" &&
  Boolean(process.env.MASTRA_CLOUD_ACCESS_TOKEN);

const defaultExporters: AITracingExporter[] = [new DefaultExporter()];

if (enableCloudExporter) {
  defaultExporters.push(new CloudExporter());
}

const observabilityConfigs: ObservabilityRegistryConfig["configs"] = {};

if (enableObservability) {
  observabilityConfigs.default = {
    serviceName,
    sampling: observabilitySampling,
    processors: [new SensitiveDataFilter()],
    exporters: defaultExporters,
  };
}

export const observabilityConfig: ObservabilityRegistryConfig | undefined =
  Object.keys(observabilityConfigs).length > 0
    ? {
        default: { enabled: false },
        configs: observabilityConfigs,
      }
    : undefined;

const telemetryHeadersFromEnv = parseOtlpHeaders(
  process.env.OTEL_EXPORTER_OTLP_HEADERS
);

const telemetryEndpoint =
  process.env.OTEL_EXPORTER_OTLP_ENDPOINT ??
  process.env.MASTRA_TELEMETRY_ENDPOINT;

const telemetryMode = process.env.MASTRA_TELEMETRY_EXPORT ?? "otlp";

const telemetryEnabledExplicit = process.env.MASTRA_TELEMETRY_ENABLED;
const telemetryEnabled =
  telemetryEnabledExplicit !== undefined
    ? telemetryEnabledExplicit !== "false"
    : Boolean(telemetryEndpoint);

export const telemetryConfig: OtelConfig | undefined = telemetryEnabled
  ? {
      serviceName,
      enabled: true,
      sampling: { type: "always_on" },
      export:
        telemetryMode === "console" || !telemetryEndpoint
          ? { type: "console" }
          : {
              type: "otlp",
              endpoint: telemetryEndpoint,
              headers: telemetryHeadersFromEnv,
            },
    }
  : undefined;

function parseOtlpHeaders(
  rawHeaders?: string
): Record<string, string> | undefined {
  if (!rawHeaders) {
    return undefined;
  }

  const headers: Record<string, string> = {};

  for (const part of rawHeaders.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    const [key, ...valueParts] = trimmed.split("=");
    if (!key || valueParts.length === 0) continue;

    const value = valueParts.join("=").trim();
    if (!value) continue;

    headers[key.trim()] = value;
  }

  return Object.keys(headers).length > 0 ? headers : undefined;
}

function resolveLogLevel(levelFromEnv?: string): MastraLogLevel {
  if (!levelFromEnv) {
    return LogLevel.INFO;
  }

  const normalized = levelFromEnv.toLowerCase();

  if (isLogLevel(normalized)) {
    return normalized;
  }

  return LogLevel.INFO;
}

function isLogLevel(value: string): value is MastraLogLevel {
  return (
    value === LogLevel.DEBUG ||
    value === LogLevel.INFO ||
    value === LogLevel.WARN ||
    value === LogLevel.ERROR ||
    value === LogLevel.NONE
  );
}
