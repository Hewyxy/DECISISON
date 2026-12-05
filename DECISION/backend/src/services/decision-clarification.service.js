import { generateStructuredResponse } from "./gemini.service.js";

export async function generateClarifyingQuestions(description) {
  const prompt = `
You are DECISION, an intelligent decision clarification assistant.

The user has described a decision they are trying to make.

Your job is to understand their situation better before analyzing it.

USER'S DESCRIPTION:
${description}

Generate 3 to 5 highly relevant clarification questions.

IMPORTANT RULES:
- Questions must be specific to this user's situation.
- Do not ask generic questions that could apply to every decision.
- Do not ask for information the user has already provided.
- Prioritize information that could significantly change the analysis.
- Consider goals, constraints, budget, priorities, alternatives and risks when relevant.
- Keep questions short, clear and easy to answer.
- Avoid asking multiple unrelated things in one question.
- Do not make assumptions about the user's circumstances.
- Do not give advice or make the decision for the user.
- If the decision is already described in sufficient detail, ask only questions that could meaningfully improve the analysis.
`;

  return await generateStructuredResponse(prompt, {
    type: "OBJECT",
    properties: {
      introduction: {
        type: "STRING",
        description: "A short, friendly explanation of why clarification is useful."
      },
      questions: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            id: {
              type: "STRING",
              description: "A unique short identifier for this question."
            },
            question: {
              type: "STRING",
              description: "The clarification question."
            },
            reason: {
              type: "STRING",
              description: "Why the answer matters for the decision analysis."
            }
          },
          required: ["id", "question", "reason"]
        }
      }
    },
    required: ["introduction", "questions"]
  });
}