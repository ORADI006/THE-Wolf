"use client";

import { useEffect, useState } from "react";
import AdminShell from "../../components/admin-shell";
import Link from "next/link";

type AdminRecord = { id: string; email: string; role: string; status: string; permissions: Record<string, boolean>; created_at: string; last_login_at: string | null };
const permissionLabels: Record<string, string> = {
  manage_admins: "Gérer les administrateurs",
  manage_media: "Gérer les photos et vidéos",
  manage_products: "Gérer les produits et les prix",
  manage_collections: "Gérer les collections",
  view_audit_logs: "Consulter le journal des actions"
};
const fieldStyle: React.CSSProperties = { width: "100%", padding: "14px 15px", borderRadius: 12, border: "1px solid #333", background: "#111", color: "#fff", outline: "none" };
const buttonStyle: React.CSSProperties = { padding: "13px 18px", borderRadius: 999, background: "#f1eee8", color: "#111", border: 0, fontWeight: 700, cursor: "pointer" };

export default function AdminPage() {
  const [configured, setConfigured] = useState(true);
  const [initialized, setInitialized] = useState(true);
  const [admin, setAdmin] = useState<AdminRecord | null>(null);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bootstrapToken, setBootstrapToken] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [permissions, setPermissions] = useState<Record<string, boolean>>({ manage_media: true, manage_products: true, manage_collections: true });
  const [invitationUrl, setInvitationUrl] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  async function refresh() {
    const [statusResponse, meResponse] = await Promise.all([fetch("/api/admin/status", { cache: "no-store" }), fetch("/api/admin/me", { cache: "no-store" })]);
    if (!statusResponse.ok) { setConfigured(false); return; }
    const status = await statusResponse.json();
    setConfigured(true);
    setInitialized(Boolean(status.initialized));
    const me = await meResponse.json();
    setAdmin(me.admin || null);
    if (me.admin) {
      const list = await fetch("/api/admin/invites", { cache: "no-store" });
      if (list.ok) setAdmins((await list.json()).admins || []);
    }
  }

  useEffect(() => { const params = new URLSearchParams(window.location.hash.slice(1)); const bootstrap = params.get("bootstrap"); if (bootstrap) setBootstrapToken(bootstrap); const savedTheme = window.localStorage.getItem("the-wolf-admin-theme"); if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme); refresh().catch(() => setConfigured(false)); }, []);
  useEffect(() => { window.localStorage.setItem("the-wolf-admin-theme", theme); }, [theme]);

  async function submit(path: string, payload: Record<string, unknown>, headers: Record<string, string> = {}) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Une erreur est survenue.");
      return data;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Une erreur est survenue.");
      return null;
    } finally { setBusy(false); }
  }

  async function authenticate() {
    const data = await submit(initialized ? "/api/admin/login" : "/api/admin/bootstrap", { email, password }, initialized ? {} : { "x-admin-bootstrap-token": bootstrapToken });
    if (data) { setPassword(""); setBootstrapToken(""); window.history.replaceState(null, "", "/admin"); setMessage(initialized ? "Connexion réussie." : "Compte Super Admin créé."); await refresh(); }
  }

  async function createInvite() {
    const data = await submit("/api/admin/invites", { email: inviteEmail, permissions });
    if (data?.invitationUrl) { setInvitationUrl(data.invitationUrl); setInviteEmail(""); setMessage("Invitation créée. Copie le lien et transmets-le à la personne concernée."); await refresh(); }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAdmin(null); setAdmins([]); setMessage("Session fermée.");
  }

  return (
    <main data-admin-theme={theme} style={{ minHeight: "100vh", background: "#090909", color: "#f4f1eb", padding: "28px clamp(18px, 5vw, 72px)", fontFamily: "Arial, sans-serif", transition: "background .3s ease, color .3s ease" }}>
      <style>{`
        [data-admin-theme="dark"]{--login-bg:#090909;--login-card:#111113;--login-fg:#f4f1eb;--login-muted:#aaa;--login-line:#ffffff24;--login-input:#111}
        [data-admin-theme="light"]{--login-bg:#f1f0f3;--login-card:#fff;--login-fg:#19191e;--login-muted:#686772;--login-line:#19191e20;--login-input:#faf9fb}
        [data-admin-theme]{background:var(--login-bg)!important;color:var(--login-fg)!important;min-height:100vh}
        [data-admin-theme] header{border-color:var(--login-line)!important}
        [data-admin-theme] section{background:var(--login-card)!important;border-color:var(--login-line)!important;box-shadow:0 18px 55px #0001}
        [data-admin-theme] h1,[data-admin-theme] h2,[data-admin-theme] strong{color:var(--login-fg)}
        [data-admin-theme] p,[data-admin-theme] label{color:var(--login-muted)!important}
        [data-admin-theme] input:not([type="checkbox"]){background:var(--login-input)!important;color:var(--login-fg)!important;border-color:var(--login-line)!important}
        [data-admin-theme] a{color:var(--login-fg)}
        [data-admin-theme] button{transition:background .2s,color .2s,border-color .2s}
        [data-admin-theme="light"] button[aria-label^="Activer"]{background:#fff!important;color:#19191e!important;border-color:var(--login-line)!important}
        [data-admin-theme="light"] form button{background:#19191e!important;color:#fff!important}
      `}</style>
      {!admin && (
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, borderBottom: "1px solid #292929", paddingBottom: 22 }}>
        <Link href="/" style={{ color: "inherit", textDecoration: "none", letterSpacing: 3, fontWeight: 800 }}>◈ THE WOLF <span style={{ color: "#777", fontSize: 10, letterSpacing: 2 }}>CONTROL ROOM</span></Link>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}><button type="button" aria-label={theme === "dark" ? "Activer le mode clair" : "Activer le mode sombre"} onClick={() => setTheme(current => current === "dark" ? "light" : "dark")} style={{ display: "inline-flex", alignItems: "center", gap: 8, border: "1px solid #7777", borderRadius: 30, padding: "9px 13px", background: "transparent", color: "inherit", cursor: "pointer", fontSize: 12 }}>{theme === "dark" ? "☀ Mode clair" : "☾ Mode sombre"}</button><Link href="/admin/studio" style={{ color: "#aaa", fontSize: 12 }}>Studio visuel</Link></div>
      </header>
      )}

      {!configured ? (
        <section style={{ maxWidth: 650, margin: "12vh auto", padding: 30, border: "1px solid #343434", borderRadius: 22, background: "#111" }}>
          <p style={{ color: "#c5a879", letterSpacing: 3, fontSize: 11 }}>CONFIGURATION REQUISE</p><h1 style={{ fontSize: 34 }}>Connexion à Neon</h1>
          <p style={{ color: "#aaa", lineHeight: 1.7 }}>Le serveur ne peut pas encore interroger la base de données. Configure DATABASE_URL dans l’environnement Preview de Vercel, puis redéploie cette branche. Ne colle jamais cette chaîne dans le chat.</p>
          <a href="https://vercel.com/oradi006s-projects/the-wolf-store/settings/environment-variables" target="_blank" rel="noreferrer" style={{ color: "#e7d2ad" }}>Ouvrir les variables Vercel ↗</a>
        </section>
      ) : !admin ? (
        <section style={{ maxWidth: 520, margin: "10vh auto", padding: 30, border: "1px solid #343434", borderRadius: 22, background: "#111" }}>
          <p style={{ color: "#c5a879", letterSpacing: 3, fontSize: 11 }}>THE WOLF / SECURE ACCESS</p>
          <h1 style={{ fontSize: 36, margin: "10px 0" }}>{initialized ? "Administration" : "Initialiser le Super Admin"}</h1>
          <p style={{ color: "#999", lineHeight: 1.6 }}>{initialized ? "Connecte-toi avec ton compte administrateur." : "Crée le compte principal réservé à drivelinkxv76@gmail.com. Le jeton d’installation est à configurer dans Vercel."}</p>
          <form onSubmit={(event) => { event.preventDefault(); authenticate(); }} style={{ display: "grid", gap: 13, marginTop: 25 }}>
            <label style={{ color: "#aaa", fontSize: 12 }}>Adresse e-mail<input value={email} onChange={e => setEmail(e.target.value)} type="email" required style={{ ...fieldStyle, marginTop: 7 }} /></label>
            {!initialized && <label style={{ color: "#aaa", fontSize: 12 }}>Jeton de première installation<input value={bootstrapToken} onChange={e => setBootstrapToken(e.target.value)} type="password" required style={{ ...fieldStyle, marginTop: 7 }} /></label>}
            <label style={{ color: "#aaa", fontSize: 12 }}>Mot de passe (12 caractères minimum)<input value={password} onChange={e => setPassword(e.target.value)} type="password" minLength={12} required style={{ ...fieldStyle, marginTop: 7 }} /></label>
            <button disabled={busy} style={{ ...buttonStyle, marginTop: 5, opacity: busy ? .6 : 1 }}>{busy ? "Patiente…" : initialized ? "Se connecter" : "Créer le Super Admin"}</button>
          </form>
          {message && <p role="status" style={{ color: "#d7b98b", marginTop: 18 }}>{message}</p>}
        </section>
      ) : (
        <AdminShell active="overview" title="Vue d’ensemble" email={admin.email} role={admin.role === "super_admin" ? "SUPER ADMINISTRATEUR" : "ADMINISTRATEUR"}>
        <div style={{ maxWidth: 1150, margin: "20px auto 0" }}>
          <p style={{ color: "#c5a879", letterSpacing: 3, fontSize: 11 }}>ADMINISTRATION / OVERVIEW</p>
          <h1 style={{ fontSize: "clamp(34px, 5vw, 58px)", margin: "10px 0" }}>Bienvenue dans <i>la meute.</i></h1>
          <p style={{ color: "#999", marginBottom: 34 }}>Session sécurisée · {admin.role === "super_admin" ? "Super Administrateur" : "Administrateur"}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12, marginBottom: 36 }}>
            {[["Administrateurs", admins.length],["Actifs", admins.filter(a => a.status === "active").length],["Invitations en attente", admins.filter(a => a.status === "invited").length]].map(([label,value]) => <div key={String(label)} style={{ padding: 22, background: "#141414", border: "1px solid #292929", borderRadius: 18 }}><div style={{ color: "#888", fontSize: 12 }}>{label}</div><strong style={{ display: "block", fontSize: 34, marginTop: 8 }}>{value}</strong></div>)}
          </div>
          {(admin.role === "super_admin" || admin.permissions?.manage_admins) && <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 28 }}>
            <div style={{ padding: 24, background: "#141414", border: "1px solid #292929", borderRadius: 20 }}>
              <h2 style={{ marginTop: 0 }}>Inviter un administrateur</h2>
              <form onSubmit={e => { e.preventDefault(); createInvite(); }} style={{ display: "grid", gap: 13 }}>
                <input type="email" required placeholder="adresse@exemple.com" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} style={fieldStyle}/>
                <p style={{ color: "#999", fontSize: 12, marginBottom: 0 }}>Autorisations à accorder :</p>
                {Object.entries(permissionLabels).map(([key,label]) => <label key={key} style={{ display: "flex", gap: 10, alignItems: "center", color: "#ddd", fontSize: 13 }}><input type="checkbox" checked={Boolean(permissions[key])} onChange={e => setPermissions(old => ({ ...old, [key]: e.target.checked }))}/>{label}</label>)}
                <button disabled={busy} style={buttonStyle}>Générer le lien d’invitation</button>
              </form>
              {invitationUrl && <div style={{ marginTop: 18, padding: 14, background: "#090909", borderRadius: 12, overflowWrap: "anywhere" }}><small style={{ color: "#aaa" }}>Lien valable 72 heures · à transmettre manuellement</small><p style={{ fontSize: 12 }}>{invitationUrl}</p><button onClick={() => navigator.clipboard.writeText(invitationUrl)} style={{ ...buttonStyle, padding: "9px 13px" }}>Copier le lien</button></div>}
            </div>
            <div style={{ padding: 24, background: "#141414", border: "1px solid #292929", borderRadius: 20 }}>
              <h2 style={{ marginTop: 0 }}>Équipe administrative</h2>
              <div style={{ display: "grid", gap: 12 }}>{admins.map(item => <div key={item.id} style={{ padding: 13, borderBottom: "1px solid #292929", display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}><div><strong style={{ display: "block", overflowWrap: "anywhere" }}>{item.email}</strong><small style={{ color: "#999" }}>{item.role === "super_admin" ? "Super Admin protégé" : item.status === "invited" ? "Invitation en attente" : item.status === "disabled" ? "Désactivé" : "Administrateur actif"}</small></div>{item.role !== "super_admin" && item.status !== "invited" && admin.role === "super_admin" && <button onClick={async () => { const next = item.status === "disabled" ? "active" : "disabled"; const response = await fetch("/api/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, status: next }) }); const data = await response.json(); setMessage(response.ok ? "Compte mis à jour." : data.error); await refresh(); }} style={{ background: "#292929", color: "#eee", border: "1px solid #444", borderRadius: 20, padding: "7px 10px", cursor: "pointer" }}>{item.status === "disabled" ? "Réactiver" : "Désactiver"}</button>}</div>)}</div>
            </div>
          </section>}
          {message && <p role="status" style={{ color: "#d7b98b", marginTop: 22 }}>{message}</p>}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 40 }}><Link href="/admin/catalog" style={{ ...buttonStyle, textDecoration: "none" }}>Gérer produits & collections</Link><Link href="/admin/outfits" style={{ ...buttonStyle, textDecoration: "none", background: "#222", color: "#eee" }}>Composer les looks</Link><Link href="/admin/media" style={{ ...buttonStyle, textDecoration: "none", background: "#222", color: "#eee" }}>Bibliothèque médias</Link><Link href="/admin/audit" style={{ ...buttonStyle, textDecoration: "none", background: "#222", color: "#eee" }}>Journal des actions</Link><Link href="/admin/team" style={{ ...buttonStyle, textDecoration: "none", background: "#222", color: "#eee" }}>Gérer les permissions</Link><Link href="/admin/studio" style={{ ...buttonStyle, textDecoration: "none", background: "#222", color: "#eee" }}>Ouvrir le studio visuel</Link><span style={{ color: "#777", alignSelf: "center", fontSize: 12 }}>La gestion centralisée des médias sera activée avec le stockage Blob.</span></div>
        </div>
        </AdminShell>
      )}
    </main>
  );
}
