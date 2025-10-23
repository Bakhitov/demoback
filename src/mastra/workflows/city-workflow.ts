import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";

import { researchAgent } from "../agents/research-agent";
import { writingAgent } from "../agents/writing-agent";

const gatherCityFacts = createStep({
  id: "gather-city-facts",
  description:
    "Use the research agent to collect bullet-point facts about the city.",
  inputSchema: z.object({
    city: z.string().describe("City that requires research."),
  }),
  outputSchema: z.object({
    notes: z
      .string()
      .describe("Bullet list of researched facts ready for synthesis."),
  }),
  execute: async ({ inputData, mastra }) => {
    const { city } = inputData;
    const agent = mastra?.getAgent("researchAgent") ?? researchAgent;
    const prompt = [
      `Collect key facts about ${city}.`,
      "Return the information as concise bullet points.",
      "Include historical, cultural, and notable highlights when relevant.",
    ].join("\n");

    const result = await agent.generate(prompt);
    return { notes: result.text };
  },
});

const synthesizeCityReport = createStep({
  id: "synthesize-city-report",
  description:
    "Uses the writing agent to turn research notes into a narrative report.",
  inputSchema: gatherCityFacts.outputSchema,
  outputSchema: z.object({
    text: z
      .string()
      .describe("Polished narrative report about the researched city."),
  }),
  execute: async ({ inputData, mastra }) => {
    const agent = mastra?.getAgent("writingAgent") ?? writingAgent;
    const result = await agent.generate(
      [
        "Transform the following research notes into a well-written report.",
        "Write in full paragraphs with a friendly, informative tone.",
        "",
        inputData.notes,
      ].join("\n")
    );

    return {
      text: result.text,
    };
  },
});

export const cityWorkflow = createWorkflow({
  id: "city-workflow",
  description:
    "Researches a city and produces a polished narrative by chaining research and writing agents.",
  inputSchema: gatherCityFacts.inputSchema,
  outputSchema: synthesizeCityReport.outputSchema,
})
  .then(gatherCityFacts)
  .then(synthesizeCityReport)
  .commit();
