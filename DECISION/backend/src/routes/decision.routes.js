import { Router } from "express";
import { pool } from "../config/database.js";

const router = Router();

// GET /api/decisions
// Get all decisions
router.get("/", async (_request, response) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        title,
        description,
        options,
        comparison,
        clarification,
        challenge,
        simulator,
        recommendation,
        analysis,
        analysis_stale,
        status,
        created_at AS "createdAt"
      FROM decisions
      ORDER BY created_at DESC
    `);

    response.json({
      success: true,
      decisions: result.rows,
    });
  } catch (error) {
    console.error("Failed to fetch decisions:", error);

    response.status(500).json({
      success: false,
      error: "Failed to fetch decisions",
    });
  }
});

// POST /api/decisions
// Save a new decision
router.post("/", async (request, response) => {
  try {
    const {
      id,
      title,
      description,
      analysis,
      clarification,
      options,
    } = request.body;

    if (!id || !title?.trim() || !analysis) {
      return response.status(400).json({
        success: false,
        error: "ID, title and analysis are required",
      });
    }

    const result = await pool.query(
      `
        INSERT INTO decisions (
          id,
          title,
          description,
          clarification,
          options,
          analysis
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING
          id,
          title,
          description,
          options,
          comparison,
          clarification,
          challenge,
          simulator,
          analysis,
          analysis_stale,
          status,
          created_at AS "createdAt"
      `,
      [
        id,
        title.trim(),
        description?.trim() || "",
        clarification ? JSON.stringify(clarification) : null,
        options ? JSON.stringify(options) : null,
        analysis,
      ],
    );

    response.status(201).json({
      success: true,
      decision: result.rows[0],
    });
  } catch (error) {
    console.error("Failed to save decision:", error);

    response.status(500).json({
      success: false,
      error: "Failed to save decision",
    });
  }
});

// DELETE /api/decisions/:id
// Delete a decision by ID
router.delete("/:id", async (request, response) => {
  try {
    const result = await pool.query(
      "DELETE FROM decisions WHERE id = $1 RETURNING id",
      [request.params.id],
    );

    if (result.rowCount === 0) {
      return response.status(404).json({
        success: false,
        error: "Decision not found",
      });
    }

    response.json({
      success: true,
      message: "Decision deleted successfully",
    });
  } catch (error) {
    console.error("Failed to delete decision:", error);

    response.status(500).json({
      success: false,
      error: "Failed to delete decision",
    });
  }
});

// PUT /api/decisions/:id
// Update an existing decision
router.put("/:id", async (request, response) => {
  try {
    const { title, description, options } = request.body;

    if (!title || !title.trim()) {
      return response.status(400).json({
        success: false,
        error: "Title is required",
      });
    }

    const normalizedTitle = title.trim();
    const normalizedDescription = description?.trim() || "";
    const serializedOptions = options ? JSON.stringify(options) : null;
    const contextChanged = `
      title IS DISTINCT FROM $1
      OR description IS DISTINCT FROM $2
      OR options IS DISTINCT FROM $3::jsonb
    `;

    const result = await pool.query(
      `
        UPDATE decisions
        SET title = $1,
            description = $2,
            options = $3::jsonb,
            analysis_stale = analysis_stale OR (${contextChanged}),
            clarification = CASE WHEN (${contextChanged}) THEN NULL ELSE clarification END,
            comparison = CASE WHEN (${contextChanged}) THEN NULL ELSE comparison END,
            recommendation = CASE WHEN (${contextChanged}) THEN NULL ELSE recommendation END,
            challenge = CASE WHEN (${contextChanged}) THEN NULL ELSE challenge END
        WHERE id = $4
        RETURNING
          id,
          title,
          description,
          options,
          comparison,
          clarification,
          challenge,
          simulator,
          recommendation,
          analysis,
          analysis_stale,
          status,
          created_at AS "createdAt"
      `,
      [normalizedTitle, normalizedDescription, serializedOptions, request.params.id],
    );

    if (result.rowCount === 0) {
      return response.status(404).json({
        success: false,
        error: "Decision not found",
      });
    }

    response.json({
      success: true,
      decision: result.rows[0],
    });
  } catch (error) {
    console.error("Failed to update decision:", error);

    response.status(500).json({
      success: false,
      error: "Failed to update decision",
    });
  }
});

// PUT /api/decisions/:id/challenge
// Save challenge analysis
router.put("/:id/challenge", async (request, response) => {
  try {
    const { challenge } = request.body;

    if (
      !challenge ||
      typeof challenge !== "object" ||
      Array.isArray(challenge)
    ) {
      return response.status(400).json({
        success: false,
        error: "Valid challenge data is required",
      });
    }

    const result = await pool.query(
      `
        UPDATE decisions
        SET challenge = $1
        WHERE id = $2
        RETURNING id, simulator, challenge
      `,
      [JSON.stringify(challenge), request.params.id],
    );

    if (result.rowCount === 0) {
      return response.status(404).json({
        success: false,
        error: "Decision not found",
      });
    }

    response.json({
      success: true,
      challenge: result.rows[0].challenge,
    });
  } catch (error) {
    console.error("Failed to save challenge:", error);

    response.status(500).json({
      success: false,
      error: "Failed to save challenge",
    });
  }
});

// PUT /api/decisions/:id/simulator
// Save simulator configuration
router.put("/:id/simulator", async (request, response) => {
  try {
    const { simulator } = request.body;

    if (
      !simulator ||
      typeof simulator !== "object" ||
      Array.isArray(simulator)
    ) {
      return response.status(400).json({
        success: false,
        error: "Valid simulator data is required",
      });
    }

    const result = await pool.query(
      `
        UPDATE decisions
        SET simulator = $1
        WHERE id = $2
        RETURNING id, simulator
      `,
      [JSON.stringify(simulator), request.params.id],
    );

    if (result.rowCount === 0) {
      return response.status(404).json({
        success: false,
        error: "Decision not found",
      });
    }

    response.json({
      success: true,
      simulator: result.rows[0].simulator,
    });
  } catch (error) {
    console.error("Failed to save simulator:", error);

    response.status(500).json({
      success: false,
      error: "Failed to save simulator",
    });
  }
});

// PUT /api/decisions/:id/status
// Update decision status
router.put("/:id/status", async (request, response) => {
  try {
    const { status } = request.body;

    const allowedStatuses = ["in_progress", "completed"];

    if (!allowedStatuses.includes(status)) {
      return response.status(400).json({
        success: false,
        error: "Invalid decision status",
      });
    }

    const result = await pool.query(
      `
        UPDATE decisions
        SET status = $1
        WHERE id = $2
        RETURNING
          id,
          title,
          description,
          options,
          comparison,
          clarification,
          challenge,
          simulator,
          analysis,
          analysis_stale,
          status,
          created_at AS "createdAt"
      `,
      [status, request.params.id],
    );

    if (result.rowCount === 0) {
      return response.status(404).json({
        success: false,
        error: "Decision not found",
      });
    }

    response.json({
      success: true,
      decision: result.rows[0],
    });
  } catch (error) {
    console.error("Failed to update decision status:", error);

    response.status(500).json({
      success: false,
      error: "Failed to update decision status",
    });
  }
});


// PUT /api/decisions/:id/recommendation
// Save AI recommendation
router.put("/:id/recommendation", async (request, response) => {
  try {
    const { recommendation } = request.body;

    if (!recommendation) {
      return response.status(400).json({
        success: false,
        error: "Recommendation is required",
      });
    }

    const result = await pool.query(
      `
        UPDATE decisions
        SET recommendation = $1
        WHERE id = $2
        RETURNING
          id,
          title,
          description,
          options,
          comparison,
          clarification,
          challenge,
          simulator,
          recommendation,
          analysis,
          analysis_stale,
          status,
          created_at AS "createdAt"
      `,
      [JSON.stringify(recommendation), request.params.id],
    );

    if (result.rowCount === 0) {
      return response.status(404).json({
        success: false,
        error: "Decision not found",
      });
    }

    response.json({
      success: true,
      decision: result.rows[0],
    });
  } catch (error) {
    console.error("Failed to save recommendation:", error);

    response.status(500).json({
      success: false,
      error: "Failed to save recommendation",
    });
  }
});

// PUT /api/decisions/:id/comparison
// Save AI comparison
router.put("/:id/comparison", async (request, response) => {
  try {
    const { comparison } = request.body;

    if (
      !comparison ||
      typeof comparison !== "object" ||
      Array.isArray(comparison)
    ) {
      return response.status(400).json({
        success: false,
        error: "Valid comparison data is required.",
      });
    }

    const result = await pool.query(
      `
        UPDATE decisions
        SET comparison = $1
        WHERE id = $2
        RETURNING
          id,
          title,
          description,
          options,
          comparison,
          clarification,
          challenge,
          simulator,
          recommendation,
          analysis,
          analysis_stale,
          status,
          created_at AS "createdAt"
      `,
      [JSON.stringify(comparison), request.params.id],
    );

    if (result.rowCount === 0) {
      return response.status(404).json({
        success: false,
        error: "Decision not found.",
      });
    }

    response.json({
      success: true,
      decision: result.rows[0],
    });
  } catch (error) {
    console.error("Failed to save comparison:", error);

    response.status(500).json({
      success: false,
      error: "Failed to save comparison.",
    });
  }
});

export default router;
