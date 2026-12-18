"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function AcceptInvitePage() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { setToken(new URLSearchParams(window.location.search).get("token") || ""); }, []);

  async function activate(event: React.FormEvent) {
    event.preventDefault();
    if (password !== confirm) { setMessage("Les deux mots de passe ne correspondent pas."); return; }
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/invites/accept", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Activation impossible.");
      window.location.href = "/admin";
    } catch (error) { setMessage(error instanceof Error ? error.message : "Activation impossible."); }
    finally { setBusy(false); }
  }

  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20, background: "#090909", color: "#f4f1eb", fontFamily: "Arial,sans-serif" }}>
    <section style={{ width: "min(100%,480px)", padding: 30, border: "1px solid #333", borderRadius: 22, background: "#141414" }}>
      <p style={{ color: "#c5a879", letterSpacing: 3, fontSize: 11 }}>THE WOLF / INVITATION</p>
      <h1 style={{ fontSize: 34 }}>Rejoindre l’équipe.</h1>
      <p style={{ color: "#999", lineHeight: 1.6 }}>Choisis ton mot de passe personnel pour activer ton accès administrateur. Le lien ne peut être utilisé qu’une seule fois et expire après 72 heures.</p>
      <form onSubmit={activate} style={{ display: "grid", gap: 14, marginTop: 24 }}>
        <input type="password" minLength={12} maxLength={200} required placeholder="Mot de passe (12 caractères minimum)" value={password} onChange={e => setPassword(e.target.value)} style={{ padding: 14, borderRadius: 12, border: "1px solid #444", background: "#090909", color: "white" }}/>
        <input type="password" minLength={12} maxLength={200} required placeholder="Confirmer le mot de passe" value={confirm} onChange={e => setConfirm(e.target.value)} style={{ padding: 14, borderRadius: 12, border: "1px solid #444", background: "#090909", color: "white" }}/>
        <button disabled={busy || !token} style={{ padding: 14, borderRadius: 999, border: 0, background: "#f1eee8", fontWeight: 700, cursor: "pointer" }}>{busy ? "Activation…" : "Activer mon compte"}</button>
      </form>
      {message && <p role="alert" style={{ color: "#e1b98a", marginTop: 16 }}>{message}</p>}
      <Link href="/admin" style={{ display: "inline-block", marginTop: 20, color: "#aaa" }}>Retour à l’administration</Link>
    </section>
  </main>;
}
