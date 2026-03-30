import { Request, Response } from "express";
import { prisma } from "../config/prisma";

/**
 * GET /api/projects
 * TEMP: No auth (for now) — returns all projects
 */
export const getProjects = async (_req: Request, res: Response) => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
    });

    return res.json(projects);
  } catch (err: any) {
    console.error("❌ getProjects error:", err);
    return res.status(500).json({
      message: "Server error",
      error: err?.message ?? "Unknown error",
    });
  }
};

/**
 * GET /api/projects/:id
 * TEMP: No auth — returns by id
 */
export const getProjectById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        company: true,
        client: true,
        kpis: true,
        artifacts: true,
      },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    return res.json(project);
  } catch (err: any) {
    console.error("❌ getProjectById error:", err);
    return res.status(500).json({
      message: "Server error",
      error: err?.message ?? "Unknown error",
    });
  }
};

/**
 * POST /api/projects
 * TEMP: No auth — creates project with ownerId from request body
 */
export const createProject = async (req: Request, res: Response) => {
  try {
    const {
      title,
      problem,
      approach,
      techStack,
      roleInProject,
      teamSize,
      startDate,
      endDate,
      outcomeSummary,
      companyId,
      clientId,
      isHighlighted,
      ownerId,
    } = req.body;

    if (!title || !techStack || !ownerId) {
      return res.status(400).json({
        message: "Title, techStack, and ownerId are required",
      });
    }

    const project = await prisma.project.create({
      data: {
        title,
        problem: problem ?? null,
        approach: approach ?? null,
        techStack,
        roleInProject: roleInProject ?? null,
        teamSize: teamSize ? Number(teamSize) : null,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        outcomeSummary: outcomeSummary ?? null,
        isHighlighted: Boolean(isHighlighted),
        companyId: companyId || null,
        clientId: clientId || null,
        ownerId,
      },
    });

    return res.status(201).json(project);
  } catch (err: any) {
    console.error("❌ createProject error:", err);
    return res.status(500).json({
      message: "Server error",
      error: err?.message ?? "Unknown error",
    });
  }
};
/**
 * PUT /api/projects/:id
 * TEMP: update without auth
 */
export const updateProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const {
      title,
      problem,
      approach,
      techStack,
      roleInProject,
      teamSize,
      startDate,
      endDate,
      outcomeSummary,
      companyId,
      clientId,
      isHighlighted,
    } = req.body;

    const existing = await prisma.project.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ message: "Project not found" });
    }

    const project = await prisma.project.update({
      where: { id },
      data: {
        title,
        problem,
        approach,
        techStack,
        roleInProject,
        teamSize: teamSize ? Number(teamSize) : null,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        outcomeSummary,
        isHighlighted: Boolean(isHighlighted),
        companyId: companyId || null,
        clientId: clientId || null,
      },
    });

    return res.json(project);
  } catch (err: any) {
    console.error("❌ updateProject error:", err);
    return res.status(500).json({
      message: "Server error",
      error: err?.message ?? "Unknown error",
    });
  }
};

/**
 * PATCH /api/projects/:id
 * TEMP: partial update without auth
 */
export const patchProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const existing = await prisma.project.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ message: "Project not found" });
    }

    const allowed = [
      "title",
      "problem",
      "approach",
      "techStack",
      "roleInProject",
      "teamSize",
      "startDate",
      "endDate",
      "outcomeSummary",
      "companyId",
      "clientId",
      "isHighlighted",
    ] as const;

    const data: Record<string, unknown> = {};

    for (const key of allowed) {
      if (key in req.body) {
        if (key === "startDate" || key === "endDate") {
          data[key] = req.body[key] ? new Date(req.body[key]) : null;
        } else if (key === "teamSize") {
          data[key] = req.body[key] ? Number(req.body[key]) : null;
        } else {
          data[key] = req.body[key];
        }
      }
    }

    const project = await prisma.project.update({
      where: { id },
      data,
    });

    return res.json(project);
  } catch (err: any) {
    console.error("❌ patchProject error:", err);
    return res.status(500).json({
      message: "Server error",
      error: err?.message ?? "Unknown error",
    });
  }
};

/**
 * DELETE /api/projects/:id
 * TEMP: delete without auth
 */
export const deleteProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const existing = await prisma.project.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ message: "Project not found" });
    }

    await prisma.project.delete({
      where: { id },
    });

    return res.status(204).send();
  } catch (err: any) {
    console.error("❌ deleteProject error:", err);
    return res.status(500).json({
      message: "Server error",
      error: err?.message ?? "Unknown error",
    });
  }
};