import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { getCurrentAdmin, validSameOrigin, writeAudit } from "../../../lib/admin-auth";
import { ensureDefaultMediaSlots } from "../../../lib/default-media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function ensureSettingsTable() {
  const db = getDb();
  await db.unsafe(`
    CREATE TABLE IF NOT EXISTS site_settings (
      key text PRIMARY KEY,
      value jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now(),
      updated_by text
    )
  `);
  return db;
}

export async function GET() {
  try {
    const db = await ensureSettingsTable();
    const defaults = await ensureDefaultMediaSlots(db);
    const defaultHero = defaults.find((item: any) => item.metadata?.slot_key === "homepage-hero" && item.status === "published");
    const rows = await db`
      SELECT s.value, m.blob_url AS hero_image
      FROM site_settings s
      LEFT JOIN media_assets m ON m.id::text = s.value->>'hero_media_id' AND m.status = 'published'
      WHERE s.key = 'brand'
      LIMIT 1
    `;
    return NextResponse.json({
      heroImage: rows[0]?.hero_image || defaultHero?.blob_url || null,
      palette: rows[0]?.value?.palette || null
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Paramètres visuels indisponibles." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!validSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  const admin = await getCurrentAdmin();
  if (!admin || !(admin.role === "super_admin" || admin.permissions?.manage_media)) {
    return NextResponse.json({ error: "Permission insuffisante." }, { status: 403 });
  }
  try {
    const body = await request.json();
    const heroMediaId = String(body.hero_media_id || "");
    const palette = body.palette;
    const isHex = (value: unknown) => typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
    if (!heroMediaId || !palette || !isHex(palette.background) || !isHex(palette.accent)) {
      return NextResponse.json({ error: "Photo ou palette invalide." }, { status: 400 });
    }
    const db = await ensureSettingsTable();
    const media = await db`SELECT id FROM media_assets WHERE id::text = ${heroMediaId} AND media_type = 'image' AND status = 'published' LIMIT 1`;
    if (!media.length) return NextResponse.json({ error: "La photo publiée est introuvable." }, { status: 404 });
    await db`
      INSERT INTO site_settings (key, value, updated_at, updated_by)
      VALUES ('brand', ${db.json({ hero_media_id: heroMediaId, palette: { background: palette.background, accent: palette.accent, soft: "rgba(255,255,255,.10)" } })}, now(), ${admin.id})
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by
    `;
    await writeAudit(admin.id, "brand_identity_updated", "site_setting", "brand", { heroMediaId });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Enregistrement de l’identité visuelle impossible." }, { status: 503 });
  }
}
