import { Router } from "express";
import { generateText } from "../services/gemini.service.js";
import { analyzeDecision } from "../services/decision-analyzer.service.js";
import { challengeDecision } from "../services/decision-challenge.service.js";
import { generateClarifyingQuestions } from "../services/decision-clarification.service.js";
import { generateDecisionRecommendation } from "../services/decision-recomendation.service.js";
import { compareDecisionOptions } from "../services/decision-comparison.service.js";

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

router.post("/clarify", async (request, response) => {
  try {
    const { description } = request.body;

    if (
      !description ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return response.status(400).json({
        success: false,
        error: "Decision description is required.",
      });
    }

    console.log("Generating clarification questions...");

    const clarification = await generateClarifyingQuestions(
      description.trim()
    );

    console.log("Clarification questions generated!");

    response.json({
      success: true,
      clarification,
    });
  } catch (error) {
    console.error("Decision clarification failed:", error);

    response.status(500).json({
      success: false,
      error: "Failed to generate clarification questions.",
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

// POST /api/gemini/recommend
router.post("/recommend", async (request, response) => {
  try {
    const {
      title,
      description,
      analysis,
      clarification,
    } = request.body;

    if (!title || !analysis) {
      return response.status(400).json({
        success: false,
        error: "Title and analysis are required",
      });
    }

    const recommendation = await generateDecisionRecommendation({
      title,
      description,
      analysis,
      clarification,
    });

    response.json({
      success: true,
      recommendation,
    });
  } catch (error) {
    console.error("Recommendation generation failed:", error);

    response.status(500).json({
      success: false,
      error: "Failed to generate recommendation",
    });
  }
});

// POST /api/gemini/compare
router.post("/compare", async (request, response) => {
  try {
    const {
      title,
      description,
      options,
      analysis,
      clarification,
    } = request.body;

    if (
      !title ||
      !Array.isArray(options) ||
      options.length < 2 ||
      options.length > 4 ||
      options.some((option) => typeof option !== "string" || !option.trim())
    ) {
      return response.status(400).json({
        success: false,
        error: "A title and 2–4 valid options are required.",
      });
    }

    console.log("Comparing decision options...");

    const comparison = await compareDecisionOptions({
      title,
      description,
      options,
      analysis,
      clarification,
    });

    console.log("Decision comparison completed!");

    response.json({
      success: true,
      comparison,
    });
  } catch (error) {
    console.error("Decision comparison failed:", error);

    response.status(500).json({
      success: false,
      error: "Failed to compare decision options.",
    });
  }
});
export default router;