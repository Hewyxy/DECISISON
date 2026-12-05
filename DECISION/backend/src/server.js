
import "dotenv/config";
import cors from "cors";
import express from "express";
import healthRoutes from "./routes/health.routes.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/api/health", healthRoutes);

app.listen(port, () => {
  console.log(`DECISION backend listening on port ${port}`);
});
