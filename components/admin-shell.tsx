"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Home, Images, ShoppingBag, Shirt, Users, ClipboardList, Palette, Sun, Moon, ExternalLink, LogOut } from "lucide-react";

const nav = [
  { id: "overview", label: "Vue d’ensemble", href: "/admin", icon: Home },
  { id: "media", label: "Bibliothèque média", href: "/admin/media", icon: Images },
  { id: "catalog", label: "Produits & collections", href: "/admin/catalog", icon: ShoppingBag },
  { id: "outfits", label: "Looks & tenues", href: "/admin/outfits", icon: Shirt },
  { id: "team", label: "Administrateurs", href: "/admin/team", icon: Users },
  { id: "audit", label: "Journal des actions", href: "/admin/audit", icon: ClipboardList },
  { id: "studio", label: "Studio visuel", href: "/admin/studio", icon: Palette },
];

export default function AdminShell({ children, active, title, email, role }: {
  children: ReactNode; active: string; title: string; email?: string; role?: string;
}) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [account, setAccount] = useState<{ email: string; role: string } | null>(null);
  // Vérification silencieuse : ne bloque jamais le rendu ni la navigation.
  useEffect(() => {
    let active = true;
    fetch("/api/admin/me", { cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (active && data?.admin) {
          setAccount({
            email: data.admin.email,
            role: data.admin.role === "super_admin" ? "SUPER ADMINISTRATEUR" : "ADMINISTRATEUR"
          });
        }
      })
      .catch(() => {
        // Les pages et les API gèrent leurs propres erreurs d'accès.
        // Une vérification de session en arrière-plan ne doit afficher aucune alerte.
      });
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
  return (
    <div data-wolf-admin-theme={theme} className="wolf-control-shell" style={{
      minHeight: "100vh", display: "grid", gridTemplateColumns: "250px minmax(0,1fr)", alignItems: "start",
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
        .wolf-shell-mark{width:42px;height:42px;border:1px solid var(--shell-line);border-radius:14px;display:grid;place-items:center;background:var(--shell-hover);color:var(--shell-fg)}.wolf-shell-mark svg{width:27px;height:27px;stroke-width:1.65}
        .wolf-shell-brand small{display:block;color:var(--shell-muted);font-size:8px;letter-spacing:2px;margin-top:5px;font-weight:500}
        .wolf-shell-caption{font-size:9px;letter-spacing:2px;color:var(--shell-muted);padding:25px 10px 11px}
        .wolf-shell-nav{display:grid;gap:6px}
        .wolf-shell-nav a{display:flex;align-items:center;gap:12px;padding:12px 11px;border:1px solid transparent;border-radius:12px;text-decoration:none;color:var(--shell-muted);font-size:12px;transition:.2s}
        .wolf-shell-nav a:hover{background:var(--shell-hover);color:inherit}
        .wolf-shell-nav a[aria-current="page"]{background:var(--shell-active);border-color:var(--shell-line);color:inherit}
        .wolf-shell-nav svg{width:17px;height:17px;flex:0 0 17px;stroke-width:1.8}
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
        /* Unified light/dark tokens for every admin screen, including legacy inline styles. */
        .wolf-control-shell[data-wolf-admin-theme="dark"]{--shell-bg:#09090b;--shell-fg:#f4f2ed;--shell-muted:#a5a2aa;--shell-card:#151519;--shell-card-soft:#1d1d22;--shell-input:#101014;--shell-line:#ffffff20;--shell-accent:#c5a879;--shell-shadow:0 16px 45px #0003}
        .wolf-control-shell[data-wolf-admin-theme="light"]{--shell-bg:#f2f1f4;--shell-fg:#19191e;--shell-muted:#686772;--shell-card:#ffffff;--shell-card-soft:#f8f7fa;--shell-input:#fff;--shell-line:#19191e20;--shell-accent:#8b642e;--shell-shadow:0 14px 38px #19191e0d}
        .wolf-control-shell{background:var(--shell-bg)!important;color:var(--shell-fg)!important;min-height:100vh}
        .wolf-shell-main,.wolf-shell-main>main{color:var(--shell-fg)!important}
        .wolf-shell-main>main{background:transparent!important;min-height:0!important}
        .wolf-shell-main>main *{transition-property:background-color,border-color,color,box-shadow}
        .wolf-shell-main>main h1,.wolf-shell-main>main h2,.wolf-shell-main>main h3,.wolf-shell-main>main strong{color:var(--shell-fg)}
        .wolf-shell-main>main p,.wolf-shell-main>main small,.wolf-shell-main>main label,.wolf-shell-main>main .adminFilename{color:var(--shell-muted)}
        .wolf-shell-main>main a{color:var(--shell-accent)}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main [style*="background:#14"],
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main [style*="background: #14"],
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main [style*="background:#11"],
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main [style*="background: #11"],
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main [style*="background:#09"],
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main [style*="background: #09"]{background:var(--shell-card)!important;color:var(--shell-fg)!important;border-color:var(--shell-line)!important;box-shadow:var(--shell-shadow)}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main [style*="border:1px solid #29"],
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main [style*="border: 1px solid #29"],
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main [style*="borderBottom: 1px solid #29"]{border-color:var(--shell-line)!important}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main input:not([type="checkbox"]):not([type="radio"]),
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main textarea,
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main select{background:var(--shell-input)!important;color:var(--shell-fg)!important;border-color:var(--shell-line)!important;color-scheme:light}
        .wolf-control-shell[data-wolf-admin-theme="dark"] .wolf-shell-main>main input:not([type="checkbox"]):not([type="radio"]),
        .wolf-control-shell[data-wolf-admin-theme="dark"] .wolf-shell-main>main textarea,
        .wolf-control-shell[data-wolf-admin-theme="dark"] .wolf-shell-main>main select{color-scheme:dark}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main button:not(.adminPublish){color:var(--shell-fg)}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main article,
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main form{background-color:var(--shell-card)!important;border-color:var(--shell-line)!important;color:var(--shell-fg)!important;box-shadow:var(--shell-shadow)}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main .adminDrop,
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main .adminEmpty{background:var(--shell-card-soft)!important;border-color:var(--shell-line)!important;color:var(--shell-muted)!important}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main .adminDrop strong,
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main .adminPreview h2{color:#fff!important}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main .adminSwatches>div{color:#fff!important}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main .adminFoot{border-color:var(--shell-line)!important;color:var(--shell-muted)!important}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-top{border-color:var(--shell-line)}
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-actions a,
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-actions button{background:#ffffffb8;border-color:var(--shell-line);color:var(--shell-fg)}

        /* Theme contract: all admin pages inherit the same palette. */
        .wolf-control-shell[data-wolf-admin-theme="dark"]{
          color-scheme:dark;
          --shell-page:#09090b;--shell-surface:#151519;--shell-surface-raised:#1d1d22;
          --shell-text:#f4f2ed;--shell-subtle:#a5a2aa;--shell-border:#ffffff20;
          --shell-field:#101014;--shell-primary:#c5a879;--shell-primary-contrast:#111;
          --shell-danger:#e5a0a0;--shell-success:#9bc7a8;
        }
        .wolf-control-shell[data-wolf-admin-theme="light"]{
          color-scheme:light;
          --shell-page:#f2f1f4;--shell-surface:#fff;--shell-surface-raised:#f8f7fa;
          --shell-text:#19191e;--shell-subtle:#686772;--shell-border:#19191e20;
          --shell-field:#fff;--shell-primary:#8b642e;--shell-primary-contrast:#fff;
          --shell-danger:#a43d45;--shell-success:#287447;
        }
        .wolf-control-shell .wolf-shell-main{background:transparent!important;color:var(--shell-text)!important}
        .wolf-control-shell .wolf-shell-main>main{background:transparent!important;color:var(--shell-text)!important}
        .wolf-control-shell .wolf-shell-main>main h1,
        .wolf-control-shell .wolf-shell-main>main h2,
        .wolf-control-shell .wolf-shell-main>main h3,
        .wolf-control-shell .wolf-shell-main>main h4,
        .wolf-control-shell .wolf-shell-main>main strong{color:var(--shell-text)}
        .wolf-control-shell .wolf-shell-main>main p,
        .wolf-control-shell .wolf-shell-main>main small,
        .wolf-control-shell .wolf-shell-main>main label{color:var(--shell-subtle)}
        .wolf-control-shell .wolf-shell-main>main [style*="background:"]:not(.adminPreview):not(.adminSoft):not(.adminDrop):not(.adminPublish):not(.adminSwatches)>*{
          border-color:var(--shell-border);
        }
        .wolf-control-shell .wolf-shell-main>main [style*="background:"]:not(.adminPreview):not(.adminSoft):not(.adminDrop):not(.adminPublish):not(.adminSwatches){
          background-color:var(--shell-surface)!important;
          border-color:var(--shell-border)!important;
          color:var(--shell-text)!important;
        }
        .wolf-control-shell .wolf-shell-main>main article,
        .wolf-control-shell .wolf-shell-main>main form,
        .wolf-control-shell .wolf-shell-main>main [style*="background:#14"],
        .wolf-control-shell .wolf-shell-main>main [style*="background: #14"],
        .wolf-control-shell .wolf-shell-main>main [style*="background:#11"],
        .wolf-control-shell .wolf-shell-main>main [style*="background: #11"],
        .wolf-control-shell .wolf-shell-main>main [style*="background:#09"],
        .wolf-control-shell .wolf-shell-main>main [style*="background: #09"],
        .wolf-control-shell .wolf-shell-main>main [style*="background:#1"],
        .wolf-control-shell .wolf-shell-main>main [style*="background: #1"]{
          background-color:var(--shell-surface)!important;
          border-color:var(--shell-border)!important;
          color:var(--shell-text)!important;
          box-shadow:var(--shell-shadow);
        }
        .wolf-control-shell .wolf-shell-main>main input:not([type="checkbox"]):not([type="radio"]),
        .wolf-control-shell .wolf-shell-main>main textarea,
        .wolf-control-shell .wolf-shell-main>main select{
          background:var(--shell-field)!important;color:var(--shell-text)!important;
          border-color:var(--shell-border)!important;
        }
        .wolf-control-shell .wolf-shell-main>main input::placeholder,
        .wolf-control-shell .wolf-shell-main>main textarea::placeholder{color:var(--shell-subtle)!important;opacity:.8}
        .wolf-control-shell .wolf-shell-main>main button:not(.adminPublish){
          background-color:var(--shell-surface-raised);border-color:var(--shell-border);
          color:var(--shell-text);
        }
        .wolf-control-shell .wolf-shell-main>main a{color:var(--shell-primary)}
        .wolf-control-shell .wolf-shell-main>main [style*="border:1px solid #"],
        .wolf-control-shell .wolf-shell-main>main [style*="border: 1px solid #"],
        .wolf-control-shell .wolf-shell-main>main [style*="borderBottom: 1px solid #"]{border-color:var(--shell-border)!important}
        .wolf-control-shell .wolf-shell-main>main table,
        .wolf-control-shell .wolf-shell-main>main th,
        .wolf-control-shell .wolf-shell-main>main td{border-color:var(--shell-border)}
        .wolf-control-shell .wolf-shell-main>main .adminDrop,
        .wolf-control-shell .wolf-shell-main>main .adminEmpty{background:var(--shell-surface-raised)!important;color:var(--shell-subtle)!important}
        .wolf-control-shell .wolf-shell-main>main .adminPreview,
        .wolf-control-shell .wolf-shell-main>main .adminSwatches>div{color:#fff!important}
        .wolf-control-shell .wolf-shell-main>main .adminPreview h2,
        .wolf-control-shell .wolf-shell-main>main .adminSwatches b,
        .wolf-control-shell .wolf-shell-main>main .adminSwatches span{color:#fff!important}
        .wolf-control-shell .wolf-shell-main>main .adminFoot{border-color:var(--shell-border)!important;color:var(--shell-subtle)!important}
        .wolf-control-shell .wolf-shell-main>main [style*="color:"]{color:var(--shell-text)!important}
        .wolf-control-shell .wolf-shell-main>main p[style*="color:"],
        .wolf-control-shell .wolf-shell-main>main small[style*="color:"],
        .wolf-control-shell .wolf-shell-main>main label[style*="color:"]{color:var(--shell-subtle)!important}
        .wolf-control-shell .wolf-shell-main>main .adminPreview,
        .wolf-control-shell .wolf-shell-main>main .adminDrop,
        .wolf-control-shell .wolf-shell-main>main .adminSwatches>div,
        .wolf-control-shell .wolf-shell-main>main .adminPreview [style*="color:"],
        .wolf-control-shell .wolf-shell-main>main .adminSwatches [style*="color:"]{color:#fff!important}
        .wolf-control-shell .wolf-shell-main>main :focus-visible{outline:2px solid var(--shell-primary);outline-offset:3px}

        @media(prefers-reduced-motion:reduce){.wolf-control-shell *{transition:none!important;animation:none!important}}

        /* Stable admin frame: the sidebar stays anchored while the content scrolls. */
        .wolf-control-shell{align-items:start!important;min-height:100dvh!important}
        .wolf-control-sidebar{position:sticky!important;top:22px!important;align-self:start!important;height:calc(100dvh - 44px)!important;min-height:0!important;max-height:calc(100dvh - 44px)!important;overflow-y:auto!important;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--shell-muted) transparent}
        .wolf-shell-main{min-width:0!important;align-self:start!important}
        .wolf-shell-top{position:relative;z-index:2}
        @media(max-width:900px){
          .wolf-control-shell{align-items:stretch!important}
          .wolf-control-sidebar{position:relative!important;top:auto!important;align-self:stretch!important;height:auto!important;max-height:none!important;min-height:0!important;overflow:visible!important}
        }
        /* Final theme tokens are applied to all admin sections, cards and controls. */
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main article,
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main form,
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main section>div[style],
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main [class*="Card"],
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main [class*="card"]{
          background-color:var(--shell-surface)!important;border-color:var(--shell-border)!important;color:var(--shell-text)!important;
        }
        .wolf-control-shell[data-wolf-admin-theme="light"] .wolf-shell-main>main :is(input,textarea,select){
          color-scheme:light!important;background-color:var(--shell-field)!important;color:var(--shell-text)!important;border-color:var(--shell-border)!important;
        }
        .wolf-control-shell[data-wolf-admin-theme="dark"] .wolf-shell-main>main :is(input,textarea,select){
          color-scheme:dark!important;background-color:var(--shell-field)!important;color:var(--shell-text)!important;border-color:var(--shell-border)!important;
        }
        .wolf-control-shell .wolf-shell-main>main :is(table,th,td){border-color:var(--shell-border)!important}
        .wolf-control-shell .wolf-shell-main>main :is(button,a,[role="button"]){transition:background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease}
        .wolf-control-shell .wolf-shell-actions button:hover{border-color:var(--shell-primary)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--shell-primary) 16%,transparent)}
        .wolf-control-shell .wolf-shell-nav a:focus-visible,.wolf-control-shell button:focus-visible{outline:2px solid var(--shell-primary);outline-offset:3px}

        @media(max-width:900px){
          .wolf-control-shell{display:flex!important;flex-direction:column!important;align-items:stretch!important;padding:10px!important;gap:10px!important}
          .wolf-control-sidebar{width:100%;position:relative;top:auto;height:auto;min-height:0;padding:12px;border-radius:18px}
          .wolf-shell-brand{padding:3px 6px 10px;font-size:13px}
          .wolf-shell-caption{padding:12px 7px 7px}
          .wolf-shell-nav{display:flex;gap:6px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;padding:0 0 5px}
          .wolf-shell-nav a{flex:0 0 auto;white-space:nowrap;padding:10px 11px;font-size:11px}
          .wolf-shell-main{width:100%;padding:0 3px 18px}
          .wolf-shell-top{min-height:58px;margin-bottom:18px;gap:8px}
          .wolf-shell-actions{flex-wrap:wrap;justify-content:flex-end}
          .wolf-shell-actions a,.wolf-shell-actions button{padding:8px 10px;font-size:10px}
          .wolf-shell-main>main>section{margin-top:18px!important}
          .wolf-shell-main>main h1{font-size:clamp(28px,6vw,42px)!important;line-height:1.08}
          .wolf-shell-main>main input,.wolf-shell-main>main select,.wolf-shell-main>main textarea{max-width:100%;min-width:0}
          .wolf-shell-main>main button{max-width:100%;white-space:normal}
          .wolf-shell-main>main table{display:block;max-width:100%;overflow-x:auto}
        }
        @media(max-width:600px){
          .wolf-control-shell{padding:7px!important}
          .wolf-control-sidebar{padding:10px;border-radius:15px}
          .wolf-shell-brand{gap:8px;padding-bottom:9px}
          .wolf-shell-mark{width:36px;height:36px;border-radius:11px}
          .wolf-shell-nav a{padding:9px 10px;font-size:10px}
          .wolf-shell-top{align-items:flex-start;flex-direction:column;justify-content:center;padding:10px 0;min-height:0}
          .wolf-shell-actions{width:100%;justify-content:flex-start}
          .wolf-shell-main{padding:0 2px 14px}
          .wolf-shell-main>main>section{margin-top:14px!important}
          .wolf-shell-main>main article{min-width:0}
          .wolf-shell-main>main form{min-width:0}
        }
        @media(max-width:380px){
          .wolf-shell-actions a,.wolf-shell-actions button{font-size:9px;padding:7px 8px}
          .wolf-shell-nav a{padding:8px;font-size:9px}
        }

      `}
</style>
      <aside className="wolf-control-sidebar">
        <Link href="/" className="wolf-shell-brand"><span className="wolf-shell-mark"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M7 7 15 12 20 9 25 12 33 7 30 21 26 30 20 35 14 30 10 21 7 7Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="m13 17 5 3-2 4m11-7-5 3 2 4M17 29l3-2 3 2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></span><span>THE WOLF<small>CONTROL CENTER</small></span></Link>
        <div className="wolf-shell-caption">ESPACE DE GESTION</div>
        <nav className="wolf-shell-nav" aria-label="Navigation administration">
          {nav.map(item => { const Icon = item.icon; return <Link key={item.id} href={item.href} aria-current={active === item.id ? "page" : undefined}><Icon aria-hidden="true" />{item.label}</Link>; })}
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
