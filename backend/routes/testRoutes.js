import { Router } from "express";
import { getRandomTest, submitTest } from "../controllers/testController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/random", getRandomTest);
router.post("/submit", requireAuth, submitTest);

export default router;
