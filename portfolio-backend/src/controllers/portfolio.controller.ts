import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { profileFields } from "./profile.controller";

const publishFields = {
  publicSlug: true, isPublished: true,
  _count: { select: { skills: true, projects: true } },
} as const;

export async function getPublishStatus(req: Request, res: Response) {
  return res.json(await prisma.user.findUniqueOrThrow({
    where: { id: req.user!.id }, select: publishFields,
  }));
}

export async function updatePublishStatus(req: Request, res: Response) {
  const { published, slug } = req.body;
  const id = req.user!.id;
  if (typeof published !== "boolean" || (published &&
      (typeof slug !== "string" || slug.length < 3 || slug.length > 60 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)))) {
    return res.status(400).json({ message: "Use 3–60 lowercase letters, numbers or single hyphens for the public link" });
  }
  if (published) {
    const ready = await prisma.user.count({
      where: { id, skills: { some: {} }, projects: { some: {} } },
    });
    if (!ready) return res.status(400).json({ message: "Add at least one skill and one project before publishing" });
  }
  return res.json(await prisma.user.update({
    where: { id },
    data: { publicSlug: published ? slug : undefined, isPublished: published, publishedAt: published ? new Date() : null },
    select: publishFields,
  }));
}

export async function getPublicPortfolio(req: Request<{ slug: string }>, res: Response) {
  const portfolio = await prisma.user.findUnique({
    where: { publicSlug: req.params.slug, isPublished: true },
    select: {
      ...profileFields,
      skills: { select: { name: true, category: true, level: true }, orderBy: { name: "asc" } },
      projects: {
        select: { id: true, title: true, techStack: true, roleInProject: true, outcomeSummary: true, problem: true, approach: true, artifactsText: true },
        orderBy: [{ isHighlighted: "desc" }, { createdAt: "desc" }],
      },
      companies: { select: { id: true, name: true, industry: true, roleTitle: true } },
      clients: { where: { privacy: { in: ["PUBLIC", "HIDDEN_NAME"] } }, select: { id: true, name: true, industry: true, privacy: true } },
      certifications: { select: { id: true, name: true, issuer: true, verificationUrl: true } },
      kpis: { select: { id: true, name: true, targetValue: true, currentValue: true, unit: true, status: true } },
      portfolioSettings: true,
    },
  });
  if (!portfolio) return res.status(404).json({ message: "Portfolio not found" });
  const { portfolioSettings: settings, ...profile } = portfolio;
  return res.json({
    ...profile,
    skills: settings?.showSkills === false ? [] : profile.skills,
    projects: settings?.showProjects === false ? [] : profile.projects,
    companies: settings?.showCompanies === false ? [] : profile.companies,
    clients: settings?.showClients === false ? [] : profile.clients.map(({ id, name, industry, privacy }) => ({
      id, name: privacy === "HIDDEN_NAME" ? "Anonymous client" : name, industry,
    })),
    certifications: settings?.showCerts === false ? [] : profile.certifications,
    kpis: settings?.showKPIs === false || settings?.showProjects === false ? [] : profile.kpis,
    showContactForm: settings?.showContactForm ?? true,
  });
}

export async function sendContactMessage(req: Request<{ slug: string }>, res: Response) {
  const { name, email, subject, message } = req.body;
  if (typeof name !== "string" || !name.trim() || name.length > 100 ||
      typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      (subject != null && (typeof subject !== "string" || subject.length > 150)) ||
      typeof message !== "string" || !message.trim() || message.length > 3000) {
    return res.status(400).json({ message: "Enter your name, email and message" });
  }
  const recipient = await prisma.user.findUnique({
    where: { publicSlug: req.params.slug, isPublished: true },
    select: { id: true, portfolioSettings: { select: { showContactForm: true } } },
  });
  if (!recipient || recipient.portfolioSettings?.showContactForm === false) {
    return res.status(404).json({ message: "Contact form unavailable" });
  }
  await prisma.contactMessage.create({
    data: { userId: recipient.id, name: name.trim(), email, subject: subject?.trim(), message: message.trim() },
  });
  return res.status(201).json({ message: "Message sent" });
}
