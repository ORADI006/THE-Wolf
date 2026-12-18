"use client";

import { useState } from "react";
import AdminShell from "../../../components/admin-shell";
import Link from "next/link";
import { ArrowLeft, ImagePlus, Palette, Save, CheckCircle2 } from "lucide-react";

type PaletteData = { background: string; accent: string; soft: string };

async function prepareImage(file: File): Promise<{ dataUrl: string; palette: PaletteData }> {
  const source = await new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = reject;
    image.src = url;
  });
  const scale = Math.min(1, 1600 / Math.max(source.naturalWidth, source.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(source.naturalWidth * scale);
  canvas.height = Math.round(source.naturalHeight * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Analyse d’image indisponible sur ce navigateur.");
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.82);

  const sample = document.createElement("canvas");
  sample.width = 48; sample.height = 48;
  const sampleCtx = sample.getContext("2d", { willReadFrequently: true });
  if (!sampleCtx) throw new Error("Impossible de lire les couleurs de la photo.");
  sampleCtx.drawImage(source, 0, 0, 48, 48);
  const pixels = sampleCtx.getImageData(0, 0, 48, 48).data;
  const buckets = new Map<string, { r: number; g: number; b: number; count: number; sat: number }>();
  for (let i = 0; i < pixels.length; i += 16) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2], a = pixels[i + 3];
    if (a < 180) continue;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), sat = max === 0 ? 0 : (max - min) / max;
    if (max > 248 && min > 235) continue;
    const key = [r, g, b].map(v => Math.round(v / 32) * 32).join("-");
    const old = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0, sat: 0 };
    old.r += r; old.g += g; old.b += b; old.count++; old.sat += sat; buckets.set(key, old);
  }
  const ranked = [...buckets.values()].sort((a, b) => b.count * (1 + b.sat / b.count * 0.35) - a.count * (1 + a.sat / a.count * 0.35));
  const dominant = ranked[0];
  if (!dominant) throw new Error("Aucune couleur exploitable dans cette photo.");
  let r = Math.round(dominant.r / dominant.count), g = Math.round(dominant.g / dominant.count), b = Math.round(dominant.b / dominant.count);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const factor = luminance > 0.62 ? 0.42 : 0.62;
  r = Math.round(r * factor); g = Math.round(g * factor); b = Math.round(b * factor);
  const accent = ranked.find(x => x.sat / x.count > 0.32) || dominant;
  const hex = (v: number) => v.toString(16).padStart(2, "0");
  return {
    dataUrl,
    palette: {
      background: "#" + hex(r) + hex(g) + hex(b),
      accent: "#" + hex(Math.round(accent.r / accent.count)) + hex(Math.round(accent.g / accent.count)) + hex(Math.round(accent.b / accent.count)),
      soft: "rgba(255,255,255,.10)"
    }
  };
}

export default function AdminPage() {
  const [image, setImage] = useState("");
  const [palette, setPalette] = useState<PaletteData | null>(null);
  const [filename, setFilename] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function onChoose(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setMessage("Choisis un fichier image."); return; }
    if (file.size > 12 * 1024 * 1024) { setMessage("La photo doit faire moins de 12 Mo."); return; }
    setBusy(true); setMessage("Analyse des couleurs en cours…");
    try {
      const result = await prepareImage(file);
      setImage(result.dataUrl); setPalette(result.palette); setFilename(file.name);
      setMessage("Photo analysée. La palette est prête.");
    } catch {
      setMessage("Impossible d’analyser cette image. Essaie une autre photo.");
    } finally { setBusy(false); }
  }

  async function publish() {
    if (!image || !palette || busy) return;
    setBusy(true);
    setMessage("Envoi de la photo vers la bibliothèque sécurisée…");
    try {
      const imageBlob = await (await fetch(image)).blob();
      const file = new File([imageBlob], filename || "wolf-brand.jpg", { type: "image/jpeg" });
      const form = new FormData();
      form.append("file", file);
      form.append("title", "Identité visuelle — " + (filename || "THE WOLF"));
      form.append("section", "hero");
      form.append("media_type", "image");
      form.append("alt_text", "Visuel principal de THE WOLF");
      form.append("status", "published");
      const uploadResponse = await fetch("/api/admin/media", { method: "POST", body: form });
      const uploadData = await uploadResponse.json();
      if (!uploadResponse.ok || !uploadData.media?.id) throw new Error(uploadData.error || "Téléversement impossible.");
      setMessage("Photo enregistrée. Publication de la nouvelle identité visuelle…");
      const saveResponse = await fetch("/api/brand-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hero_media_id: uploadData.media.id, palette })
      });
      const saveData = await saveResponse.json();
      if (!saveResponse.ok) throw new Error(saveData.error || "Enregistrement de la palette impossible.");
      setMessage("Identité visuelle publiée. Elle est maintenant partagée avec tous les visiteurs du site.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Publication impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminShell active="studio" title="Studio visuel"><main className="wolfAdmin">
      <header className="adminTop">
        <Link href="/" className="adminBack"><ArrowLeft size={17}/> Retour au site</Link>
        <span>THE WOLF <small>CONTROL ROOM</small></span>
        <span className="adminStatus">ADMIN · STUDIO</span>
      </header>
      <section className="adminIntro">
        <p className="adminEyebrow">VISUAL IDENTITY / AUTOMATION</p>
        <h1>PHOTO <i>TO PALETTE.</i></h1>
        <p>Ajoute une nouvelle photo. THE WOLF détecte ses couleurs dominantes et prépare automatiquement l’ambiance visuelle du site.</p>
      </section>
      <section className="adminWorkspace">
        <div className="adminUpload">
          <label htmlFor="wolf-photo" className="adminDrop">
            {image ? <img src={image} alt="Aperçu de la nouvelle photo"/> : <><ImagePlus size={34}/><strong>Ajouter une photo</strong><span>Portrait, tenue ou visuel de collection</span><small>JPG, PNG ou WEBP · 12 Mo maximum</small></>}
          </label>
          <input id="wolf-photo" type="file" accept="image/*" onChange={e => onChoose(e.target.files?.[0])} disabled={busy}/>
          {filename && <p className="adminFilename">{filename}</p>}
          <button className="adminPublish" onClick={publish} disabled={!palette || busy}><Save size={17}/> Publier cette identité visuelle</button>
          <p className="adminMessage" role="status">{message}</p>
        </div>
        <div className="adminPalette">
          <div className="adminPanelTitle"><Palette size={18}/><div><strong>Palette détectée</strong><small>Générée automatiquement depuis la photo</small></div></div>
          {palette ? <>
            <div className="adminSwatches">
              <div style={{ background: palette.background }}><span>FOND PRINCIPAL</span><b>{palette.background}</b></div>
              <div style={{ background: palette.accent }}><span>ACCENT</span><b>{palette.accent}</b></div>
              <div className="adminSoft"><span>VERRE / CARTES</span><b>SOFT GLASS</b></div>
            </div>
            <div className="adminPreview" style={{ background: palette.background }}>
              <span>THE WOLF / PREVIEW</span><h2>OWN YOUR<br/><i>INSTINCT.</i></h2>
              <button style={{ background: palette.accent }}>EXPLORE COLLECTION <CheckCircle2 size={15}/></button>
            </div>
          </> : <div className="adminEmpty">La palette apparaîtra ici après l’ajout d’une photo.</div>}
        </div>
      </section>
      <footer className="adminFoot">THE WOLF · WEAR YOUR INSTINCT <span>VISUAL SYSTEM / 2026</span></footer>
    </main></AdminShell>
  );
}
