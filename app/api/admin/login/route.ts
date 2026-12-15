import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { setAdminSession, validSameOrigin, verifyPassword, writeAudit } from "../../../../lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!validSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const db = getDb();
    const rows = await db`SELECT id, password_hash, status FROM admin_users WHERE email = ${email} LIMIT 1`;
    const user = rows[0];
    if (!user || user.status !== "active" || !(await verifyPassword(password, user.password_hash))) {
      return NextResponse.json({ error: "Adresse e-mail ou mot de passe incorrect." }, { status: 401 });
    }
    await setAdminSession(user.id);
    await db`UPDATE admin_users SET last_login_at = now() WHERE id = ${user.id}`;
    await writeAudit(user.id, "admin_login", "admin_user", user.id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Connexion impossible. Vérifie la configuration du serveur." }, { status: 503 });
  }
}
