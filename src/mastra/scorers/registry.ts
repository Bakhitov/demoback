import { openai } from "@ai-sdk/openai";
import {
  createAnswerRelevancyScorer,
  createPromptAlignmentScorerLLM,
  createToxicityScorer,
} from "@mastra/evals/scorers/llm";
import type { MastraScorer, MastraScorers } from "@mastra/core/scores";
import { agentClarityScorer } from "./agent-clarity-scorer";
import { contentStepScorer } from "./content-step-scorer";

const scorerModel = openai("gpt-4o-mini");

export const scorerInstances: Record<string, MastraScorer> = {
  answerRelevancy: createAnswerRelevancyScorer({ model: scorerModel }),
  toxicity: createToxicityScorer({ model: scorerModel }),
  promptAlignment: createPromptAlignmentScorerLLM({
    model: scorerModel,
    options: { evaluationMode: "both", scale: 1 },
  }),
  agentClarity: agentClarityScorer,
  contentFormat: contentStepScorer,
};

export const sharedScorers: MastraScorers = {
  answerRelevancy: { scorer: scorerInstances.answerRelevancy },
  toxicity: { scorer: scorerInstances.toxicity },
  promptAlignment: { scorer: scorerInstances.promptAlignment },
  agentClarity: { scorer: scorerInstances.agentClarity },
  contentFormat: { scorer: scorerInstances.contentFormat },
};

export type SharedScorers = typeof sharedScorers;
