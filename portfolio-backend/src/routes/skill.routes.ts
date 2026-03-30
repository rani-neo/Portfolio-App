import { Router } from "express";
import { getSkills, createSkill, deleteSkill } from "../controllers/skill.controller";

const router = Router();

router.get("/", getSkills);
router.post("/", createSkill);
router.delete("/:id", deleteSkill);

export default router;