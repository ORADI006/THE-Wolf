import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const db = getDb();
    const rows = await db`SELECT EXISTS(SELECT 1 FROM admin_users WHERE role = 'super_admin' AND status = 'active') AS initialized`;
    return NextResponse.json({ initialized: Boolean(rows[0]?.initialized) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ initialized: false, configured: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
