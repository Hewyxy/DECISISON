import "dotenv/config";
import cors from "cors";
import express from "express";
import healthRoutes from "./routes/health.routes.js";
import geminiRoutes from "./routes/gemini.routes.js";
import decisionRoutes from "./routes/decision.routes.js";
import { testDatabaseConnection } from "./config/database.js";
import { initializeDatabase } from "./config/init-database.js";
import elevenLabsRoutes from "./routes/elevenlabs.routes.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/api/health", healthRoutes);
app.use("/api/gemini", geminiRoutes);
app.use("/api/decisions", decisionRoutes);
app.use("/api/elevenlabs", elevenLabsRoutes);

async function startServer() {
  try {
    await testDatabaseConnection();
    console.log("Tiger Data connected successfully!");

    await initializeDatabase();

    app.listen(port, () => {
      console.log(`DECISION backend listening on port ${port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();