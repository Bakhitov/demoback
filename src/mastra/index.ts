import { Mastra } from "@mastra/core/mastra";
import { PostgresStore } from "@mastra/pg";
import {
  mastraLogger,
  observabilityConfig,
  postgresConnectionString,
  telemetryConfig,
} from "./config";
import { copywriterAgent } from "./agents/example-copywriter-agent";
import { editorAgent } from "./agents/example-editor-agent";
import { publisherAgent } from "./agents/example-publisher-agent";
import { routingAgent } from "./agents/routing-agent";
import { researchAgent } from "./agents/research-agent";
import { testAgent } from "./agents/test-agent";
import { writingAgent } from "./agents/writing-agent";
import { scorerInstances } from "./scorers/registry";
import { contentWorkflow } from "./workflows/content-generation";
import { cityWorkflow } from "./workflows/city-workflow";

const storage = new PostgresStore({
  connectionString: postgresConnectionString,
});

export const mastra = new Mastra({
  agents: {
    testAgent,
    routingAgent,
    researchAgent,
    writingAgent,
    copywriterAgent,
    editorAgent,
    publisherAgent,
  },
  workflows: {
    contentWorkflow,
    cityWorkflow,
  },
  scorers: scorerInstances,
  storage,
  logger: mastraLogger,
  ...(observabilityConfig ? { observability: observabilityConfig } : {}),
  ...(telemetryConfig ? { telemetry: telemetryConfig } : {}),
});
