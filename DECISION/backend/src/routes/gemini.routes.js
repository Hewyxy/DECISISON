import { Router } from "express";
import { generateText } from "../services/gemini.service.js";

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

export default router;