import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { getCurrentAdmin, validSameOrigin, writeAudit } from "../../../../lib/admin-auth";
export const runtime="nodejs";
export const dynamic="force-dynamic";
async function allowed(){const admin=await getCurrentAdmin();return admin&&(admin.role==="super_admin"||admin.permissions?.manage_products||admin.permissions?.manage_collections)?admin:null;}
export async function GET(){
 const admin=await allowed();if(!admin)return NextResponse.json({error:"Non autorisé ou permission insuffisante."},{status:403});
 try{const db=getDb();const looks=await db`SELECT l.*,m.blob_url AS cover_url,COALESCE((SELECT json_agg(json_build_object('id',i.id,'item_name',i.item_name,'item_note',i.item_note,'price',i.price,'product_id',i.product_id) ORDER BY i.sort_order) FROM outfit_items i WHERE i.look_id=l.id),'[]'::json) AS items FROM outfit_looks l LEFT JOIN media_assets m ON m.id=l.cover_media_id ORDER BY l.sort_order,l.created_at DESC`;return NextResponse.json({looks},{headers:{"Cache-Control":"no-store"}});}
 catch{return NextResponse.json({error:"Chargement des tenues impossible."},{status:503});}
}
export async function POST(request:Request){
 if(!validSameOrigin(request))return NextResponse.json({error:"Origine non autorisée."},{status:403});
 const admin=await allowed();if(!admin)return NextResponse.json({error:"Non autorisé ou permission insuffisante."},{status:403});
 try{
  const body=await request.json();const title=String(body.title||"").trim();if(!title||title.length>180)return NextResponse.json({error:"Titre invalide."},{status:400});
  const db=getDb();const items=Array.isArray(body.items)?body.items:[];
  const created=await db.begin(async tx=>{
   const rows=await tx`INSERT INTO outfit_looks(title,description,cover_media_id,total_price,currency,status,sort_order) VALUES(${title},${String(body.description||"").slice(0,3000)},${body.cover_media_id||null},${body.total_price===""||body.total_price==null?null:Number(body.total_price)},${String(body.currency||"USD").toUpperCase().slice(0,3)},${["draft","published","archived"].includes(body.status)?body.status:"draft"},${Math.floor(Number(body.sort_order)||0)}) RETURNING *`;
   for(let i=0;i<items.length&&i<20;i++){const item=items[i];const itemName=String(item.name||"").trim();if(!itemName)continue;await tx`INSERT INTO outfit_items(look_id,item_name,item_note,price,product_id,sort_order) VALUES(${rows[0].id},${itemName.slice(0,160)},${String(item.note||"").slice(0,300)},${Math.max(0,Number(item.price)||0)},${item.product_id||null},${i})`;}
   return rows[0];
  });
  await writeAudit(admin.id,"outfit_created","outfit_look",created.id,{title});return NextResponse.json({look:created},{status:201});
 }catch{return NextResponse.json({error:"Création impossible. Vérifie les prix et la couverture choisie."},{status:400});}
}
export async function PATCH(request:Request){
 if(!validSameOrigin(request))return NextResponse.json({error:"Origine non autorisée."},{status:403});
 const admin=await allowed();if(!admin)return NextResponse.json({error:"Non autorisé ou permission insuffisante."},{status:403});
 try{
  const body=await request.json();const id=String(body.id||"");const title=String(body.title||"").trim();if(!id||!title)return NextResponse.json({error:"Données invalides."},{status:400});
  const db=getDb();const items=Array.isArray(body.items)?body.items:[];
  const updated=await db.begin(async tx=>{
   const rows=await tx`UPDATE outfit_looks SET title=${title.slice(0,180)},description=${String(body.description||"").slice(0,3000)},cover_media_id=${body.cover_media_id||null},total_price=${body.total_price===""||body.total_price==null?null:Number(body.total_price)},currency=${String(body.currency||"USD").toUpperCase().slice(0,3)},status=${["draft","published","archived"].includes(body.status)?body.status:"draft"} WHERE id=${id} RETURNING *`;
   if(!rows.length)return null;
   await tx`DELETE FROM outfit_items WHERE look_id=${id}`;
   for(let i=0;i<items.length&&i<20;i++){const item=items[i];const itemName=String(item.name||"").trim();if(!itemName)continue;await tx`INSERT INTO outfit_items(look_id,item_name,item_note,price,product_id,sort_order) VALUES(${id},${itemName.slice(0,160)},${String(item.note||"").slice(0,300)},${Math.max(0,Number(item.price)||0)},${item.product_id||null},${i})`;}
   return rows[0];
  });
  if(!updated)return NextResponse.json({error:"Tenue introuvable."},{status:404});
  await writeAudit(admin.id,"outfit_updated","outfit_look",id,{title});return NextResponse.json({look:updated});
 }catch{return NextResponse.json({error:"Modification impossible."},{status:400});}
}
export async function DELETE(request:Request){
 if(!validSameOrigin(request))return NextResponse.json({error:"Origine non autorisée."},{status:403});
 const admin=await allowed();if(!admin)return NextResponse.json({error:"Non autorisé ou permission insuffisante."},{status:403});
 try{const body=await request.json();const id=String(body.id||"");const db=getDb();const rows=await db`DELETE FROM outfit_looks WHERE id=${id} RETURNING id,title`;if(!rows.length)return NextResponse.json({error:"Tenue introuvable."},{status:404});await writeAudit(admin.id,"outfit_deleted","outfit_look",id,{title:rows[0].title});return NextResponse.json({ok:true});}
 catch{return NextResponse.json({error:"Suppression impossible."},{status:400});}
}
