import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";

export const researchAgent = new Agent({
  name: "research-agent",
  description:
    "Collects concise research insights. Produces structured bullet-point facts without narrative flourishes.",
  instructions: [
    "You gather verified facts and context for research tasks.",
    "Return short bullet points highlighting the most relevant information.",
    "Do not write full paragraphs or opinions—stay concise and factual.",
  ].join("\n"),
  model: openai("gpt-4o-mini"),
});
