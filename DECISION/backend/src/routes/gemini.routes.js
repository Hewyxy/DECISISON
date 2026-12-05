import { Router } from "express";
import { generateText } from "../services/gemini.service.js";
import { analyzeDecision } from "../services/decision-analyzer.service.js";

const router = Router();

router.post("/test", async (request, response) => {
  try {
    const { prompt } = request.body;

    if (!prompt || typeof prompt !== "string") {
      return response.status(400).json({
        error: "Prompt is required"
      });
    }

    const result = await generateText(prompt);

    response.json({
      success: true,
      result
    });

  } catch (error) {
    console.error("Gemini error:", error);

    response.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post("/analyze", async (request, response) => {
  try {
    const { description } = request.body;

    if (!description || typeof description !== "string") {
      return response.status(400).json({
        error: "Decision description is required"
      });
    }

    console.log("Analyzing decision...");

    const analysis = await analyzeDecision(description);

    console.log("Decision analysis completed!");

    response.json({
      success: true,
      analysis
    });

  } catch (error) {
    console.error("Decision analysis error:", error);

    response.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.get("/ping-ai", async (_request, response) => {
  try {
    const result = await generateText("Reply with exactly: OK");

    response.json({
      success: true,
      result
    });
  } catch (error) {
    console.error("Gemini ping error:", error);

    response.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;