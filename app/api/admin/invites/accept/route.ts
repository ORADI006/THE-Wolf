import { NextResponse } from "next/server";
import { getDb } from "../../../../../lib/db";
import { hashInviteToken, hashPassword, setAdminSession, validSameOrigin, writeAudit } from "../../../../../lib/admin-auth";

export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!validSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  try {
    const body = await request.json();
    const token = String(body.token || "");
    const password = String(body.password || "");
    if (token.length < 32) return NextResponse.json({ error: "Invitation invalide." }, { status: 400 });
    const passwordHash = await hashPassword(password);
    const db = getDb();
    const result = await db.begin(async (tx) => {
      const invites = await tx`SELECT id,email,permissions FROM admin_invites WHERE token_hash = ${hashInviteToken(token)} AND accepted_at IS NULL AND expires_at > now() FOR UPDATE`;
      const invite = invites[0];
      if (!invite) return null;
      const admins = await tx`UPDATE admin_users SET status = 'active', password_hash = ${passwordHash}, permissions = ${tx.json(invite.permissions)} WHERE email = ${invite.email} AND status = 'invited' RETURNING id`;
      if (!admins.length) return null;
      await tx`UPDATE admin_invites SET accepted_at = now() WHERE id = ${invite.id}`;
      return { id: admins[0].id as string };
    });
    if (!result) return NextResponse.json({ error: "Invitation invalide, expirée ou déjà utilisée." }, { status: 400 });
    await writeAudit(result.id, "admin_invitation_accepted", "admin_user", result.id);
    await setAdminSession(result.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Activation impossible." }, { status: 400 });
  }
}
