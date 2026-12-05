
import { Router } from "express";
import { pool } from "../config/database.js";

const router = Router();

// GET /api/decisions
// Получить все решения
router.get("/", async (_request, response) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        title,
        description,
        analysis,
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
// Сохранить новое решение
router.post("/", async (request, response) => {
  try {
    const { id, title, description, analysis } = request.body;

    if (!id || !title?.trim() || !analysis) {
      return response.status(400).json({
        success: false,
        error: "ID, title and analysis are required",
      });
    }

    const result = await pool.query(
      `
        INSERT INTO decisions (id, title, description, analysis)
        VALUES ($1, $2, $3, $4)
        RETURNING
          id,
          title,
          description,
          analysis,
          status,
          created_at AS "createdAt"
      `,
      [
        id,
        title.trim(),
        description?.trim() || "",
        analysis,
      ]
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
// Удалить решение
router.delete("/:id", async (request, response) => {
  try {
    const result = await pool.query(
      "DELETE FROM decisions WHERE id = $1 RETURNING id",
      [request.params.id]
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

export default router;
