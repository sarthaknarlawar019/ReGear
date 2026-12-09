import { createHmac } from "node:crypto";
import type { CookieOptions, Request, RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";
import prisma from "../config/database.js";
import type { UserRole } from "../generated/prisma/enums.js";
import { ApiError } from "./errors.js";

export const userFields = { id: true, name: true, email: true, role: true } as const;
type AuthUser = { id: string; name: string; email: string; role: UserRole };

declare global {
  namespace Express {
    interface Request {
      auth?: { user: AuthUser; sessionId: string };
    }
  }
}

const cookieName = "regear_session";
const sessionSeconds = 60 * 60 * 12;
const tokenScope = { issuer: "regear", audience: "regear-web" };
const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/api",
};

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || Buffer.byteLength(value) < 32) {
    throw new ApiError(503, "Authentication is unavailable. Configure JWT_SECRET on the server.");
  }
  return value;
}

function passwordVersion(hash: string, key: string) {
  return createHmac("sha256", key).update(hash).digest("base64url");
}

export async function startSession(res: Response, user: { id: string; password: string }) {
  const key = secret();
  await prisma.authSession.deleteMany({ where: { userId: user.id, expiresAt: { lte: new Date() } } });
  const session = await prisma.authSession.create({
    data: { userId: user.id, expiresAt: new Date(Date.now() + sessionSeconds * 1000) },
  });
  const token = jwt.sign({ pv: passwordVersion(user.password, key) }, key, {
    ...tokenScope,
    algorithm: "HS256",
    subject: user.id,
    jwtid: session.id,
    expiresIn: sessionSeconds,
  });
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: sessionSeconds * 1000 });
}

export function checkAuthConfiguration() {
  secret();
}

export function clearSession(res: Response) {
  res.clearCookie(cookieName, cookieOptions);
}

export const readSession: RequestHandler = async (req, res, next) => {
  const token = req.get("cookie")?.split(/;\s*/).find((part) => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  if (!token) return next();

  const key = secret();
  let claims;
  try {
    claims = jwt.verify(token, key, { ...tokenScope, algorithms: ["HS256"] });
  } catch (error) {
    if (!(error instanceof jwt.JsonWebTokenError)) throw error;
    clearSession(res);
    return next();
  }

  if (typeof claims !== "object" || !claims.sub || !claims.jti) return next();
  const session = await prisma.authSession.findUnique({
    where: { id: claims.jti, userId: claims.sub, expiresAt: { gt: new Date() } },
    select: { id: true, user: { select: { ...userFields, password: true } } },
  });
  if (session && claims.pv === passwordVersion(session.user.password, key)) {
    const { id, name, email, role } = session.user;
    req.auth = { sessionId: session.id, user: { id, name, email, role } };
  } else {
    clearSession(res);
  }
  next();
};

export function currentUser(req: Request) {
  if (!req.auth) throw new ApiError(401, "Please sign in to continue.");
  return req.auth.user;
}

export function requireRoles(...roles: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    const user = currentUser(req);
    if (roles.length && !roles.includes(user.role)) {
      throw new ApiError(403, "Your account does not have access to this action.");
    }
    next();
  };
}
