import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";

export const copywriterAgent = new Agent({
  name: "copywriterAgent",
  description:
    "Creates first-draft marketing copy or blog content from a short topic prompt.",
  instructions:
    "You are a copywriter agent that writes blog post copy. Produce engaging paragraphs that can be refined later.",
  model: openai("gpt-4o"),
});
