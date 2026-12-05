import { GoogleGenAI } from "@google/genai";

// Connect to gemini
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing in .env");
  }

  return new GoogleGenAI({ apiKey });
}

// Send text to Gemini and return the response
export async function generateText(prompt) {
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    contents: prompt
  });

  return response.text;
}