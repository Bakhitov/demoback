import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";

import { copywriterTool } from "../tools/example-copywriter-tool";
import { editorTool } from "../tools/example-editor-tool";

export const publisherAgent = new Agent({
  name: "publisherAgent",
  description:
    "Supervises copy production by delegating writing and editing tasks to specialized tools.",
  instructions: [
    "You coordinate copywriting and editing tasks end-to-end.",
    "First, call the copywriter tool to draft content for the requested topic.",
    "Then call the editor tool to polish the draft.",
    "Return only the final edited copy to the user.",
  ].join("\n"),
  model: openai("gpt-4o-mini"),
  tools: { copywriterTool, editorTool },
});
