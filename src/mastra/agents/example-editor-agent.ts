import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";

export const editorAgent = new Agent({
  name: "editorAgent",
  description:
    "Refines drafted copy to improve clarity, tone, and grammar while keeping the original intent.",
  instructions:
    "You are an editor agent that edits blog post copy. Return only the edited text without extra commentary.",
  model: openai("gpt-4o-mini"),
});
