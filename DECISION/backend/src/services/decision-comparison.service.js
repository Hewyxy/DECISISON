
import { generateStructuredResponse } from "./gemini.service.js";

export async function compareDecisionOptions({
  title,
  description,
  options,
  analysis,
  clarification,
}) {
  const prompt = `
You are DECISION, an impartial decision comparison assistant.

Compare the user's options fairly and consistently.

DECISION:
${title}

CONTEXT:
${description || "No additional context provided."}

OPTIONS:
${options.map((option, index) => `${index + 1}. ${option}`).join("\n")}

INITIAL ANALYSIS:
${JSON.stringify(analysis || {})}

CLARIFICATION ANSWERS:
${JSON.stringify(clarification || {})}

RULES:
- Compare every option individually.
- Use the same categories for every option.
- Never invent facts, costs, statistics, or outcomes.
- Clearly distinguish information supported by the user's context from assumptions.
- If information is unavailable, explicitly say "Unknown".
- Do not assume one option is automatically better.
- Be specific, practical, neutral, and concise.
- Do not make the final decision for the user.
- Return every option in the same order as provided.
`;

  return await generateStructuredResponse(prompt, {
    type: "OBJECT",
    properties: {
      options: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            name: {
              type: "STRING",
              description: "Exact name of the option provided by the user.",
            },
            advantages: {
              type: "ARRAY",
              items: { type: "STRING" },
            },
            disadvantages: {
              type: "ARRAY",
              items: { type: "STRING" },
            },
            risks: {
              type: "ARRAY",
              items: { type: "STRING" },
            },
            longTermImpact: {
              type: "ARRAY",
              items: { type: "STRING" },
            },
            unknowns: {
              type: "ARRAY",
              items: { type: "STRING" },
            },
          },
          required: [
            "name",
            "advantages",
            "disadvantages",
            "risks",
            "longTermImpact",
            "unknowns",
          ],
        },
      },
      overallNotes: {
        type: "ARRAY",
        items: { type: "STRING" },
      },
    },
    required: ["options", "overallNotes"],
  });
}
