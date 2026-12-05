
import { GoogleGenAI } from "@google/genai";

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing in .env");
  }

  return new GoogleGenAI({ apiKey });
}

export async function generateText(prompt) {
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      thinkingConfig: {
        thinkingLevel: "low"
      },
      maxOutputTokens: 1024,
      httpOptions: {
        timeout: 30000
      }
    }
  });

  return response.text;
}

export async function generateStructuredResponse(prompt, schema) {
  const ai = getGeminiClient();

  console.log("Sending structured request to Gemini...");

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema,
      thinkingConfig: {
        thinkingLevel: "low"
      },
      maxOutputTokens: 1024,
      httpOptions: {
        timeout: 30000
      }
    }
  });

  console.log("Gemini structured response received!");

  try {
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Failed to parse Gemini JSON:", response.text);
    throw new Error("Gemini returned invalid JSON");
  }
}
