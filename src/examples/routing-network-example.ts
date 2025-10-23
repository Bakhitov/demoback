import "dotenv/config";

import { mastra } from "../mastra";

async function run() {
  const agent = mastra.getAgent("routingAgent");
  const stream = await agent.network("Tell me three cool ways to use Mastra.");

  for await (const chunk of stream) {
    console.log(chunk.type);
    if (chunk.type === "network-execution-event-step-finish") {
      console.log("Partial result:", chunk.payload?.result);
    }
  }
}

run().catch((error) => {
  console.error("Routing network example failed:", error);
  process.exitCode = 1;
});
