import { Role } from "@prisma/client";
import { Request, Response } from "express";
import { prisma } from "../config/prisma";

export const profileFields = {
  name: true, headline: true, bio: true, role: true, location: true,
  avatarUrl: true, socials: { select: { platform: true, url: true } },
} as const;

export function getProfile(req: Request, res: Response) {
  return prisma.user.findUniqueOrThrow({
    where: { id: req.user!.id }, select: profileFields,
  }).then(profile => res.json(profile));
}

export async function updateProfile(req: Request, res: Response) {
  const { name, headline, bio, role, location, avatarUrl, linkedinUrl, githubUrl } = req.body ?? {};
  const values = [headline, bio, location, avatarUrl, linkedinUrl, githubUrl];
  if ((name !== undefined && (typeof name !== "string" || !name.trim())) || values.some(value => value != null && typeof value !== "string") ||
      (role !== undefined && !Object.values(Role).includes(role))) {
    return res.status(400).json({ message: "Invalid profile fields" });
  }
  const links = [["LinkedIn", linkedinUrl], ["GitHub", githubUrl]] as const;
  const updatedLinks = links.filter(([, url]) => url !== undefined);
  const profile = await prisma.user.update({
    where: { id: req.user!.id },
    data: {
      name: name?.trim(), headline, bio, role, location, avatarUrl,
      socials: {
        deleteMany: { platform: { in: updatedLinks.map(([platform]) => platform) } },
        create: updatedLinks.filter(([, url]) => url?.trim()).map(([platform, url]) => ({ platform, url: url.trim() })),
      },
    },
    select: profileFields,
  });
  return res.json(profile);
}
