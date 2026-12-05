import { Router } from "express";

const router = Router();

router.post("/test", (request, response) => {
  console.log("POST /api/gemini/test received");

  response.json({
    success: true,
    message: "Route is working!"
  });
});

export default router;