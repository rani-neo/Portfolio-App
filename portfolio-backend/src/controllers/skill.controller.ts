import { Request, Response } from "express";
import { prisma } from "../config/prisma";

export const getSkills = async (_req: Request, res: Response) => {
  try {
    const skills = await prisma.skill.findMany({
      orderBy: { name: "asc" },
    });

    return res.json(skills);
  } catch (err: any) {
    console.error("❌ getSkills error:", err);
    return res.status(500).json({
      message: "Server error",
      error: err?.message ?? "Unknown error",
    });
  }
};

export const createSkill = async (req: Request, res: Response) => {
  try {
    const { name, category, level, userId } = req.body;

    if (!name || !category || !level || !userId) {
      return res.status(400).json({
        message: "name, category, level and userId are required",
      });
    }

    const skill = await prisma.skill.create({
      data: {
        name: name.trim(),
        category: category.trim(),
        level,
        userId,
      },
    });

    return res.status(201).json(skill);
  } catch (err: any) {
    console.error("❌ createSkill error:", err);
    return res.status(500).json({
      message: "Server error",
      error: err?.message ?? "Unknown error",
    });
  }
};

export const deleteSkill = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const existing = await prisma.skill.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ message: "Skill not found" });
    }

    await prisma.skill.delete({
      where: { id },
    });

    return res.status(204).send();
  } catch (err: any) {
    console.error("❌ deleteSkill error:", err);
    return res.status(500).json({
      message: "Server error",
      error: err?.message ?? "Unknown error",
    });
  }
};