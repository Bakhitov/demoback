import { Agent } from "@mastra/core/agent";
import { fastembed } from "@mastra/fastembed";
import { Memory } from "@mastra/memory";
import { PgVector } from "@mastra/pg";
import { postgresConnectionString } from "../config";
import { sharedScorers } from "../scorers/registry";

const memory = new Memory({
  options: {
    lastMessages: 20,
    semanticRecall: {
      topK: 5,
      messageRange: { before: 1, after: 1 },
      scope: "resource",
      indexConfig: {
        type: "hnsw",
        metric: "cosine",
      },
    },
    workingMemory: {
      enabled: true,
      scope: "resource",
      template: [
        "# User Profile",
        "- **Name**:",
        "- **Goals**:",
        "- **Preferences**:",
        "- **Constraints**:",
      ].join("\n"),
    },
    threads: {
      generateTitle: true,
    },
  },
  vector: new PgVector({
    connectionString: postgresConnectionString,
  }),
  embedder: fastembed.small,
});

export const testAgent = new Agent({
  name: "test-agent",
  instructions: [
    "You are a helpful assistant.",
    "Always be polite.",
    "Provide detailed answers.",
  ],
  model: "openrouter/z-ai/glm-4.5-air",
  memory,
  scorers: {
    relevancy: {
      scorer: sharedScorers.answerRelevancy.scorer,
      sampling: { type: "ratio", rate: 0.5 },
    },
    safety: {
      scorer: sharedScorers.toxicity.scorer,
      sampling: { type: "ratio", rate: 1 },
    },
    clarity: {
      scorer: sharedScorers.agentClarity.scorer,
      sampling: { type: "ratio", rate: 0.75 },
    },
  },
});
