import { Router } from "express";
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  patchProject,
  deleteProject,
} from "../controllers/project.controller";

const router = Router();

router.get("/", getProjects);
router.get("/:id", getProjectById);
router.post("/", createProject);
router.put("/:id", updateProject);
router.patch("/:id", patchProject);
router.delete("/:id", deleteProject);

export default router;