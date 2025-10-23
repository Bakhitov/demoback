import "dotenv/config";

import { mastra } from "../mastra";

async function run() {
  const agent = mastra.getAgent("publisherAgent");
  const response = await agent.generate(
    "Write a blog post about React JavaScript frameworks. Only return the final edited copy."
  );

  console.log(response.text);
}

run().catch((error) => {
  console.error("Publisher agent example failed:", error);
  process.exitCode = 1;
});
