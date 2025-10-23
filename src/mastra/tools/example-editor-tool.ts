import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export const editorTool = createTool({
  id: "editor-tool",
  description:
    "Calls the editor agent to refine drafted copy for clarity, tone, and grammar.",
  inputSchema: z.object({
    copy: z.string().describe("Draft copy that needs editing."),
  }),
  outputSchema: z.object({
    copy: z.string().describe("Edited copy ready for publication."),
  }),
  execute: async ({ context, mastra }) => {
    const draft = context.copy.trim();
    if (!draft) {
      throw new Error("Copy is required so the editor can make revisions.");
    }

    const agent = mastra?.getAgent("editorAgent");
    if (!agent) {
      throw new Error(
        "editorAgent is not registered on the current Mastra instance."
      );
    }

    const result = await agent.generate(
      [
        "Edit the following blog post. Improve clarity, tone, and flow.",
        "Return only the edited copy without extra commentary.",
        "",
        draft,
      ].join("\n")
    );

    return {
      copy: result.text,
    };
  },
});
