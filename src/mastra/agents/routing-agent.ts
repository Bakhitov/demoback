import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";

import { cityWorkflow } from "../workflows/city-workflow";
import { weatherTool } from "../tools/weather-tool";
import { researchAgent } from "./research-agent";
import { writingAgent } from "./writing-agent";

const networkMemoryUrl =
  process.env.MASTRA_NETWORK_MEMORY_URL ?? "file:./mastra.db";

export const routingAgent = new Agent({
  name: "routing-agent",
  description:
    "Routes user requests to specialized agents, workflows, or tools to complete research and writing tasks.",
  instructions: [
    "You orchestrate a network of researchers, writers, workflows, and tools.",
    "Interpret the user's request, decide which primitive is best suited, and call it.",
    "Prefer the most specific primitive available for a task.",
    "Always respond with a complete narrative summary of the findings.",
    "Do not leave tasks partially complete—close the loop with a final answer.",
  ].join("\n"),
  model: openai("gpt-4o-mini"),
  agents: {
    researchAgent,
    writingAgent,
  },
  workflows: {
    cityWorkflow,
  },
  tools: {
    weatherTool,
  },
  memory: new Memory({
    storage: new LibSQLStore({
      url: networkMemoryUrl,
    }),
    options: {
      threads: {
        generateTitle: true,
      },
    },
  }),
});
