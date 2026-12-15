import { NextResponse } from "next/server";
import { clearAdminSession, validSameOrigin } from "../../../../lib/admin-auth";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!validSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  await clearAdminSession();
  return NextResponse.json({ ok: true });
}
