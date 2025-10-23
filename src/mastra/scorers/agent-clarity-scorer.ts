import { openai } from "@ai-sdk/openai";
import { createScorer } from "@mastra/core/scores";
import { z } from "zod";

const CLARITY_INSTRUCTIONS = `
You are an expert QA evaluator reviewing assistant responses.
Score how clear, complete, and tone-aligned the assistant is when replying to the latest user message.
Return values between 0 and 1 with two decimals for clarity, completeness, and toneAlignment.
Include a short natural-language summary describing the assistant's strengths or weaknesses.
`;

const normalizeMessage = (message: unknown): string => {
  if (!message) {
    return "";
  }

  const candidate = message as { content?: unknown };
  const content = candidate?.content ?? candidate;

  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (!part) return "";
        if (typeof part === "string") return part;
        if (typeof part === "object" && "text" in (part as any)) {
          const textValue = (part as { text?: string }).text;
          return typeof textValue === "string" ? textValue : "";
        }
        return "";
      })
      .filter(Boolean)
      .join("\n")
      .trim();
  }

  if (
    typeof content === "object" &&
    content !== null &&
    Array.isArray((content as any).parts)
  ) {
    return (content as any).parts
      .map((part: any) =>
        part && typeof part === "object" && "text" in part ? part.text ?? "" : ""
      )
      .filter(Boolean)
      .join("\n")
      .trim();
  }

  if (
    typeof (content as any)?.content === "string"
  ) {
    return (content as any).content;
  }

  return JSON.stringify(content);
};

const clarityJudge = {
  model: openai("gpt-4o-mini"),
  instructions: CLARITY_INSTRUCTIONS,
};

export const agentClarityScorer = createScorer({
  name: "Agent Response Clarity",
  description:
    "Evaluates an assistant reply for clarity, completeness, and tone alignment against the latest user message.",
  type: "agent",
  judge: clarityJudge,
})
  .preprocess(({ run }) => {
    const latestUserMessage =
      run.input?.inputMessages.at(-1) ??
      run.input?.rememberedMessages.at(-1) ??
      undefined;
    const assistantReply = run.output?.at(-1);
    const systemPrompts = run.input?.systemMessages ?? [];

    return {
      userMessage: normalizeMessage(latestUserMessage),
      assistantMessage: normalizeMessage(assistantReply),
      systemInstructions: systemPrompts
        .map((message) => normalizeMessage(message))
        .filter(Boolean)
        .join("\n"),
    };
  })
  .analyze({
    description:
      "Judge assistant clarity, completeness, and tone alignment between 0 and 1.",
    outputSchema: z.object({
      clarity: z.number().min(0).max(1),
      completeness: z.number().min(0).max(1),
      toneAlignment: z.number().min(0).max(1),
      summary: z.string(),
    }),
    createPrompt: ({ results }) => {
      const { userMessage, assistantMessage, systemInstructions } =
        results.preprocessStepResult;

      return `
Evaluate the assistant reply using the following context.

System instructions (may be empty):
${systemInstructions || "None"}

Latest user message:
${userMessage || "[empty]"}

Assistant reply:
${assistantMessage || "[empty]"}

Return JSON:
{
  "clarity": number between 0 and 1,
  "completeness": number between 0 and 1,
  "toneAlignment": number between 0 and 1,
  "summary": string explaining the assessment in one or two sentences
}
`;
    },
  })
  .generateScore(({ results }) => {
    const { clarity, completeness, toneAlignment } = results.analyzeStepResult;
    const weighted =
      clarity * 0.4 + completeness * 0.4 + toneAlignment * 0.2;

    return Math.max(0, Math.min(1, Number(weighted.toFixed(2))));
  })
  .generateReason(({ results, score }) => {
    const { clarity, completeness, toneAlignment, summary } =
      results.analyzeStepResult;

    const metrics = [
      `Четкость: ${(clarity * 100).toFixed(0)}%`,
      `Полнота: ${(completeness * 100).toFixed(0)}%`,
      `Тон: ${(toneAlignment * 100).toFixed(0)}%`,
    ].join("; ");

    return `Сводная оценка: ${(score * 100).toFixed(
      0
    )}%. ${metrics}. Итог: ${summary}`;
  });
