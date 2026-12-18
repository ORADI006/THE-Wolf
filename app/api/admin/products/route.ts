import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { getCurrentAdmin, validSameOrigin, writeAudit } from "../../../../lib/admin-auth";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
function slugify(value: string) { return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90); }
async function allowed(permission: string) { const admin = await getCurrentAdmin(); return admin && (admin.role === "super_admin" || admin.permissions?.[permission]) ? admin : null; }
export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  if (admin.role !== "super_admin" && !admin.permissions?.manage_products) return NextResponse.json({ error: "Permission insuffisante." }, { status: 403 });
  try { const db = getDb(); const products = await db`SELECT p.*, c.name AS collection_name, (SELECT m.blob_url FROM product_media pm JOIN media_assets m ON m.id=pm.media_id WHERE pm.product_id=p.id AND pm.is_primary=true LIMIT 1) AS primary_image,(SELECT pm.media_id FROM product_media pm WHERE pm.product_id=p.id AND pm.is_primary=true LIMIT 1) AS primary_media_id FROM products p LEFT JOIN collections c ON c.id=p.collection_id ORDER BY p.sort_order,p.created_at DESC`; return NextResponse.json({ products }, { headers: { "Cache-Control": "no-store" } }); }
  catch { return NextResponse.json({ error: "Chargement des produits impossible." }, { status: 503 }); }
}
export async function POST(request: Request) {
  if (!validSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  const admin = await allowed("manage_products");
  if (!admin) return NextResponse.json({ error: "Non autorisé ou permission insuffisante." }, { status: 403 });
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const price = Number(body.price);
    if (!name || name.length > 180 || !Number.isFinite(price) || price < 0) return NextResponse.json({ error: "Nom ou prix invalide." }, { status: 400 });
    const slug = slugify(String(body.slug || name)) || "product-" + Date.now();
    const db = getDb();
    const rows = await db`INSERT INTO products (name,slug,description,price,currency,stock_quantity,status,collection_id) VALUES (${name},${slug},${String(body.description || "").slice(0,5000)},${price},${String(body.currency || "USD").toUpperCase().slice(0,3)},${Math.max(0,Math.floor(Number(body.stock_quantity)||0))},${["draft","published","archived"].includes(body.status) ? body.status : "draft"},${body.collection_id || null}) RETURNING *`;
    if(body.media_id){const media=await db`SELECT id FROM media_assets WHERE id=${body.media_id} LIMIT 1`;if(!media.length){await db`DELETE FROM products WHERE id=${rows[0].id}`;return NextResponse.json({error:"Média introuvable."},{status:400});}await db`INSERT INTO product_media(product_id,media_id,is_primary) VALUES(${rows[0].id},${body.media_id},true) ON CONFLICT(product_id,media_id) DO UPDATE SET is_primary=true`;}
    await writeAudit(admin.id, "product_created", "product", rows[0].id, { name });
    return NextResponse.json({ product: rows[0] }, { status: 201 });
  } catch { return NextResponse.json({ error: "Création impossible. Vérifie que le slug est unique." }, { status: 400 }); }
}
export async function PATCH(request: Request) {
  if (!validSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  const admin = await allowed("manage_products");
  if (!admin) return NextResponse.json({ error: "Non autorisé ou permission insuffisante." }, { status: 403 });
  try {
    const body = await request.json(); const id = String(body.id || "");
    const name = String(body.name || "").trim(); const price = Number(body.price);
    if (!id || !name || !Number.isFinite(price) || price < 0) return NextResponse.json({ error: "Données produit invalides." }, { status: 400 });
    const db = getDb();
    const rows = await db`UPDATE products SET name=${name}, slug=${slugify(String(body.slug || name))}, description=${String(body.description || "").slice(0,5000)}, price=${price}, currency=${String(body.currency || "USD").toUpperCase().slice(0,3)}, stock_quantity=${Math.max(0,Math.floor(Number(body.stock_quantity)||0))}, status=${["draft","published","archived"].includes(body.status) ? body.status : "draft"}, collection_id=${body.collection_id || null} WHERE id=${id} RETURNING *`;
    if (!rows.length) return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
    if(body.media_id){const media=await db`SELECT id FROM media_assets WHERE id=${body.media_id} LIMIT 1`;if(!media.length)return NextResponse.json({error:"Média introuvable."},{status:400});await db`UPDATE product_media SET is_primary=false WHERE product_id=${id}`;await db`INSERT INTO product_media(product_id,media_id,is_primary) VALUES(${id},${body.media_id},true) ON CONFLICT(product_id,media_id) DO UPDATE SET is_primary=true`;}else if(body.media_id===null){await db`DELETE FROM product_media WHERE product_id=${id}`;}
    await writeAudit(admin.id, "product_updated", "product", id, { name });
    return NextResponse.json({ product: rows[0] });
  } catch { return NextResponse.json({ error: "Modification impossible. Vérifie que le slug est unique." }, { status: 400 }); }
}
export async function DELETE(request: Request) {
  if (!validSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  const admin = await allowed("manage_products");
  if (!admin) return NextResponse.json({ error: "Non autorisé ou permission insuffisante." }, { status: 403 });
  try {
    const body = await request.json(); const id = String(body.id || "");
    if (!id) return NextResponse.json({ error: "Identifiant manquant." }, { status: 400 });
    const db = getDb(); const rows = await db`DELETE FROM products WHERE id=${id} RETURNING id,name`;
    if (!rows.length) return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
    await writeAudit(admin.id, "product_deleted", "product", id, { name: rows[0].name });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Suppression impossible." }, { status: 400 }); }
}
