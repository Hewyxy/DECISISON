import { Router } from "express";
import { generateText } from "../services/gemini.service.js";
import { analyzeDecision } from "../services/decision-analyzer.service.js";
import { challengeDecision } from "../services/decision-challenge.service.js";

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

router.post("/challenge", async (req, res) => {
  try {
    const { title, description, analysis } = req.body;

    if (!title || !analysis) {
      return res.status(400).json({
        success: false,
        error: "Decision title and analysis are required.",
      });
    }

    const challenge = await challengeDecision({
      title,
      description,
      analysis,
    });

    res.json({
      success: true,
      challenge,
    });
  } catch (error) {
    console.error("Decision challenge failed:", error);

    res.status(500).json({
      success: false,
      error: "Failed to challenge decision.",
    });
  }
});

export default router;