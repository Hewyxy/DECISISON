
import { generateStructuredResponse } from "./gemini.service.js";

export async function generateDecisionRecommendation({
  title,
  description,
  analysis,
  clarification,
}) {
  const prompt = `
You are DECISION, an AI decision recommendation engine.

Your job is to help the user identify the most reasonable course of action.

DECISION TITLE:
${title}

USER CONTEXT:
${description || "No additional context provided."}

CLARIFICATION ANSWERS:
${JSON.stringify(clarification || {}, null, 2)}

PREVIOUS ANALYSIS:
${JSON.stringify(analysis || {}, null, 2)}

YOUR TASK:
1. Recommend the most reasonable option or course of action.
2. Explain why this recommendation makes sense.
3. Present meaningful counterarguments.
4. Evaluate how confident you are in this recommendation.
5. Explain what new information could change your recommendation.
6. Identify important missing information.

IMPORTANT RULES:
- Never invent facts, options, numbers, or user preferences.
- Do not assume information the user has not provided.
- Only recommend a specific option when the available information supports it.
- If there is not enough information, explicitly say so instead of guessing.
- Confidence must reflect the quality and completeness of the available information.
- Be honest about uncertainty.
- Never present your recommendation as an objective truth.
- The user always makes the final decision.
- Be concise, specific, and practical.
`;

  return await generateStructuredResponse(prompt, {
    type: "OBJECT",
    properties: {
      recommendedOption: {
        type: "STRING",
      },
      rationale: {
        type: "STRING",
      },
      confidence: {
        type: "STRING",
        description: "One of: Low, Medium, High",
      },
      confidenceReason: {
        type: "STRING",
      },
      counterarguments: {
        type: "ARRAY",
        items: { type: "STRING" },
      },
      whatCouldChangeRecommendation: {
        type: "ARRAY",
        items: { type: "STRING" },
      },
      missingInformation: {
        type: "ARRAY",
        items: { type: "STRING" },
      },
    },
    required: [
      "recommendedOption",
      "rationale",
      "confidence",
      "confidenceReason",
      "counterarguments",
      "whatCouldChangeRecommendation",
      "missingInformation",
    ],
  });
}
