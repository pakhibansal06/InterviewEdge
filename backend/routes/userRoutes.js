import { Router } from "express";
import { getMyStats, getLeaderboard } from "../controllers/userController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/me/stats", requireAuth, getMyStats);

export default router;
