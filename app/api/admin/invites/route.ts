import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { getCurrentAdmin, hashInviteToken, validSameOrigin, writeAudit } from "../../../../lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const permissionKeys = ["manage_admins", "manage_media", "manage_products", "manage_collections", "view_audit_logs"];

export async function GET() {
  try {
    const actor = await getCurrentAdmin();
    if (!actor) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
    if (actor.role !== "super_admin" && !actor.permissions?.manage_admins) return NextResponse.json({ error: "Permission insuffisante." }, { status: 403 });
    const db = getDb();
    const admins = await db`SELECT id,email,role,status,permissions,created_at,last_login_at FROM admin_users ORDER BY created_at DESC`;
    return NextResponse.json({ admins }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Impossible de charger les administrateurs." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!validSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  const actor = await getCurrentAdmin();
  if (!actor) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  if (actor.role !== "super_admin" && !actor.permissions?.manage_admins) return NextResponse.json({ error: "Permission insuffisante." }, { status: 403 });
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ error: "Adresse e-mail invalide." }, { status: 400 });
    }
    const requested = body.permissions && typeof body.permissions === "object" ? body.permissions : {};
    const permissions = Object.fromEntries(permissionKeys.map((key) => [key, requested[key] === true]));
    const db = getDb();
    const exists = await db`SELECT id FROM admin_users WHERE email = ${email} LIMIT 1`;
    if (exists.length) return NextResponse.json({ error: "Un compte existe déjà avec cette adresse." }, { status: 409 });
    const token = randomBytes(32).toString("base64url");
    const inviteIdRows = await db`INSERT INTO admin_users (email, role, status, permissions, invited_by) VALUES (${email}, 'admin', 'invited', ${db.json(permissions)}, ${actor.id}) RETURNING id`;
    const adminId = inviteIdRows[0].id as string;
    await db`INSERT INTO admin_invites (email, token_hash, permissions, invited_by, expires_at) VALUES (${email}, ${hashInviteToken(token)}, ${db.json(permissions)}, ${actor.id}, now() + interval '72 hours')`;
    await writeAudit(actor.id, "admin_invited", "admin_user", adminId, { email });
    const base = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    return NextResponse.json({ ok: true, invitationUrl: base + "/admin/accept-invite?token=" + encodeURIComponent(token), expiresInHours: 72 });
  } catch {
    return NextResponse.json({ error: "Création de l’invitation impossible." }, { status: 503 });
  }
}
