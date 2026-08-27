import { Router } from "express";
import {
  listQuestions, getQuestion, createQuestion,
  updateQuestion, deleteQuestion, runCode, submitCode
} from "../controllers/questionController.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", listQuestions);
router.get("/:id", getQuestion);

router.post("/", requireAuth, requireAdmin, createQuestion);
router.put("/:id", requireAuth, requireAdmin, updateQuestion);
router.delete("/:id", requireAuth, requireAdmin, deleteQuestion);

router.post("/:id/run", requireAuth, runCode);
router.post("/:id/submit", requireAuth, submitCode);

export default router;
