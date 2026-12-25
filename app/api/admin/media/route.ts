import { NextResponse } from "next/server";
import { del, put } from "@vercel/blob";
import { getDb } from "../../../../lib/db";
import { getCurrentAdmin, validSameOrigin, writeAudit } from "../../../../lib/admin-auth";
import { ensureDefaultMediaSlots } from "../../../../lib/default-media";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const imageTypes=["image/jpeg","image/png","image/webp","image/avif"];
const videoTypes=["video/mp4","video/webm","video/quicktime"];
async function allowed(section?:string) { const admin=await getCurrentAdmin(); return admin&&(admin.role==="super_admin"||admin.permissions?.manage_media||(section==="outfit"&&(admin.permissions?.manage_products||admin.permissions?.manage_collections)))?admin:null; }
export async function GET() {
 const admin=await getCurrentAdmin();if(!admin||!(admin.role==="super_admin"||admin.permissions?.manage_media||admin.permissions?.manage_products||admin.permissions?.manage_collections))return NextResponse.json({error:"Non autorisé ou permission insuffisante."},{status:403});
 try{const db=getDb();const media=await ensureDefaultMediaSlots(db);return NextResponse.json({media},{headers:{"Cache-Control":"no-store"}});}
 catch{return NextResponse.json({error:"Chargement des médias impossible."},{status:503});}
}
export async function POST(request:Request) {
 if(!validSameOrigin(request))return NextResponse.json({error:"Origine non autorisée."},{status:403});
 if(!process.env.BLOB_READ_WRITE_TOKEN)return NextResponse.json({error:"Le stockage Vercel Blob n’est pas encore configuré."},{status:503});
 let uploadedUrl:string|undefined;
 try{
  const form=await request.formData();const file=form.get("file");
  if(!(file instanceof File))return NextResponse.json({error:"Fichier manquant."},{status:400});
  const mediaType=String(form.get("media_type")||"image");
  const validTypes=mediaType==="video"?videoTypes:imageTypes;
  const limit=mediaType==="video"?100:15;
  if(!validTypes.includes(file.type)||file.size>limit*1024*1024)return NextResponse.json({error:"Format non accepté ou fichier trop volumineux."},{status:400});
  const section=String(form.get("section")||"other");
  if(!["hero","collection","outfit","journal","product","other"].includes(section))return NextResponse.json({error:"Section invalide."},{status:400});
  const admin=await allowed(section);if(!admin)return NextResponse.json({error:"Non autorisé ou permission insuffisante."},{status:403});
  const title=String(form.get("title")||file.name).slice(0,180);
  const replaceId=String(form.get("replace_id")||"");
  const altText=String(form.get("alt_text")||"").slice(0,500);
  const status=String(form.get("status")||"draft");
  const blob=await put("the-wolf/"+section+"/"+file.name,file,{access:"public",addRandomSuffix:true,contentType:file.type});
  uploadedUrl=blob.url;
  const db=getDb();
  if(replaceId){
   const previous=await db`SELECT id,blob_url,metadata,media_type FROM media_assets WHERE id=${replaceId} LIMIT 1`;
   if(!previous.length){await del(blob.url);return NextResponse.json({error:"Média à remplacer introuvable."},{status:404});}
   if(previous[0].metadata?.slot_key && previous[0].media_type!==mediaType){await del(blob.url);return NextResponse.json({error:"Le type du média associé à cette section ne peut pas être changé."},{status:400});}
   const rows=await db`UPDATE media_assets SET title=${title},section=${section},media_type=${mediaType},mime_type=${file.type},blob_url=${blob.url},pathname=${blob.pathname},alt_text=${altText},status=${["draft","published","archived"].includes(status)?status:"draft"},file_size_bytes=${file.size},uploaded_by=${admin.id} WHERE id=${replaceId} RETURNING *`;
   try{await del(previous[0].blob_url);}catch{}
   await writeAudit(admin.id,"media_replaced","media_asset",replaceId,{title,mediaType,section});
   return NextResponse.json({media:rows[0]});
  }
  const rows=await db`INSERT INTO media_assets (title,section,media_type,mime_type,blob_url,pathname,alt_text,status,file_size_bytes,uploaded_by) VALUES (${title},${section},${mediaType},${file.type},${blob.url},${blob.pathname},${altText},${["draft","published","archived"].includes(status)?status:"draft"},${file.size},${admin.id}) RETURNING *`;
  await writeAudit(admin.id,"media_uploaded","media_asset",rows[0].id,{title,mediaType,section});
  return NextResponse.json({media:rows[0]},{status:201});
 }catch{
  if(uploadedUrl){try{await del(uploadedUrl);}catch{}}
  return NextResponse.json({error:"Téléversement impossible. Vérifie la configuration du stockage."},{status:503});
 }
}
export async function PATCH(request:Request) {
 if(!validSameOrigin(request))return NextResponse.json({error:"Origine non autorisée."},{status:403});
 const admin=await allowed();if(!admin)return NextResponse.json({error:"Non autorisé ou permission insuffisante."},{status:403});
 try{const body=await request.json();const id=String(body.id||"");const title=String(body.title||"").trim();const status=String(body.status||"draft");const altText=String(body.alt_text||"").slice(0,500);if(!id||!title||!["draft","published","archived"].includes(status))return NextResponse.json({error:"Données invalides."},{status:400});const db=getDb();const rows=await db`UPDATE media_assets SET title=${title.slice(0,180)},status=${status},alt_text=${altText} WHERE id=${id} RETURNING id,title,status,alt_text`;if(!rows.length)return NextResponse.json({error:"Média introuvable."},{status:404});await writeAudit(admin.id,"media_updated","media_asset",id,{title,status});return NextResponse.json({media:rows[0]});}
 catch{return NextResponse.json({error:"Modification impossible."},{status:400});}
}
export async function DELETE(request:Request) {
 if(!validSameOrigin(request))return NextResponse.json({error:"Origine non autorisée."},{status:403});
 const admin=await allowed();if(!admin)return NextResponse.json({error:"Non autorisé ou permission insuffisante."},{status:403});
 try{const body=await request.json();const id=String(body.id||"");const db=getDb();const rows=await db`SELECT id,blob_url,title,metadata FROM media_assets WHERE id=${id} LIMIT 1`;if(!rows.length)return NextResponse.json({error:"Média introuvable."},{status:404});if(rows[0].metadata?.slot_key)return NextResponse.json({error:"Ce média est utilisé par une section du site. Remplace-le au lieu de le supprimer."},{status:409});if(!process.env.BLOB_READ_WRITE_TOKEN)return NextResponse.json({error:"Le stockage Vercel Blob n’est pas configuré."},{status:503});await del(rows[0].blob_url);await db`DELETE FROM media_assets WHERE id=${id}`;await writeAudit(admin.id,"media_deleted","media_asset",id,{title:rows[0].title});return NextResponse.json({ok:true});}
 catch{return NextResponse.json({error:"Suppression impossible."},{status:400});}
}
