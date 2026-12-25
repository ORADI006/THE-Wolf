import type { NeonQueryFunction } from "@neondatabase/serverless";

export const DEFAULT_MEDIA_SLOTS = [
  { key:"homepage-hero", title:"Accueil — Portrait principal", section:"hero", media_type:"image", mime_type:"image/jpeg", url:"/media/WhatsApp%20Image%202026-12-10%20at%2012.27.21.jpeg", alt:"Portrait principal THE WOLF" },
  { key:"product-oversized-tee", title:"Produit — Oversized Tee", section:"product", media_type:"image", mime_type:"image/jpeg", url:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85", alt:"Oversized Tee" },
  { key:"product-shadow-runner", title:"Produit — Shadow Runner", section:"product", media_type:"image", mime_type:"image/jpeg", url:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85", alt:"Shadow Runner" },
  { key:"product-monochrome-layer", title:"Produit — Monochrome Layer", section:"product", media_type:"image", mime_type:"image/jpeg", url:"https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85", alt:"Monochrome Layer" },
  { key:"product-urban-form", title:"Produit — Urban Form", section:"product", media_type:"image", mime_type:"image/jpeg", url:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85", alt:"Urban Form" },
  { key:"outfit-urban-shadow", title:"Look — Urban Shadow", section:"outfit", media_type:"image", mime_type:"image/jpeg", url:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1400&q=90", alt:"Look Urban Shadow" },
  { key:"outfit-clean-classic", title:"Look — Clean Classic", section:"outfit", media_type:"image", mime_type:"image/jpeg", url:"https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=90", alt:"Look Clean Classic" },
  { key:"outfit-after-hours", title:"Look — After Hours", section:"outfit", media_type:"image", mime_type:"image/jpeg", url:"https://images.unsplash.com/photo-1506629905607-d9b4b8a9b1f4?auto=format&fit=crop&w=1400&q=90", alt:"Look After Hours" },
  { key:"outfit-weekend-form", title:"Look — Weekend Form", section:"outfit", media_type:"image", mime_type:"image/jpeg", url:"https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=90", alt:"Look Weekend Form" }
] as const;

export async function ensureDefaultMediaSlots(db: any) {
  await db.unsafe(`
    ALTER TABLE media_assets ADD COLUMN IF NOT EXISTS metadata jsonb NOT NULL DEFAULT '{}'::jsonb
  `);
  for (const slot of DEFAULT_MEDIA_SLOTS) {
    await db`
      INSERT INTO media_assets (title, section, media_type, mime_type, blob_url, pathname, alt_text, status, metadata)
      SELECT ${slot.title}, ${slot.section}, ${slot.media_type}, ${slot.mime_type},
             ${slot.url}, ${"site-slot/" + slot.key}, ${slot.alt}, 'published',
             ${db.json({ slot_key: slot.key, source: "site_default" })}
      WHERE NOT EXISTS (
        SELECT 1 FROM media_assets WHERE metadata->>'slot_key' = ${slot.key}
      )
    `;
  }
  return await db`SELECT id,title,section,media_type,mime_type,blob_url,pathname,alt_text,status,file_size_bytes,metadata,created_at FROM media_assets ORDER BY created_at DESC`;
}
