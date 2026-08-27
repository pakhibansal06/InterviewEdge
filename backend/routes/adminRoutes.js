import { Router } from "express";
import { getAdminStats, triggerSeed } from "../controllers/adminController.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/stats", requireAuth, requireAdmin, getAdminStats);
router.post("/seed", requireAuth, requireAdmin, triggerSeed);

export default router;

