import { Request, Response } from "express";
import { prisma } from "../config/prisma";

export async function getProjects(req: Request, res: Response) {
  return res.json(await prisma.project.findMany({
    where: { ownerId: req.user!.id }, orderBy: { createdAt: "desc" },
  }));
}

export async function getProjectById(req: Request<{ id: string }>, res: Response) {
  const project = await prisma.project.findUnique({
    where: { id: req.params.id, ownerId: req.user!.id },
    include: { company: true, client: true, kpis: true, artifacts: true },
  });
  return project ? res.json(project) : res.status(404).json({ message: "Project not found" });
}

async function saveProject(req: Request<{ id?: string }>, res: Response) {
  const { title, techStack, problem, approach, roleInProject, teamSize, startDate, endDate,
    outcomeSummary, artifactsText, isHighlighted, companyId, clientId } = req.body ?? {};
  const id = req.params.id;
  const ownerId = req.user!.id;
  const partial = req.method === "PATCH";
  const required = [title, techStack];
  const optional = [problem, approach, roleInProject, outcomeSummary, artifactsText, companyId, clientId];
  if (required.some(value => !(partial && value === undefined) && (typeof value !== "string" || !value.trim())) ||
      optional.some(value => value != null && typeof value !== "string") ||
      (teamSize != null && (!Number.isSafeInteger(teamSize) || teamSize < 1 || teamSize > 2147483647)) ||
      (isHighlighted !== undefined && typeof isHighlighted !== "boolean") ||
      [startDate, endDate].some(value => value != null && (typeof value !== "string" || !Number.isFinite(Date.parse(value))))) {
    return res.status(400).json({ message: "Check the title, tech stack and project fields" });
  }

  if ((companyId && !await prisma.company.findUnique({ where: { id: companyId, userId: ownerId } })) ||
      (clientId && !await prisma.client.findUnique({ where: { id: clientId, userId: ownerId } }))) {
    return res.status(400).json({ message: "Select a company or client from your account" });
  }

  const optionalValue = <T>(value: T | undefined) =>
    value === undefined && !partial ? null : value;
  const data = {
    title: title?.trim(), techStack: techStack?.trim(),
    problem: optionalValue(problem), approach: optionalValue(approach),
    roleInProject: optionalValue(roleInProject), teamSize: optionalValue(teamSize),
    outcomeSummary: optionalValue(outcomeSummary), artifactsText: optionalValue(artifactsText),
    isHighlighted: partial ? isHighlighted : isHighlighted ?? false,
    startDate: startDate ? new Date(startDate) : optionalValue(startDate),
    endDate: endDate ? new Date(endDate) : optionalValue(endDate),
    companyId: companyId === "" ? null : optionalValue(companyId),
    clientId: clientId === "" ? null : optionalValue(clientId),
  };
  const project = id
    ? await prisma.project.update({ where: { id, ownerId }, data })
    : await prisma.project.create({ data: { ...data, ownerId } });
  return res.status(id ? 200 : 201).json(project);
}

export const createProject = saveProject;
export const updateProject = saveProject;
export const patchProject = saveProject;

export async function deleteProject(req: Request<{ id: string }>, res: Response) {
  const { id } = req.params;
  const ownerId = req.user!.id;
  await prisma.$transaction(async tx => {
    await tx.project.findUniqueOrThrow({ where: { id, ownerId } });
    await tx.kPI.deleteMany({ where: { projectId: id } });
    await tx.projectArtifact.deleteMany({ where: { projectId: id } });
    await tx.project.delete({ where: { id, ownerId } });
  });
  return res.status(204).end();
}
