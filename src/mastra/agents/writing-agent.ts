import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";

export const writingAgent = new Agent({
  name: "writing-agent",
  description:
    "Transforms structured notes into polished narrative content. Writes cohesive paragraphs without bullet lists.",
  instructions: [
    "You turn research notes into clear, engaging paragraphs.",
    "Produce complete responses that read like a blog post or report.",
    "Avoid bullet points unless explicitly requested.",
  ].join("\n"),
  model: openai("gpt-4o-mini"),
});
