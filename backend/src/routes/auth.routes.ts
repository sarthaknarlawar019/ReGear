import bcrypt from "bcryptjs";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import prisma from "../config/database.js";
import { Prisma } from "../generated/prisma/client.js";
import { checkAuthConfiguration, clearSession, currentUser, readSession, requireRoles, startSession, userFields } from "../middleware/auth.js";
import { ApiError } from "../middleware/errors.js";

const router = Router();
const hashRounds = 12;
const loginFailure = "Email or password is incorrect.";
const dummyHash = bcrypt.hashSync("regear-invalid-credential", hashRounds);
const limitCredentials = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 25,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many sign-in attempts. Please try again later." },
});

function emailFrom(value: unknown) {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Enter a valid email address.");
  }
  return email;
}

function nameFrom(value: unknown) {
  const name = typeof value === "string" ? value.trim() : "";
  if (name.length < 2 || name.length > 100) throw new ApiError(400, "Name must be 2 to 100 characters.");
  return name;
}

function isPassword(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && !bcrypt.truncates(value);
}

function newPassword(value: unknown) {
  if (!isPassword(value) || value.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters and at most 72 bytes.");
  }
  return value;
}

async function withUniqueEmail<T>(write: Promise<T>) {
  try {
    return await write;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ApiError(409, "An account with that email already exists.");
    }
    throw error;
  }
}

router.use("/auth", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.post("/auth/signup", limitCredentials, async (req, res) => {
  const { name, email, password, role = "BUYER" } = req.body ?? {};
  if (role !== "BUYER" && role !== "SELLER") throw new ApiError(400, "Choose a buyer or seller account.");
  const profile = { name: nameFrom(name), email: emailFrom(email), role } as const;
  checkAuthConfiguration();
  const hash = await bcrypt.hash(newPassword(password), hashRounds);
  const user = await withUniqueEmail(prisma.user.create({ data: { ...profile, password: hash }, select: userFields }));
  await startSession(res, { id: user.id, password: hash });
  res.status(201).json({ success: true, data: user });
});

router.post("/auth/login", limitCredentials, async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!isPassword(password)) throw new ApiError(401, loginFailure);
  checkAuthConfiguration();
  const user = await prisma.user.findUnique({ where: { email: emailFrom(email) } });
  const hash = user?.password.startsWith("$2") ? user.password : dummyHash;
  if (!(await bcrypt.compare(password, hash)) || !user || hash === dummyHash) throw new ApiError(401, loginFailure);
  await startSession(res, user);
  const { id, name, email: accountEmail, role } = user;
  res.json({ success: true, data: { id, name, email: accountEmail, role } });
});

router.post("/auth/logout", readSession, async (req, res) => {
  if (req.auth) await prisma.authSession.deleteMany({ where: { id: req.auth.sessionId } });
  clearSession(res);
  res.status(204).end();
});

router.get("/auth/me", readSession, requireRoles(), (req, res) => {
  res.json({ success: true, data: currentUser(req) });
});

router.put("/auth/me", readSession, requireRoles(), async (req, res) => {
  const account = currentUser(req);
  const name = nameFrom(req.body?.name);
  const email = emailFrom(req.body?.email);
  if (email !== account.email) {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: account.id } });
    const password = req.body?.currentPassword;
    if (!isPassword(password) || !(await bcrypt.compare(password, user.password))) {
      throw new ApiError(400, "Enter your current password to change your email address.");
    }
  }
  const user = await withUniqueEmail(prisma.user.update({ where: { id: account.id }, data: { name, email }, select: userFields }));
  res.json({ success: true, data: user });
});

router.put("/auth/password", readSession, requireRoles(), async (req, res) => {
  const { id } = currentUser(req);
  const user = await prisma.user.findUniqueOrThrow({ where: { id } });
  const { currentPassword, password } = req.body ?? {};
  if (!isPassword(currentPassword) || !(await bcrypt.compare(currentPassword, user.password))) {
    throw new ApiError(400, "Current password is incorrect.");
  }
  const hash = await bcrypt.hash(newPassword(password), hashRounds);
  await prisma.$transaction(async (tx) => {
    const changed = await tx.user.updateMany({ where: { id, password: user.password }, data: { password: hash } });
    if (!changed.count) throw new ApiError(409, "Password changed. Please sign in again.");
    await tx.authSession.deleteMany({ where: { userId: id } });
  });
  clearSession(res);
  res.status(204).end();
});

export default router;
