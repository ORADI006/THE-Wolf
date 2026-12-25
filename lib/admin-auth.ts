import "server-only";
import { createHash, createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { getDb } from "./db";

const scrypt = promisify(scryptCallback);
const COOKIE_NAME = "wolf_admin_session";
// Keep the administrator signed in across normal navigation and browser restarts.
// The session expires after 30 days; the user can still sign out manually.
const SESSION_SECONDS = 60 * 60 * 24 * 30;

export type Admin = { id: string; email: string; role: "super_admin" | "admin"; status: string; permissions: Record<string, boolean> };

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_SECRET must contain at least 32 characters.");
  return value;
}

export async function hashPassword(password: string) {
  if (password.length < 12 || password.length > 200) throw new Error("Le mot de passe doit contenir entre 12 et 200 caractères.");
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return "scrypt$" + salt + "$" + derived.toString("hex");
}

export async function verifyPassword(password: string, stored: string | null) {
  if (!stored) return false;
  const [algorithm, salt, hash] = stored.split("$");
  if (algorithm !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = (await scrypt(password, salt, expected.length)) as Buffer;
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function sign(value: string) { return createHmac("sha256", secret()).update(value).digest("base64url"); }

export function createSessionToken(adminId: string) {
  const payload = Buffer.from(JSON.stringify({ sub: adminId, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })).toString("base64url");
  return payload + "." + sign(payload);
}

export async function setAdminSession(adminId: string) {
  const jar = await cookies();
  jar.set(COOKIE_NAME, createSessionToken(adminId), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: SESSION_SECONDS });
}

export async function clearAdminSession() {
  const jar = await cookies();
  jar.set(COOKIE_NAME, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
}

export async function getCurrentAdmin(): Promise<Admin | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;
  let decoded: { sub: string; exp: number };
  try { decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")); } catch { return null; }
  if (!decoded.sub || decoded.exp < Math.floor(Date.now() / 1000)) return null;
  const db = getDb();
  const rows = await db`SELECT id, email, role, status, permissions FROM admin_users WHERE id = ${decoded.sub} AND status = 'active' LIMIT 1`;
  return (rows[0] as unknown as Admin) ?? null;
}

export function hashInviteToken(token: string) { return createHash("sha256").update(token).digest("hex"); }

export function validSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

export async function writeAudit(adminId: string, action: string, resourceType: string, resourceId: string | null = null, details: Record<string, unknown> = {}) {
  const db = getDb();
  await db`INSERT INTO admin_audit_logs (actor_admin_id, action, resource_type, resource_id, details) VALUES (${adminId}, ${action}, ${resourceType}, ${resourceId}, ${db.json(details as never)})`;
}
