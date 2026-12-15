import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getDb } from "../../../../lib/db";
import { hashPassword, setAdminSession, validSameOrigin, writeAudit } from "../../../../lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeEqual(a: string, b: string) {
  const aa = Buffer.from(a);
  const bb = Buffer.from(b);
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}

export async function POST(request: Request) {
  if (!validSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  const bootstrapSecret = process.env.ADMIN_BOOTSTRAP_TOKEN;
  const supplied = request.headers.get("x-admin-bootstrap-token") || "";
  if (!bootstrapSecret || bootstrapSecret.length < 32 || !safeEqual(bootstrapSecret, supplied)) {
    return NextResponse.json({ error: "Initialisation non autorisée. Configure le jeton de première installation." }, { status: 403 });
  }
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (email !== (process.env.ADMIN_EMAIL || "drivelinkxv76@gmail.com").trim().toLowerCase()) {
      return NextResponse.json({ error: "Adresse Super Admin non autorisée." }, { status: 400 });
    }
    const db = getDb();
    await db.unsafe("ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS password_hash text");
    const existing = await db`SELECT id FROM admin_users WHERE role = 'super_admin' LIMIT 1`;
    if (existing.length) return NextResponse.json({ error: "Le Super Admin est déjà initialisé." }, { status: 409 });
    const passwordHash = await hashPassword(password);
    const rows = await db`INSERT INTO admin_users (email, role, status, permissions, password_hash) VALUES (${email}, 'super_admin', 'active', ${db.json({ manage_admins: true, manage_media: true, manage_products: true, manage_collections: true, view_audit_logs: true })}, ${passwordHash}) ON CONFLICT (email) DO UPDATE SET role = 'super_admin', status = 'active', permissions = EXCLUDED.permissions, password_hash = EXCLUDED.password_hash RETURNING id`;
    const id = rows[0].id as string;
    await writeAudit(id, "super_admin_bootstrap", "admin_user", id);
    await setAdminSession(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Initialisation impossible." }, { status: 400 });
  }
}
