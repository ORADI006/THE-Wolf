"use client";

import { useEffect, useState } from "react";
import AdminShell from "../../components/admin-shell";
import Link from "next/link";
import { Users, UserCheck, Clock3, UserPlus, ShieldCheck, Copy, ShoppingBag, Shirt, Images, ClipboardList, Settings2, ArrowUpRight } from "lucide-react";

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
  const [authChecked, setAuthChecked] = useState(false);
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
    if (!statusResponse.ok) { setConfigured(false); setAuthChecked(true); return; }
    const status = await statusResponse.json();
    setConfigured(true);
    setInitialized(Boolean(status.initialized));
    const me = await meResponse.json();
    setAdmin(me.admin || null);
    setAuthChecked(true);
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
      const response = await fetch(path, { method: "POST", credentials: "same-origin", cache: "no-store", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(payload) });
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

      {!authChecked ? (
        <section aria-live="polite" style={{ maxWidth: 520, margin: "18vh auto", padding: 30, textAlign: "center", color: "#aaa" }}>
          <p style={{ letterSpacing: 3, fontSize: 11 }}>THE WOLF / CONTROL ROOM</p>
          <h1 style={{ color: "#f4f1eb", fontSize: 26 }}>Vérification de la session…</h1>
          <p>Nous vérifions ton accès administrateur. Tu n’as pas besoin de te reconnecter.</p>
        </section>
      ) : !configured ? (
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
        <div className="wolf-overview" style={{ maxWidth: 1150, margin: "20px auto 0" }}><style>{`.wolf-overview .overview-stat-card{min-height:158px;padding:22px 23px;border:1px solid var(--shell-line);border-radius:20px;background:linear-gradient(145deg,var(--shell-card),var(--shell-card-soft));box-shadow:var(--shell-shadow);display:flex;flex-direction:column;justify-content:space-between;gap:12px}.wolf-overview .overview-stat-top{display:flex;align-items:center;justify-content:space-between;gap:12px;color:var(--shell-muted);font-size:12px}.wolf-overview .overview-stat-icon{width:38px;height:38px;display:grid;place-items:center;border:1px solid var(--shell-line);border-radius:13px;color:var(--shell-accent);background:var(--shell-hover)}.wolf-overview .overview-stat-card strong{font-size:clamp(30px,4vw,38px);line-height:1;font-weight:650;letter-spacing:-1.5px}.wolf-overview .overview-stat-card small{color:var(--shell-muted);font-size:11px}.wolf-overview .overview-panel{padding:25px;background:var(--shell-card);border:1px solid var(--shell-line);border-radius:22px;box-shadow:var(--shell-shadow);min-width:0}.wolf-overview .overview-panel h2{font-size:17px;letter-spacing:-.3px}.wolf-overview .overview-action{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:12px 16px;border-radius:13px;border:1px solid var(--shell-line);background:var(--shell-card);color:var(--shell-fg)!important;text-decoration:none;font-size:12px;font-weight:600;transition:transform .2s,background .2s,border-color .2s}.wolf-overview .overview-action:hover{transform:translateY(-2px);background:var(--shell-card-soft);border-color:var(--shell-accent)}.wolf-overview .overview-primary{background:var(--shell-fg);color:var(--shell-bg)!important;border-color:transparent}.wolf-overview input[type=email]{background:var(--shell-input)!important;color:var(--shell-fg)!important;border:1px solid var(--shell-line)!important;border-radius:12px;padding:13px 14px;min-width:0}.wolf-overview input[type=checkbox]{accent-color:var(--shell-accent)}.wolf-overview .overview-submit{display:inline-flex;align-items:center;justify-content:center;gap:9px;border:0;border-radius:12px;padding:13px 16px;background:var(--shell-fg);color:var(--shell-bg);font-weight:700;cursor:pointer}@media(max-width:640px){.wolf-overview .overview-panel{padding:18px}.wolf-overview .overview-stat-card{min-height:140px;padding:18px}}`}</style>
          <p style={{ color: "#c5a879", letterSpacing: 3, fontSize: 11 }}>ADMINISTRATION / OVERVIEW</p>
          <h1 style={{ fontSize: "clamp(34px, 5vw, 58px)", margin: "10px 0" }}>Bienvenue dans <i>la meute.</i></h1>
          <p style={{ color: "#999", marginBottom: 34 }}>Session sécurisée · {admin.role === "super_admin" ? "Super Administrateur" : "Administrateur"}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12, marginBottom: 36 }}>
            {[{label:"Administrateurs",value:admins.length,detail:"Comptes enregistrés",Icon:Users},{label:"Actifs",value:admins.filter(a => a.status === "active").length,detail:"Accès opérationnels",Icon:UserCheck},{label:"Invitations en attente",value:admins.filter(a => a.status === "invited").length,detail:"En attente d’activation",Icon:Clock3}].map(({label,value,detail,Icon}) => <article className="overview-stat-card" key={label}><div className="overview-stat-top"><span>{label}</span><span className="overview-stat-icon"><Icon size={19} strokeWidth={1.8}/></span></div><strong>{value}</strong><small>{detail}</small></article>)}
          </div>
          {(admin.role === "super_admin" || admin.permissions?.manage_admins) && <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", gap: 18 }}>
            <div className="overview-panel">
              <h2 style={{ marginTop: 0, display:"flex", alignItems:"center", gap:10 }}><UserPlus size={19}/> Inviter un administrateur</h2>
              <form onSubmit={e => { e.preventDefault(); createInvite(); }} style={{ display: "grid", gap: 13 }}>
                <input type="email" required placeholder="adresse@exemple.com" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} style={fieldStyle}/>
                <p style={{ color: "#999", fontSize: 12, marginBottom: 0 }}>Autorisations à accorder :</p>
                {Object.entries(permissionLabels).map(([key,label]) => <label key={key} style={{ display: "flex", gap: 10, alignItems: "center", color: "#ddd", fontSize: 13 }}><input type="checkbox" checked={Boolean(permissions[key])} onChange={e => setPermissions(old => ({ ...old, [key]: e.target.checked }))}/>{label}</label>)}
                <button disabled={busy} className="overview-submit"><ShieldCheck size={16}/> Générer le lien sécurisé</button>
              </form>
              {invitationUrl && <div style={{ marginTop: 18, padding: 14, background: "#090909", borderRadius: 12, overflowWrap: "anywhere" }}><small style={{ color: "#aaa" }}>Lien valable 72 heures · à transmettre manuellement</small><p style={{ fontSize: 12 }}>{invitationUrl}</p><button onClick={() => navigator.clipboard.writeText(invitationUrl)} className="overview-submit" style={{padding:"10px 13px"}}><Copy size={15}/> Copier le lien</button></div>}
            </div>
            <div className="overview-panel">
              <h2 style={{ marginTop: 0, display:"flex", alignItems:"center", gap:10 }}><Users size={19}/> Équipe administrative</h2>
              <div style={{ display: "grid", gap: 12 }}>{admins.map(item => <div key={item.id} style={{ padding: 13, borderBottom: "1px solid #292929", display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}><div><strong style={{ display: "block", overflowWrap: "anywhere" }}>{item.email}</strong><small style={{ color: "#999" }}>{item.role === "super_admin" ? "Super Admin protégé" : item.status === "invited" ? "Invitation en attente" : item.status === "disabled" ? "Désactivé" : "Administrateur actif"}</small></div>{item.role !== "super_admin" && item.status !== "invited" && admin.role === "super_admin" && <button onClick={async () => { const next = item.status === "disabled" ? "active" : "disabled"; const response = await fetch("/api/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, status: next }) }); const data = await response.json(); setMessage(response.ok ? "Compte mis à jour." : data.error); await refresh(); }} style={{ background: "#292929", color: "#eee", border: "1px solid #444", borderRadius: 20, padding: "7px 10px", cursor: "pointer" }}>{item.status === "disabled" ? "Réactiver" : "Désactiver"}</button>}</div>)}</div>
            </div>
          </section>}
          {message && <p role="status" style={{ color: "#d7b98b", marginTop: 22 }}>{message}</p>}
          <div style={{display:"flex",alignItems:"center",gap:10,marginTop:36,marginBottom:14}}><span style={{color:"var(--shell-muted)",fontSize:10,letterSpacing:2}}>ACCÈS RAPIDES</span><span style={{height:1,flex:1,background:"var(--shell-line)"}}/></div><div style={{display:"flex",flexWrap:"wrap",gap:10}}><Link href="/admin/catalog" className="overview-action overview-primary"><ShoppingBag size={16}/> Produits & collections <ArrowUpRight size={14}/></Link><Link href="/admin/outfits" className="overview-action"><Shirt size={16}/> Composer les looks <ArrowUpRight size={14}/></Link><Link href="/admin/media" className="overview-action"><Images size={16}/> Bibliothèque média <ArrowUpRight size={14}/></Link><Link href="/admin/audit" className="overview-action"><ClipboardList size={16}/> Journal des actions <ArrowUpRight size={14}/></Link><Link href="/admin/team" className="overview-action"><Users size={16}/> Permissions <ArrowUpRight size={14}/></Link><Link href="/admin/studio" className="overview-action"><Settings2 size={16}/> Studio visuel <ArrowUpRight size={14}/></Link></div><p style={{color:"var(--shell-muted)",fontSize:11,marginTop:18}}>Les médias du site sont centralisés dans la bibliothèque. Le stockage distant doit être configuré pour activer les téléversements.</p>
        </div>
        </AdminShell>
      )}
    </main>
  );
}
