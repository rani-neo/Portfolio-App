import { OAuth2Client } from "google-auth-library";
import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env";
import { Role } from "@prisma/client";

const createToken = (userId: string, email: string, role: Role) => {
  return jwt.sign({ userId, email, role }, ENV.JWT_SECRET, {
    expiresIn: "7d"
  });
};

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    if (typeof name !== "string" || !name.trim() || typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== "string" ||
        password.length < 8 || Buffer.byteLength(password) > 72 ||
        (role !== undefined && !Object.values(Role).includes(role))) {
      return res.status(400).json({ message: "Enter a name, valid email and password of at least 8 characters (up to 72 bytes)" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email,
        passwordHash,
        role: role || Role.FULL_STACK
      }
    });

    const token = createToken(user.id, user.email, user.role);
    return res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string" || !email || !password || Buffer.byteLength(password) > 72) {
      return res.status(400).json({ message: "Missing credentials" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = createToken(user.id, user.email, user.role);
    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

const google = new OAuth2Client();
export const googleLogin = async (req: Request, res: Response) => {
  const { idToken } = req.body;
  if (!ENV.GOOGLE_CLIENT_ID || typeof idToken !== "string") {
    return res.status(400).json({ message: "Google sign-in unavailable" });
  }
  const ticket = await google.verifyIdToken({ idToken, audience: ENV.GOOGLE_CLIENT_ID }).catch(() => null);
  const payload = ticket?.getPayload();
  if (!payload?.email_verified || !payload.email) {
    return res.status(401).json({ message: "Invalid Google identity" });
  }
  const { sub: googleId, email, name } = payload;
  let user = await prisma.user.findUnique({ where: { googleId } });
  if (!user) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing?.passwordHash || existing?.googleId || (existing && !email.endsWith("@gmail.com") && !payload.hd)) {
      return res.status(409).json({ message: "Use your original sign-in method" });
    }
    user = existing
      ? await prisma.user.update({ where: { id: existing.id, AND: [{ googleId: null }, { passwordHash: null }] }, data: { googleId } })
      : await prisma.user.create({ data: { googleId, email, name: name || email.split("@")[0], emailVerifiedAt: new Date() } });
  }
  return res.json({
    token: createToken(user.id, user.email, user.role),
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
};
