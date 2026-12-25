import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { ensureDefaultMediaSlots } from "../../../lib/default-media";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(){
 try{
  const db=getDb();
  const [media,products,collections,looks]=await Promise.all([
   ensureDefaultMediaSlots(db),
   db`SELECT p.id,p.name,p.description,p.price,p.currency,p.sku,p.slug,p.collection_id,c.name AS collection_name,(SELECT m.blob_url FROM product_media pm JOIN media_assets m ON m.id=pm.media_id WHERE pm.product_id=p.id AND pm.is_primary=true AND m.status='published' LIMIT 1) AS image_url FROM products p LEFT JOIN collections c ON c.id=p.collection_id WHERE p.status='published' ORDER BY p.sort_order,p.created_at DESC`,
   db`SELECT c.id,c.name,c.slug,c.description,m.blob_url AS cover_url FROM collections c LEFT JOIN media_assets m ON m.id=c.cover_media_id WHERE c.status='published' ORDER BY c.sort_order,c.created_at DESC`,
   db`SELECT l.id,l.title,l.description,l.total_price,l.currency,m.blob_url AS image_url,COALESCE((SELECT json_agg(json_build_object('name',i.item_name,'note',i.item_note,'price',i.price) ORDER BY i.sort_order) FROM outfit_items i WHERE i.look_id=l.id),'[]'::json) AS pieces FROM outfit_looks l LEFT JOIN media_assets m ON m.id=l.cover_media_id WHERE l.status='published' ORDER BY l.sort_order,l.created_at DESC`
  ]);
  const defaultMedia=Object.fromEntries(media.filter((m:any)=>m.metadata?.slot_key && m.status==="published").map((m:any)=>[m.metadata.slot_key,m.blob_url]));
  return NextResponse.json({products,collections,looks,defaultMedia},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({products:[],collections:[],looks:[],database:"unavailable"},{status:200,headers:{"Cache-Control":"no-store"}});}
}
