import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import { contentStepScorer } from "../scorers/content-step-scorer";

const toneOptions = ["informative", "conversational", "formal"] as const;

const toneDescriptors: Record<
  (typeof toneOptions)[number],
  { style: string; callToAction: string }
> = {
  informative: {
    style: "informative overview",
    callToAction: "Let me know if you want to dive deeper into any section.",
  },
  conversational: {
    style: "friendly summary",
    callToAction: "Feel free to ask for tweaks or examples!",
  },
  formal: {
    style: "formal briefing",
    callToAction: "Please advise if additional details are required.",
  },
};

const contentStep = createStep({
  id: "generate-content",
  description: "Compose lightweight marketing copy for the requested topic.",
  inputSchema: z.object({
    topic: z.string(),
    tone: z.enum(toneOptions).default("informative"),
    audience: z.string().optional(),
  }),
  outputSchema: z.object({
    content: z.string(),
  }),
  execute: async ({ inputData }) => {
    const { topic, tone, audience } = inputData;
    const descriptor = toneDescriptors[tone];
    const audienceSuffix = audience ? ` for ${audience}` : "";

    const content = [
      `Here is a ${descriptor.style} on ${topic}${audienceSuffix}.`,
      "",
      `- Key takeaway: ${topic} unlocks timely opportunities when approached with intent.`,
      `- Recommended next step: outline 3 supporting ideas to evolve this concept.`,
      "",
      descriptor.callToAction,
    ].join("\n");

    return { content };
  },
  scorers: {
    contentFormat: {
      scorer: contentStepScorer,
      sampling: { type: "ratio", rate: 1 },
    },
  },
});

export const contentWorkflow = createWorkflow({
  id: "content-generation-workflow",
  description:
    "Generates lightweight marketing content and evaluates alignment via prompt-based scoring.",
  inputSchema: contentStep.inputSchema,
  outputSchema: contentStep.outputSchema,
})
  .then(contentStep)
  .commit();
