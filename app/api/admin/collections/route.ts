import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { getCurrentAdmin, validSameOrigin, writeAudit } from "../../../../lib/admin-auth";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
function slugify(value: string) { return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90); }
async function allowed() { const admin = await getCurrentAdmin(); return admin && (admin.role === "super_admin" || admin.permissions?.manage_collections) ? admin : null; }
export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  if (admin.role !== "super_admin" && !admin.permissions?.manage_collections) return NextResponse.json({ error: "Permission insuffisante." }, { status: 403 });
  try { const db = getDb(); const collections = await db`SELECT c.*,m.blob_url AS cover_url,(SELECT count(*)::int FROM products p WHERE p.collection_id=c.id) AS product_count FROM collections c LEFT JOIN media_assets m ON m.id=c.cover_media_id ORDER BY c.sort_order,c.created_at DESC`; return NextResponse.json({ collections }, { headers: { "Cache-Control": "no-store" } }); }
  catch { return NextResponse.json({ error: "Chargement des collections impossible." }, { status: 503 }); }
}
export async function POST(request: Request) {
  if (!validSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  const admin = await allowed(); if (!admin) return NextResponse.json({ error: "Non autorisé ou permission insuffisante." }, { status: 403 });
  try { const body = await request.json(); const name = String(body.name || "").trim(); if (!name || name.length > 160) return NextResponse.json({ error: "Nom invalide." }, { status: 400 }); const slug = slugify(String(body.slug || name)) || "collection-" + Date.now(); const db = getDb(); const rows = await db`INSERT INTO collections (name,slug,description,status,sort_order,cover_media_id) VALUES (${name},${slug},${String(body.description || "").slice(0,3000)},${["draft","published","archived"].includes(body.status) ? body.status : "draft"},${Math.floor(Number(body.sort_order)||0)},${body.cover_media_id || null}) RETURNING *`; await writeAudit(admin.id,"collection_created","collection",rows[0].id,{name}); return NextResponse.json({collection:rows[0]},{status:201}); }
  catch { return NextResponse.json({error:"Création impossible. Vérifie que le slug est unique."},{status:400}); }
}
export async function PATCH(request: Request) {
  if (!validSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  const admin = await allowed(); if (!admin) return NextResponse.json({ error: "Non autorisé ou permission insuffisante." }, { status: 403 });
  try { const body = await request.json(); const id=String(body.id||""); const name=String(body.name||"").trim(); if(!id||!name) return NextResponse.json({error:"Données invalides."},{status:400}); const db=getDb(); const rows=await db`UPDATE collections SET name=${name},slug=${slugify(String(body.slug||name))},description=${String(body.description||"").slice(0,3000)},status=${["draft","published","archived"].includes(body.status)?body.status:"draft"},sort_order=${Math.floor(Number(body.sort_order)||0)},cover_media_id=${body.cover_media_id || null} WHERE id=${id} RETURNING *`; if(!rows.length)return NextResponse.json({error:"Collection introuvable."},{status:404}); await writeAudit(admin.id,"collection_updated","collection",id,{name}); return NextResponse.json({collection:rows[0]}); }
  catch { return NextResponse.json({error:"Modification impossible. Vérifie que le slug est unique."},{status:400}); }
}
export async function DELETE(request: Request) {
  if (!validSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  const admin = await allowed(); if (!admin) return NextResponse.json({ error: "Non autorisé ou permission insuffisante." }, { status: 403 });
  try { const body=await request.json(); const id=String(body.id||""); if(!id)return NextResponse.json({error:"Identifiant manquant."},{status:400}); const db=getDb(); const rows=await db`DELETE FROM collections WHERE id=${id} RETURNING id,name`; if(!rows.length)return NextResponse.json({error:"Collection introuvable."},{status:404}); await writeAudit(admin.id,"collection_deleted","collection",id,{name:rows[0].name}); return NextResponse.json({ok:true}); }
  catch { return NextResponse.json({error:"Suppression impossible."},{status:400}); }
}
