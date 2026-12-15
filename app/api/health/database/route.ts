import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    const rows = await db.unsafe("SELECT to_regclass('public.admin_users')::text AS admin_users, to_regclass('public.media_assets')::text AS media_assets, to_regclass('public.products')::text AS products");
    const schema = rows[0];
    const ready = Boolean(schema?.admin_users && schema?.media_assets && schema?.products);
    if (!ready) return NextResponse.json({ status: "connected", schema: "incomplete" }, { status: 503, headers: { "Cache-Control": "no-store" } });
    return NextResponse.json({ status: "ok", database: "connected", schema: "ready" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ status: "unavailable", message: "Database connection is not configured or could not be established." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
