import recordsRoutes from "./routes/records.routes";
import { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { requireAuth } from "./middleware/auth";
import { getPublicPortfolio, sendContactMessage, getPublishStatus, updatePublishStatus } from "./controllers/portfolio.controller";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { ENV } from "./config/env";
import authRoutes from "./routes/auth.routes";
import projectRoutes from "./routes/project.routes";
import skillRoutes from "./routes/skill.routes";
import profileRoutes from "./routes/profile.routes";
const app = express();

app.use(helmet());
app.use(
  cors({
    origin: ENV.FRONTEND_URL,
    credentials: true
  })
);
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "Portfolio API up" });
});

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/profile", profileRoutes);
app.get("/api/public/:slug", getPublicPortfolio);
app.post("/api/public/:slug/contact", sendContactMessage);
app.get("/api/publish", requireAuth, getPublishStatus);
app.put("/api/publish", requireAuth, updatePublishStatus);

app.use("/api", recordsRoutes);

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") return void res.status(404).json({ message: "Record not found" });
    if (error.code === "P2002") return void res.status(409).json({ message: "That value is already in use" });
    if (error.code === "P2003") return void res.status(409).json({ message: "A related record has changed or is still in use" });
  }
  if (error instanceof SyntaxError && "status" in error && error.status === 400) {
    return void res.status(400).json({ message: "Invalid JSON" });
  }
  console.error(error);
  res.status(500).json({ message: "Server error" });
};
app.use(handleError);

app.listen(ENV.PORT, "0.0.0.0", () => {
  console.log(`Backend running on port ${ENV.PORT}`);
});
