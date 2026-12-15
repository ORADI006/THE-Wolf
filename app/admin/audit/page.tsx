"use client";
import { useEffect,useState } from "react";
import AdminShell from "../../../components/admin-shell";
import Link from "next/link";
type Log={id:number;action:string;resource_type:string;resource_id:string|null;details:Record<string,unknown>;created_at:string;actor_email:string|null};
export default function AuditPage(){
 const [logs,setLogs]=useState<Log[]>([]);const [error,setError]=useState("");
 useEffect(()=>{fetch("/api/admin/audit",{cache:"no-store"}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Accès refusé.");setLogs(d.logs||[])}).catch(e=>setError(e.message));},[]);
 return <AdminShell active="audit" title="Journal des actions"><main style={{minHeight:"100vh",background:"#090909",color:"#f4f1eb",padding:"28px clamp(18px,5vw,72px)",fontFamily:"Arial,sans-serif"}}><Link href="/admin" style={{color:"#aaa"}}>← CONTROL ROOM</Link><h1 style={{fontSize:44,marginTop:45}}>Journal des <i>actions.</i></h1>{error&&<p style={{color:"#e2b68d"}}>{error}</p>}<section style={{maxWidth:1100,display:"grid",gap:10}}>{logs.map(log=><article key={log.id} style={{padding:16,background:"#141414",border:"1px solid #292929",borderRadius:12}}><div style={{display:"flex",justifyContent:"space-between",gap:14,flexWrap:"wrap"}}><strong>{log.action}</strong><small style={{color:"#888"}}>{new Date(log.created_at).toLocaleString("fr-FR")}</small></div><p style={{color:"#aaa",fontSize:13,marginBottom:0}}>{log.actor_email||"Compte supprimé"} · {log.resource_type} · {log.resource_id||"—"}</p></article>)}{!error&&!logs.length&&<p style={{color:"#888"}}>Aucune action enregistrée.</p>}</section></main></AdminShell>
}
