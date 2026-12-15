import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { getCurrentAdmin, validSameOrigin, writeAudit } from "../../../../lib/admin-auth";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const keys=["manage_admins","manage_media","manage_products","manage_collections","view_audit_logs"];
export async function PATCH(request:Request) {
  if(!validSameOrigin(request)) return NextResponse.json({error:"Origine non autorisée."},{status:403});
  const actor=await getCurrentAdmin();
  if(!actor) return NextResponse.json({error:"Non autorisé."},{status:401});
  if(actor.role!=="super_admin") return NextResponse.json({error:"Seul le Super Admin peut modifier les comptes administrateurs."},{status:403});
  try {
    const body=await request.json();const id=String(body.id||"");
    if(!id||id===actor.id) return NextResponse.json({error:"Modification de ce compte non autorisée."},{status:400});
    const db=getDb();
    const target=await db`SELECT id,email,role FROM admin_users WHERE id=${id} LIMIT 1`;
    if(!target.length) return NextResponse.json({error:"Administrateur introuvable."},{status:404});
    if(target[0].role==="super_admin") return NextResponse.json({error:"Le Super Admin ne peut pas être désactivé ou modifié."},{status:403});
    if(body.status!==undefined) {
      if(!["active","disabled"].includes(body.status)) return NextResponse.json({error:"Statut invalide."},{status:400});
      await db`UPDATE admin_users SET status=${body.status} WHERE id=${id}`;
    }
    if(body.permissions!==undefined) {
      const requested=body.permissions&&typeof body.permissions==="object"?body.permissions:{};
      const permissions=Object.fromEntries(keys.map(k=>[k,requested[k]===true]));
      await db`UPDATE admin_users SET permissions=${db.json(permissions)} WHERE id=${id}`;
    }
    await writeAudit(actor.id,"admin_account_updated","admin_user",id,{email:target[0].email,status:body.status||null,permissionsChanged:body.permissions!==undefined});
    return NextResponse.json({ok:true});
  } catch { return NextResponse.json({error:"Mise à jour impossible."},{status:400}); }
}
