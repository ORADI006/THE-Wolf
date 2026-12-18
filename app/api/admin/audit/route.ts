import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { getCurrentAdmin } from "../../../../lib/admin-auth";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET() {
  const admin=await getCurrentAdmin();
  if(!admin) return NextResponse.json({error:"Non autorisé."},{status:401});
  if(admin.role!=="super_admin"&&!admin.permissions?.view_audit_logs) return NextResponse.json({error:"Permission insuffisante."},{status:403});
  try { const db=getDb();const logs=await db`SELECT l.id,l.action,l.resource_type,l.resource_id,l.details,l.created_at,u.email AS actor_email FROM admin_audit_logs l LEFT JOIN admin_users u ON u.id=l.actor_admin_id ORDER BY l.created_at DESC LIMIT 200`;return NextResponse.json({logs},{headers:{"Cache-Control":"no-store"}}); }
  catch { return NextResponse.json({error:"Journal indisponible."},{status:503}); }
}
