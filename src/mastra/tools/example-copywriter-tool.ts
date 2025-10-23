import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export const copywriterTool = createTool({
  id: "copywriter-tool",
  description:
    "Calls the copywriter agent to draft marketing or blog copy for a given topic.",
  inputSchema: z.object({
    topic: z.string().describe("Topic to write about."),
  }),
  outputSchema: z.object({
    copy: z.string().describe("Generated first-draft copy."),
  }),
  execute: async ({ context, mastra }) => {
    const topic = context.topic.trim();
    if (!topic) {
      throw new Error("Topic is required to draft copy.");
    }

    const agent = mastra?.getAgent("copywriterAgent");
    if (!agent) {
      throw new Error(
        "copywriterAgent is not registered on the current Mastra instance."
      );
    }

    const result = await agent.generate(
      `Create a concise blog post draft about "${topic}".`
    );

    return {
      copy: result.text,
    };
  },
});
