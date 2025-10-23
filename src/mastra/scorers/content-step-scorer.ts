import { createScorer } from "@mastra/core/scores";

type ContentStepInput = {
  topic: string;
  tone: "informative" | "conversational" | "formal";
  audience?: string;
};

type ContentStepOutput = {
  content: string;
};

const normalizeLines = (text: string): string[] =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

const toneKeywords: Record<ContentStepInput["tone"], string[]> = {
  informative: ["informative", "insight", "overview", "analysis"],
  conversational: ["friendly", "let's", "together", "chat"],
  formal: ["please advise", "formal", "professional", "summary"],
};

export const contentStepScorer = createScorer<
  ContentStepInput,
  ContentStepOutput
>({
  name: "Content Format Compliance",
  description:
    "Evaluates workflow output for structural fidelity and tone alignment.",
})
  .preprocess(({ run }) => {
    const content = run.output.content ?? "";
    const lines = normalizeLines(content);
    const bulletLines = lines.filter((line) => line.startsWith("-"));
    const lowerContent = content.toLowerCase();

    return {
      content,
      lines,
      bulletLines,
      wordCount: content.split(/\s+/).filter(Boolean).length,
      lowerContent,
    };
  })
  .analyze(({ run, results }) => {
    const { lines, bulletLines, wordCount, lowerContent } =
      results.preprocessStepResult;
    const tone = (run.input?.tone ?? "informative") as ContentStepInput["tone"];
    const hasKeyTakeaway = lines.some((line) =>
      line.toLowerCase().includes("key takeaway")
    );
    const hasNextStep = lines.some((line) =>
      line.toLowerCase().includes("recommended next step")
    );
    const hasCallToAction = lines.some((line) =>
      /let me know|feel free|please advise/i.test(line)
    );

    const toneMatches =
      toneKeywords[tone]?.filter((keyword) =>
        lowerContent.includes(keyword)
      ) ?? [];

    return {
      bulletCount: bulletLines.length,
      hasKeyTakeaway,
      hasNextStep,
      hasCallToAction,
      wordCount,
      toneMatchCount: toneMatches.length,
    };
  })
  .generateScore(({ results }) => {
    const {
      bulletCount,
      hasKeyTakeaway,
      hasNextStep,
      hasCallToAction,
      wordCount,
      toneMatchCount,
    } = results.analyzeStepResult;

    let score = 0;
    score += bulletCount >= 2 ? 0.25 : bulletCount > 0 ? 0.15 : 0;
    score += hasKeyTakeaway ? 0.2 : 0;
    score += hasNextStep ? 0.2 : 0;
    score += hasCallToAction ? 0.15 : 0;
    score += Math.min(toneMatchCount / 3, 1) * 0.1;
    score += Math.min(wordCount / 120, 1) * 0.1;

    return Math.max(0, Math.min(1, Number(score.toFixed(2))));
  })
  .generateReason(({ results, score }) => {
    const {
      bulletCount,
      hasKeyTakeaway,
      hasNextStep,
      hasCallToAction,
      toneMatchCount,
    } = results.analyzeStepResult;

    const parts = [
      `Баллы: ${(score * 100).toFixed(0)}%`,
      `маркированные пункты: ${bulletCount}`,
      hasKeyTakeaway ? "есть ключевая мысль" : "нет ключевой мысли",
      hasNextStep ? "есть шаги далее" : "нет шага далее",
      hasCallToAction ? "присутствует призыв к действию" : "нет призыва",
      toneMatchCount > 0
        ? `совпадений по тону: ${toneMatchCount}`
        : "тон не подтвержден",
    ];

    return parts.join(", ");
  });
