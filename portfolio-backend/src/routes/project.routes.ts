import { Router } from "express";
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  patchProject,
  deleteProject,
} from "../controllers/project.controller";

import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

// GET all projects
router.get("/", getProjects);

// GET project by ID
router.get("/:id", getProjectById);

// CREATE project
router.post("/", createProject);

// UPDATE project (full update)
router.put("/:id", updateProject);

// PATCH project (partial update)
router.patch("/:id", patchProject);

// DELETE project
router.delete("/:id", deleteProject);

export default router;