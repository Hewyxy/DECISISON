
import { generateStructuredResponse } from "./gemini.service.js";

export async function analyzeDecision(description) {
  const prompt = `
You are DECISION, an AI decision analysis assistant.

Analyze the user's decision and help them understand it.

User's decision:
${description}

Rules:
- Never make the final decision for the user.
- Never invent facts.
- Separate known information from assumptions.
- Identify important unknowns.
- Be neutral, practical and concise.
- Ask up to 5 useful clarifying questions.
- Return all fields required by the provided JSON schema.
`;

  return await generateStructuredResponse(prompt, {
    type: "OBJECT",
    properties: {
      summary: {
        type: "STRING",
        description: "A short summary of the decision."
      },
      factors: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "Important factors affecting the decision."
      },
      missingInformation: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "Important information that is currently unknown."
      },
      risks: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "Potential risks and disadvantages."
      },
      questions: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "Up to five clarifying questions."
      },
      nextStep: {
        type: "STRING",
        description: "One practical next step."
      }
    },
    required: [
      "summary",
      "factors",
      "missingInformation",
      "risks",
      "questions",
      "nextStep"
    ]
  });
}
