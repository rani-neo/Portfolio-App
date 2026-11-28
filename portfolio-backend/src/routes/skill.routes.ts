import { Router } from "express";
import { getSkills, getSkillById, saveSkill, deleteSkill } from "../controllers/skill.controller";

import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

router.get("/", getSkills);
router.get("/:id", getSkillById);
router.post("/", saveSkill);
router.put("/:id", saveSkill);
router.patch("/:id", saveSkill);
router.delete("/:id", deleteSkill);

export default router;