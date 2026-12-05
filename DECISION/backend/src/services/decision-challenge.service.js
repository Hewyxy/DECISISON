import { generateStructuredResponse } from "./gemini.service.js";

export async function challengeDecision({
  title,
  description,
  analysis,
}) {
  const prompt = `
You are DECISION's critical thinking engine.

Your task is to challenge the user's decision constructively.

Decision:
${title}

User's context:
${description || "No additional context provided."}

Previous AI analysis:
${JSON.stringify(analysis, null, 2)}

Your job:

1. Identify assumptions the user might be making without enough evidence.
2. Find potential blind spots in their reasoning.
3. Present reasonable counterarguments.
4. Identify risks they may have underestimated.
5. Offer a different perspective.
6. Ask challenging questions that help the user think more critically.

IMPORTANT RULES:
- Be intellectually honest and constructive.
- Never invent facts about the user's situation.
- Do not disagree just for the sake of disagreeing.
- Clearly distinguish assumptions from known information.
- If information is missing, say so.
- Never make the final decision for the user.
- Be specific and practical, not generic.
- Do not simply repeat the previous analysis.
`;

  return await generateStructuredResponse(prompt, {
    type: "OBJECT",
    properties: {
      coreAssumption: {
        type: "STRING",
        description: "The most important assumption behind this decision."
      },
      blindSpots: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "Potential blind spots in the user's reasoning."
      },
      counterArguments: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "Reasonable arguments against the current direction."
      },
      overlookedRisks: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "Potential risks the user may have underestimated."
      },
      alternativePerspective: {
        type: "STRING",
        description: "A different way to look at this decision."
      },
      challengingQuestions: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "Questions that challenge the user's thinking."
      }
    },
    required: [
      "coreAssumption",
      "blindSpots",
      "counterArguments",
      "overlookedRisks",
      "alternativePerspective",
      "challengingQuestions"
    ]
  });
}
