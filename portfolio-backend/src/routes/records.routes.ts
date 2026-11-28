import { KPIStatus, KPIUnit, PrivacyLevel } from "@prisma/client";
import { Request, Response, Router } from "express";
import { prisma } from "../config/prisma";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
function date(value: unknown) {
  if (value instanceof Date) return value;
  if (value == null || value === "") return null;
  return typeof value === "string" ? new Date(value) : new Date(NaN);
}
function validDates(...values: (Date | null)[]) {
  return values.every(value => value === null || Number.isFinite(value.getTime()));
}

function fieldsToUpdate<T extends object>(req: Request<{ id?: string }>, data: T): Partial<T> {
  if (req.method !== "PATCH") return data;
  return Object.fromEntries(Object.entries(data).filter(([key]) => Object.prototype.hasOwnProperty.call(req.body ?? {}, key))) as Partial<T>;
}

router.get("/companies", async (req, res) => {
  res.json(await prisma.company.findMany({ where: { userId: req.user!.id }, orderBy: { name: "asc" } }));
});
router.get("/companies/:id", async (req, res) => {
  const record = await prisma.company.findUnique({ where: { id: req.params.id, userId: req.user!.id } });
  return record ? res.json(record) : res.status(404).json({ message: "Company not found" });
});
async function saveCompanies(req: Request<{ id?: string }>, res: Response) {
  const id = req.params.id;
  const userId = req.user!.id;
  const existing = req.method === "PATCH" && id
    ? await prisma.company.findUniqueOrThrow({ where: { id, userId } })
    : undefined;
  const body = { ...existing, ...req.body };
  const { name, industry, website, roleTitle } = body;
  const startDate = date(body.startDate);
  const endDate = date(body.endDate);
  if (!text(name) || !validDates(startDate, endDate) || (startDate && endDate && startDate > endDate)) {
    return res.status(400).json({ message: "Enter a company name and valid dates" });
  }
  const data = { name: text(name), industry: text(industry), website: text(website), roleTitle: text(roleTitle), startDate, endDate, userId };
  const record = id
    ? await prisma.company.update({ where: { id, userId }, data: fieldsToUpdate(req, data) })
    : await prisma.company.create({ data });
  return res.status(id ? 200 : 201).json(record);
}
router.post("/companies", saveCompanies);
router.put("/companies/:id", saveCompanies);
router.patch("/companies/:id", saveCompanies);
router.delete("/companies/:id", async (req, res) => {
  const result = await prisma.company.deleteMany({ where: { id: req.params.id, userId: req.user!.id } });
  return result.count ? res.status(204).end() : res.status(404).json({ message: "Company not found" });
});

router.get("/clients", async (req, res) => {
  res.json(await prisma.client.findMany({ where: { userId: req.user!.id }, include: { company: { select: { name: true } } }, orderBy: { name: "asc" } }));
});
router.get("/clients/:id", async (req, res) => {
  const record = await prisma.client.findUnique({ where: { id: req.params.id, userId: req.user!.id }, include: { company: { select: { name: true } } } });
  return record ? res.json(record) : res.status(404).json({ message: "Client not found" });
});
async function saveClients(req: Request<{ id?: string }>, res: Response) {
  const id = req.params.id;
  const userId = req.user!.id;
  const existing = req.method === "PATCH" && id
    ? await prisma.client.findUniqueOrThrow({ where: { id, userId } })
    : undefined;
  const body = { ...existing, ...req.body };
  const { name, industry, privacy, companyId } = body;
  if (!text(name) || !Object.values(PrivacyLevel).includes(privacy) ||
      (companyId && !await prisma.company.findUnique({ where: { id: text(companyId), userId } }))) {
    return res.status(400).json({ message: "Enter a client name, privacy setting and a company from your account" });
  }
  const data = { name: text(name), industry: text(industry), privacy, companyId: text(companyId) || null, userId };
  const record = id
    ? await prisma.client.update({ where: { id, userId }, data: fieldsToUpdate(req, data),
    include: { company: { select: { name: true } } } })
    : await prisma.client.create({ data,
    include: { company: { select: { name: true } } } });
  return res.status(id ? 200 : 201).json(record);
}
router.post("/clients", saveClients);
router.put("/clients/:id", saveClients);
router.patch("/clients/:id", saveClients);
router.delete("/clients/:id", async (req, res) => {
  const result = await prisma.client.deleteMany({ where: { id: req.params.id, userId: req.user!.id } });
  return result.count ? res.status(204).end() : res.status(404).json({ message: "Client not found" });
});

router.get("/certifications", async (req, res) => {
  res.json(await prisma.certification.findMany({ where: { userId: req.user!.id }, orderBy: { issueDate: "desc" } }));
});
router.get("/certifications/:id", async (req, res) => {
  const record = await prisma.certification.findUnique({ where: { id: req.params.id, userId: req.user!.id } });
  return record ? res.json(record) : res.status(404).json({ message: "Certification not found" });
});
async function saveCertifications(req: Request<{ id?: string }>, res: Response) {
  const id = req.params.id;
  const userId = req.user!.id;
  const existing = req.method === "PATCH" && id
    ? await prisma.certification.findUniqueOrThrow({ where: { id, userId } })
    : undefined;
  const body = { ...existing, ...req.body };
  const { name, issuer, credentialId, verificationUrl, evidenceUrl } = body;
  const issueDate = date(body.issueDate);
  const expiryDate = date(body.expiryDate);
  if (!text(name) || !text(issuer) || !issueDate || !validDates(issueDate, expiryDate) || (expiryDate && expiryDate < issueDate)) {
    return res.status(400).json({ message: "Enter a certification name, issuer and valid dates" });
  }
  const data = { name: text(name), issuer: text(issuer), credentialId: text(credentialId), verificationUrl: text(verificationUrl), evidenceUrl: text(evidenceUrl), issueDate, expiryDate, userId };
  const record = id
    ? await prisma.certification.update({ where: { id, userId }, data: fieldsToUpdate(req, data) })
    : await prisma.certification.create({ data });
  return res.status(id ? 200 : 201).json(record);
}
router.post("/certifications", saveCertifications);
router.put("/certifications/:id", saveCertifications);
router.patch("/certifications/:id", saveCertifications);
router.delete("/certifications/:id", async (req, res) => {
  const result = await prisma.certification.deleteMany({ where: { id: req.params.id, userId: req.user!.id } });
  return result.count ? res.status(204).end() : res.status(404).json({ message: "Certification not found" });
});

const kpiFields = { project: { select: { title: true } } } as const;
router.get("/kpis", async (req, res) => {
  res.json(await prisma.kPI.findMany({ where: { userId: req.user!.id }, include: kpiFields, orderBy: { name: "asc" } }));
});
router.get("/kpis/:id", async (req, res) => {
  const record = await prisma.kPI.findUnique({ where: { id: req.params.id, userId: req.user!.id }, include: kpiFields });
  return record ? res.json(record) : res.status(404).json({ message: "KPI not found" });
});
async function saveKpis(req: Request<{ id?: string }>, res: Response) {
  const id = req.params.id;
  const userId = req.user!.id;
  const existing = req.method === "PATCH" && id
    ? await prisma.kPI.findUniqueOrThrow({ where: { id, userId } })
    : undefined;
  const body = { ...existing, ...req.body };
  const { name, projectId, targetValue, baselineValue, currentValue, unit, status, evidenceUrl } = body;
  const measurementDate = date(body.measurementDate);
  if (!text(name) || !Number.isFinite(targetValue) ||
      [baselineValue, currentValue].some(value => value != null && !Number.isFinite(value)) ||
      !validDates(measurementDate) || !Object.values(KPIUnit).includes(unit) || !Object.values(KPIStatus).includes(status) ||
      !await prisma.project.findUnique({ where: { id: text(projectId), ownerId: userId } })) {
    return res.status(400).json({ message: "Enter valid KPI values and select one of your projects" });
  }
  const data = { name: text(name), projectId, targetValue, baselineValue: baselineValue ?? null, currentValue: currentValue ?? null, unit, status, evidenceUrl: text(evidenceUrl), measurementDate, userId };
  const record = id
    ? await prisma.kPI.update({ where: { id, userId }, data: fieldsToUpdate(req, data),
    include: kpiFields })
    : await prisma.kPI.create({ data,
    include: kpiFields });
  return res.status(id ? 200 : 201).json(record);
}
router.post("/kpis", saveKpis);
router.put("/kpis/:id", saveKpis);
router.patch("/kpis/:id", saveKpis);
router.delete("/kpis/:id", async (req, res) => {
  const result = await prisma.kPI.deleteMany({ where: { id: req.params.id, userId: req.user!.id } });
  return result.count ? res.status(204).end() : res.status(404).json({ message: "KPI not found" });
});

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

router.get("/social-links", async (req, res) => {
  res.json(await prisma.socialLink.findMany({ where: { userId: req.user!.id }, orderBy: { platform: "asc" } }));
});
router.get("/social-links/:id", async (req, res) => {
  const link = await prisma.socialLink.findUniqueOrThrow({ where: { id: req.params.id, userId: req.user!.id } });
  res.json(link);
});
async function saveSocialLink(req: Request<{ id?: string }>, res: Response) {
  const { id } = req.params;
  const userId = req.user!.id;
  const { platform, url, handle } = req.body ?? {};
  const partial = req.method === "PATCH";
  if ((!(partial && platform === undefined) && !text(platform)) ||
      (!(partial && url === undefined) && !isHttpUrl(url)) ||
      (handle != null && typeof handle !== "string")) {
    return res.status(400).json({ message: "Enter a platform and a valid HTTP or HTTPS URL" });
  }
  const data = { platform: platform?.trim(), url: url?.trim(), handle: text(handle) || null };
  const link = id
    ? await prisma.socialLink.update({ where: { id, userId }, data: fieldsToUpdate(req, data) })
    : await prisma.socialLink.create({ data: { ...data, userId } });
  return res.status(id ? 200 : 201).json(link);
}
router.post("/social-links", saveSocialLink);
router.put("/social-links/:id", saveSocialLink);
router.patch("/social-links/:id", saveSocialLink);
router.delete("/social-links/:id", async (req, res) => {
  await prisma.socialLink.delete({ where: { id: req.params.id, userId: req.user!.id } });
  res.status(204).end();
});

router.get("/project-artifacts", async (req, res) => {
  res.json(await prisma.projectArtifact.findMany({ where: { project: { ownerId: req.user!.id } }, orderBy: { id: "asc" } }));
});
router.get("/project-artifacts/:id", async (req, res) => {
  const artifact = await prisma.projectArtifact.findUniqueOrThrow({
    where: { id: req.params.id, project: { ownerId: req.user!.id } },
  });
  res.json(artifact);
});
async function saveProjectArtifact(req: Request<{ id?: string }>, res: Response) {
  const { id } = req.params;
  const ownerId = req.user!.id;
  const { type, label, url, projectId } = req.body ?? {};
  const partial = req.method === "PATCH";
  if ((!(partial && type === undefined) && !text(type)) ||
      (!(partial && url === undefined) && !isHttpUrl(url)) ||
      (!(partial && projectId === undefined) && !text(projectId)) ||
      (label != null && typeof label !== "string")) {
    return res.status(400).json({ message: "Enter an artifact type, project ID and a valid HTTP or HTTPS URL" });
  }
  if (projectId !== undefined && !await prisma.project.findUnique({ where: { id: projectId, ownerId } })) {
    return res.status(400).json({ message: "Select a project from your account" });
  }
  const data = { type: type?.trim(), url: url?.trim(), label: text(label) || null, projectId };
  const artifact = id
    ? await prisma.projectArtifact.update({ where: { id, project: { ownerId } }, data: fieldsToUpdate(req, data) })
    : await prisma.projectArtifact.create({ data });
  return res.status(id ? 200 : 201).json(artifact);
}
router.post("/project-artifacts", saveProjectArtifact);
router.put("/project-artifacts/:id", saveProjectArtifact);
router.patch("/project-artifacts/:id", saveProjectArtifact);
router.delete("/project-artifacts/:id", async (req, res) => {
  await prisma.projectArtifact.delete({ where: { id: req.params.id, project: { ownerId: req.user!.id } } });
  res.status(204).end();
});

const defaults = {
  theme: "light", primaryColor: null,
  showSkills: true, showCompanies: true, showClients: true, showCerts: true,
  showProjects: true, showKPIs: true, showContactForm: true,
};
router.get("/settings", async (req, res) => {
  res.json(await prisma.portfolioSettings.findUnique({ where: { userId: req.user!.id } }) ?? defaults);
});
async function saveSettings(req: Request, res: Response) {
  const userId = req.user!.id;
  const body = req.body ?? {};
  const keys = ["showSkills", "showCompanies", "showClients", "showCerts", "showProjects", "showKPIs", "showContactForm"];
  const { theme, primaryColor } = body;
  if (keys.some(key => body[key] !== undefined && typeof body[key] !== "boolean") ||
      (theme !== undefined && !["light", "dark", "system"].includes(theme)) ||
      (primaryColor != null && (typeof primaryColor !== "string" || !/^#[0-9a-f]{6}$/i.test(primaryColor)))) {
    return res.status(400).json({ message: "Enter valid theme and section settings" });
  }
  const data = Object.fromEntries([...keys, "theme", "primaryColor"]
    .filter(key => body[key] !== undefined)
    .map(key => [key, body[key]]));
  if (req.method === "POST") {
    return res.status(201).json(await prisma.portfolioSettings.create({ data: { ...defaults, ...data, userId } }));
  }
  // Existing dashboard PUT clients send visibility only. Preserve their saved theme.
  const settings = await prisma.portfolioSettings.upsert({
    where: { userId }, create: { ...defaults, ...data, userId }, update: data,
  });
  return res.json(settings);
}
router.post("/settings", saveSettings);
router.put("/settings", saveSettings);
router.patch("/settings", saveSettings);
router.delete("/settings", async (req, res) => {
  await prisma.portfolioSettings.deleteMany({ where: { userId: req.user!.id } });
  res.status(204).end();
});

router.get("/messages", async (req, res) => {
  res.json(await prisma.contactMessage.findMany({
    where: { userId: req.user!.id }, orderBy: { createdAt: "desc" },
  }));
});
router.get("/messages/:id", async (req, res) => {
  const message = await prisma.contactMessage.findUniqueOrThrow({ where: { id: req.params.id, userId: req.user!.id } });
  res.json(message);
});
async function updateMessageStatus(req: Request<{ id: string }>, res: Response) {
  const read = req.body?.read ?? (req.method === "PATCH" ? true : undefined);
  if (typeof read !== "boolean") return res.status(400).json({ message: "Provide a read status" });
  const message = await prisma.contactMessage.update({
    where: { id: req.params.id, userId: req.user!.id }, data: { read },
  });
  return res.json(message);
}
router.put("/messages/:id", updateMessageStatus);
router.patch("/messages/:id", updateMessageStatus);
router.delete("/messages/:id", async (req, res) => {
  await prisma.contactMessage.delete({ where: { id: req.params.id, userId: req.user!.id } });
  res.status(204).end();
});
export default router;
