import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

console.log("Testing Gemini Flash-Lite...");

try {
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: "Reply with exactly: OK",
    config: {
      thinkingConfig: {
        thinkingLevel: "low"
      },
      httpOptions: {
        timeout: 60000
      }
    }
  });

  console.log("Gemini response:", response.text);
} catch (error) {
  console.error("Gemini error:", error);
}