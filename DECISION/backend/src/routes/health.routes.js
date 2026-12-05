
import { Router } from "express";

const router = Router();

router.get("/", (_request, response) => {
  response.json({
    status: "OK",
    app: "DECISION",
    message: "DECISION API is running!"
  });
});

export default router;
