import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { Role } from "@prisma/client";

export const getProjects = async (req: Request, res: Response) => {
  try {
    const { role } = req.query;

    const where: any = {};
    if (role) where.role = role as Role;

    const projects = await prisma.project.findMany({
      where,
      orderBy: { createdAt: "desc" }
    });

    return res.json(projects);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getProjectById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const project = await prisma.project.findUnique({
      where: { id }
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    return res.json(project);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const createProject = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { title, description, role, techStack, githubUrl, liveUrl } = req.body;

    const project = await prisma.project.create({
      data: {
        title,
        description,
        role,
        techStack,
        githubUrl,
        liveUrl,
        ownerId: req.user.id
      }
    });

    return res.status(201).json(project);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const updateProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, role, techStack, githubUrl, liveUrl } = req.body;

    const project = await prisma.project.update({
      where: { id },
      data: { title, description, role, techStack, githubUrl, liveUrl }
    });

    return res.json(project);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const patchProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const allowed = ["title", "description", "role", "techStack", "githubUrl", "liveUrl"];

    const data: any = {};
    for (const key of allowed) {
      if (key in req.body) data[key] = (req.body as any)[key];
    }

    const project = await prisma.project.update({
      where: { id },
      data
    });

    return res.json(project);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.project.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};
