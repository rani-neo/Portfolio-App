import { Router } from "express";
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  patchProject,
  deleteProject
} from "../controllers/project.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/", getProjects);
router.get("/:id", getProjectById);

router.post("/", requireAuth, createProject);
router.put("/:id", requireAuth, updateProject);
router.patch("/:id", requireAuth, patchProject);
router.delete("/:id", requireAuth, deleteProject);

export default router;
