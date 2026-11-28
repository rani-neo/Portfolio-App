import { SkillLevel } from "@prisma/client";
import { Request, Response } from "express";
import { prisma } from "../config/prisma";

export async function getSkills(req: Request, res: Response) {
  return res.json(await prisma.skill.findMany({
    where: { userId: req.user!.id }, orderBy: { name: "asc" },
  }));
}

export async function getSkillById(req: Request<{ id: string }>, res: Response) {
  const skill = await prisma.skill.findUnique({
    where: { id: req.params.id, userId: req.user!.id },
  });
  return skill ? res.json(skill) : res.status(404).json({ message: "Skill not found" });
}

export async function saveSkill(req: Request<{ id?: string }>, res: Response) {
  const { name, category, level } = req.body ?? {};
  const partial = req.method === "PATCH";
  if ((!(partial && name === undefined) && (typeof name !== "string" || !name.trim())) ||
      (!(partial && category === undefined) && (typeof category !== "string" || !category.trim())) ||
      (!(partial && level === undefined) && !Object.values(SkillLevel).includes(level))) {
    return res.status(400).json({ message: "Enter a name, category and valid skill level" });
  }
  const userId = req.user!.id;
  const data = { name: name?.trim(), category: category?.trim(), level };
  const id = req.params.id;
  const skill = id
    ? await prisma.skill.update({ where: { id, userId }, data })
    : await prisma.skill.create({ data: { ...data, userId } });
  return res.status(id ? 200 : 201).json(skill);
}

export async function deleteSkill(req: Request<{ id: string }>, res: Response) {
  const result = await prisma.skill.deleteMany({ where: { id: req.params.id, userId: req.user!.id } });
  return result.count ? res.status(204).end() : res.status(404).json({ message: "Skill not found" });
}
