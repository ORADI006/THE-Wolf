import { NextResponse } from "next/server";
import { getCurrentAdmin } from "../../../../lib/admin-auth";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const admin = await getCurrentAdmin();
    return NextResponse.json({ admin }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ admin: null, error: "Service indisponible." }, { status: 503 });
  }
}
