"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

const nav = [
  { id: "overview", label: "Vue d’ensemble", href: "/admin", icon: "⌂" },
  { id: "media", label: "Bibliothèque média", href: "/admin/media", icon: "▧" },
  { id: "catalog", label: "Produits & collections", href: "/admin/catalog", icon: "◇" },
  { id: "outfits", label: "Looks & tenues", href: "/admin/outfits", icon: "◈" },
  { id: "team", label: "Administrateurs", href: "/admin/team", icon: "♙" },
  { id: "audit", label: "Journal des actions", href: "/admin/audit", icon: "◷" },
  { id: "studio", label: "Studio visuel", href: "/admin/studio", icon: "✧" },
];

export default function AdminShell({ children, active, title, email, role }: {
  children: ReactNode; active: string; title: string; email?: string; role?: string;
}) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [authState, setAuthState] = useState<"checking" | "ready" | "error">("checking");
  const [account, setAccount] = useState<{ email: string; role: string } | null>(null);
  useEffect(() => {
    let active = true;
    fetch("/api/admin/me", { cache: "no-store" }).then(async response => {
      if (!response.ok) throw new Error("Session indisponible.");
      const data = await response.json();
      if (!data.admin) { window.location.replace("/admin"); return; }
      if (active) {
        setAccount({ email: data.admin.email, role: data.admin.role === "super_admin" ? "SUPER ADMINISTRATEUR" : "ADMINISTRATEUR" });
        setAuthState("ready");
      }
    }).catch(() => { if (active) setAuthState("error"); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const saved = window.localStorage.getItem("the-wolf-admin-theme");
    if (saved === "light" || saved === "dark") setTheme(saved);
  }, []);
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    window.localStorage.setItem("the-wolf-admin-theme", next);
  }
  const light = theme === "light";
  if (authState !== "ready") return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#090909", color: "#f4f1eb", fontFamily: "Arial,sans-serif", padding: 24 }}><section style={{ maxWidth: 420, textAlign: "center", border: "1px solid #ffffff22", borderRadius: 20, padding: 28, background: "#141414" }}><strong>{authState === "checking" ? "Vérification de la session…" : "Session non vérifiable"}</strong><p style={{ color: "#999", lineHeight: 1.6 }}>{authState === "error" ? "Recharge la page ou reconnecte-toi à ton compte administrateur." : "Accès sécurisé au panneau THE WOLF."}</p>{authState === "error" && <a href="/admin" style={{ color: "#e7d2ad" }}>Retour à la connexion</a>}</section></main>;
  return (
    <div data-wolf-admin-theme={theme} className="wolf-control-shell" style={{
      minHeight: "100vh", display: "grid", gridTemplateColumns: "250px minmax(0,1fr)",
      gap: 22, padding: 22, background: light ? "#eeedf0" : "#090909",
      color: light ? "#17171b" : "#f4f1eb", transition: "background .25s,color .25s",
      fontFamily: "Arial,sans-serif"
    }}>
      <style>{`
        .wolf-control-shell *{box-sizing:border-box}
        .wolf-control-sidebar{position:sticky;top:22px;height:calc(100vh - 44px);min-height:620px;border:1px solid var(--shell-line);border-radius:24px;padding:22px 16px;display:flex;flex-direction:column;background:var(--shell-panel);backdrop-filter:blur(22px);box-shadow:0 20px 70px #0002}
        .wolf-control-shell[data-wolf-admin-theme="dark"]{--shell-line:#ffffff20;--shell-panel:linear-gradient(155deg,#1c1b1d,#101012 75%);--shell-muted:#929096;--shell-hover:#ffffff0c;--shell-active:#ffffff17}
        .wolf-control-shell[data-wolf-admin-theme="light"]{--shell-line:#17171b1c;--shell-panel:linear-gradient(155deg,#fff,#e5e4e9 85%);--shell-muted:#73717a;--shell-hover:#17171b08;--shell-active:#17171b10}
        .wolf-shell-brand{display:flex;align-items:center;gap:11px;padding:5px 8px 25px;border-bottom:1px solid var(--shell-line);color:inherit;text-decoration:none;font-weight:800;letter-spacing:2px;font-size:14px}
        .wolf-shell-mark{width:38px;height:38px;border:1px solid var(--shell-line);border-radius:13px;display:grid;place-items:center;font-size:18px;background:var(--shell-hover)}
        .wolf-shell-brand small{display:block;color:var(--shell-muted);font-size:8px;letter-spacing:2px;margin-top:5px;font-weight:500}
        .wolf-shell-caption{font-size:9px;letter-spacing:2px;color:var(--shell-muted);padding:25px 10px 11px}
        .wolf-shell-nav{display:grid;gap:6px}
        .wolf-shell-nav a{display:flex;align-items:center;gap:12px;padding:12px 11px;border:1px solid transparent;border-radius:12px;text-decoration:none;color:var(--shell-muted);font-size:12px;transition:.2s}
        .wolf-shell-nav a:hover{background:var(--shell-hover);color:inherit}
        .wolf-shell-nav a[aria-current="page"]{background:var(--shell-active);border-color:var(--shell-line);color:inherit}
        .wolf-shell-nav span{width:22px;text-align:center;font-size:16px}
        .wolf-shell-account{margin-top:auto;padding:15px 10px 10px;border-top:1px solid var(--shell-line);font-size:11px;overflow-wrap:anywhere}
        .wolf-shell-account small{display:block;color:var(--shell-muted);font-size:9px;letter-spacing:1px;margin-top:5px}
        .wolf-shell-main{min-width:0;padding:5px 12px 28px}
        .wolf-shell-top{min-height:76px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--shell-line);margin-bottom:28px}
        .wolf-shell-top small{display:block;color:var(--shell-muted);font-size:9px;letter-spacing:2px;margin-bottom:7px}
        .wolf-shell-top h1{font-size:clamp(22px,3vw,30px);margin:0;font-weight:650}
        .wolf-shell-actions{display:flex;align-items:center;gap:10px}
        .wolf-shell-actions a,.wolf-shell-actions button{border:1px solid var(--shell-line);border-radius:30px;padding:10px 13px;color:inherit;text-decoration:none;background:var(--shell-hover);font-size:11px;cursor:pointer}
        .wolf-shell-main>main{padding:0!important;background:transparent!important;color:inherit!important}
        .wolf-shell-main>main>header{display:none!important}
        .wolf-shell-main>main>section{margin-top:24px!important}
        .wolf-shell-main article,.wolf-shell-main form{transition:background .2s,border-color .2s}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main article,
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main form{background:#ffffffb8!important;border-color:#17171b18!important;color:#17171b!important;box-shadow:0 12px 35px #17171b08}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main p,
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main small,
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main label{color:#66636d}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main input,
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main textarea,
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main select{background:#f7f6f8!important;color:#17171b!important;border-color:#17171b24!important}
        @media(max-width:900px){.wolf-control-shell{grid-template-columns:1fr!important;padding:12px!important;gap:12px!important}.wolf-control-sidebar{position:relative;top:auto;height:auto;min-height:0;padding:14px}.wolf-shell-brand{padding-bottom:12px}.wolf-shell-caption{padding:14px 8px 8px}.wolf-shell-nav{display:flex;overflow-x:auto;padding-bottom:4px}.wolf-shell-nav a{white-space:nowrap;flex:0 0 auto}.wolf-shell-account{display:none}.wolf-shell-main{padding:0 4px 20px}.wolf-shell-top{min-height:65px}}
      `}</style>
      <aside className="wolf-control-sidebar">
        <Link href="/" className="wolf-shell-brand"><span className="wolf-shell-mark">◈</span><span>THE WOLF<small>CONTROL CENTER</small></span></Link>
        <div className="wolf-shell-caption">ESPACE DE GESTION</div>
        <nav className="wolf-shell-nav" aria-label="Navigation administration">
          {nav.map(item => <Link key={item.id} href={item.href} aria-current={active === item.id ? "page" : undefined}><span>{item.icon}</span>{item.label}</Link>)}
        </nav>
        <div className="wolf-shell-account">{email || account?.email || "Administrateur"}<small>{role || account?.role || "ESPACE SÉCURISÉ"}</small></div>
      </aside>
      <div className="wolf-shell-main">
        <header className="wolf-shell-top">
          <div><small>THE WOLF / ADMINISTRATION</small><h1>{title}</h1></div>
          <div className="wolf-shell-actions"><a href="/">Voir le site ↗</a><button type="button" onClick={toggleTheme}>{light ? "☾ Mode sombre" : "☀ Mode clair"}</button><button type="button" onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); window.location.href = "/admin"; }}>Déconnexion</button></div>
        </header>
        {children}
      </div>
    </div>
  );
}
