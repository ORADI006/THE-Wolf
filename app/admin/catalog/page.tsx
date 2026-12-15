"use client";

import { useEffect, useState } from "react";
import AdminShell from "../../../components/admin-shell";
import Link from "next/link";

type Product = { id:string; name:string; slug:string; description:string; price:string|number; currency:string; stock_quantity:number; status:string; collection_id:string|null };
type Collection = { id:string; name:string; slug:string; description:string; status:string; product_count:number; cover_media_id:string|null };
type MediaPick = { id:string; title:string; blob_url:string; media_type:string; status:string };
const input: React.CSSProperties = { width:"100%", padding:13, borderRadius:10, border:"1px solid #333", background:"#101010", color:"#fff" };
const btn: React.CSSProperties = { padding:"11px 16px", borderRadius:30, border:0, background:"#eee9df", color:"#111", fontWeight:700, cursor:"pointer" };

export default function CatalogPage() {
  const [tab,setTab] = useState<"products"|"collections">("products");
  const [products,setProducts] = useState<Product[]>([]);
  const [collections,setCollections] = useState<Collection[]>([]);
  const [media,setMedia] = useState<MediaPick[]>([]);
  const [name,setName] = useState("");
  const [slug,setSlug] = useState("");
  const [description,setDescription] = useState("");
  const [price,setPrice] = useState("");
  const [currency,setCurrency] = useState("USD");
  const [stock,setStock] = useState("0");
  const [status,setStatus] = useState("draft");
  const [collectionId,setCollectionId] = useState("");
  const [mediaId,setMediaId] = useState("");
  const [coverMediaId,setCoverMediaId] = useState("");
  const [editingId,setEditingId] = useState("");
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);

  async function load() {
    const [p,c,m] = await Promise.all([fetch("/api/admin/products",{cache:"no-store"}),fetch("/api/admin/collections",{cache:"no-store"}),fetch("/api/admin/media",{cache:"no-store"})]);
    if(p.ok) setProducts((await p.json()).products || []);
    if(c.ok) setCollections((await c.json()).collections || []);
    if(m.ok) setMedia((await m.json()).media || []);
    if(p.status===401||c.status===401) window.location.href="/admin";
  }
  useEffect(()=>{load().catch(()=>setMessage("Impossible de charger le catalogue."));},[]);

  function reset() { setName("");setSlug("");setDescription("");setPrice("");setCurrency("USD");setStock("0");setStatus("draft");setCollectionId("");setMediaId("");setCoverMediaId("");setEditingId(""); }
  function editProduct(p:Product) { setTab("products");setEditingId(p.id);setName(p.name);setSlug(p.slug);setDescription(p.description);setPrice(String(p.price));setCurrency(p.currency);setStock(String(p.stock_quantity));setStatus(p.status);setCollectionId(p.collection_id||"");setMediaId((p as any).primary_media_id||""); }
  function editCollection(c:Collection) { setTab("collections");setEditingId(c.id);setName(c.name);setSlug(c.slug);setDescription(c.description);setStatus(c.status);setCoverMediaId(c.cover_media_id||""); }

  async function save(event:React.FormEvent) {
    event.preventDefault();setBusy(true);setMessage("");
    try {
      const body = tab==="products" ? {id:editingId||undefined,name,slug,description,price:Number(price),currency,stock_quantity:Number(stock),status,collection_id:collectionId||null,media_id:mediaId||null} : {id:editingId||undefined,name,slug,description,status,cover_media_id:coverMediaId||null};
      const response=await fetch(tab==="products"?"/api/admin/products":"/api/admin/collections",{method:editingId?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Enregistrement impossible.");
      setMessage(editingId?"Modification enregistrée.":"Élément créé.");reset();await load();
    } catch(e){setMessage(e instanceof Error?e.message:"Erreur.");} finally{setBusy(false);}
  }
  async function remove(id:string) {
    if(!window.confirm("Confirmer la suppression ?"))return;
    const response=await fetch(tab==="products"?"/api/admin/products":"/api/admin/collections",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({id})});
    const data=await response.json();setMessage(response.ok?"Suppression effectuée.":data.error||"Suppression impossible.");if(response.ok){reset();await load();}
  }

  return <AdminShell active="catalog" title="Produits & collections"><main style={{minHeight:"100vh",background:"#090909",color:"#f4f1eb",padding:"26px clamp(18px,5vw,72px)",fontFamily:"Arial,sans-serif"}}>
    <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"1px solid #292929",paddingBottom:20}}><Link href="/admin" style={{color:"inherit",textDecoration:"none"}}>← CONTROL ROOM</Link><Link href="/" style={{color:"#aaa",textDecoration:"none"}}>Voir le site ↗</Link></header>
    <section style={{maxWidth:1150,margin:"45px auto"}}>
      <p style={{color:"#c5a879",letterSpacing:3,fontSize:11}}>CATALOG MANAGEMENT</p><h1 style={{fontSize:46,margin:"8px 0 28px"}}>Produits & <i>collections.</i></h1>
      <div style={{display:"flex",gap:10,marginBottom:24}}><button onClick={()=>{setTab("products");reset();}} style={{...btn,background:tab==="products"?"#eee9df":"#222",color:tab==="products"?"#111":"#eee"}}>Produits ({products.length})</button><button onClick={()=>{setTab("collections");reset();}} style={{...btn,background:tab==="collections"?"#eee9df":"#222",color:tab==="collections"?"#111":"#eee"}}>Collections ({collections.length})</button></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:24,alignItems:"start"}}>
        <form onSubmit={save} style={{padding:22,background:"#141414",border:"1px solid #292929",borderRadius:18,display:"grid",gap:12}}>
          <h2 style={{margin:"0 0 5px"}}>{editingId?"Modifier":"Ajouter"} {tab==="products"?"un produit":"une collection"}</h2>
          <input required placeholder="Nom" value={name} onChange={e=>setName(e.target.value)} style={input}/>
          <input placeholder="Slug (URL)" value={slug} onChange={e=>setSlug(e.target.value)} style={input}/>
          <textarea placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} rows={3} style={input}/>
          {tab==="products"&&<><input required type="number" min="0" step="0.01" placeholder="Prix" value={price} onChange={e=>setPrice(e.target.value)} style={input}/><div style={{display:"flex",gap:8}}><select value={currency} onChange={e=>setCurrency(e.target.value)} style={input}><option>USD</option><option>EUR</option><option>CDF</option></select><input type="number" min="0" placeholder="Stock" value={stock} onChange={e=>setStock(e.target.value)} style={input}/></div><select value={collectionId} onChange={e=>setCollectionId(e.target.value)} style={input}><option value="">Sans collection</option>{collections.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><select value={mediaId} onChange={e=>setMediaId(e.target.value)} style={input}><option value="">Aucune image principale</option>{media.filter(m=>m.media_type==="image").map(m=><option key={m.id} value={m.id}>{m.title} · {m.status}</option>)}</select></>}{tab==="collections"&&<select value={coverMediaId} onChange={e=>setCoverMediaId(e.target.value)} style={input}><option value="">Aucune image de couverture</option>{media.filter(m=>m.media_type==="image").map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select>}
          <select value={status} onChange={e=>setStatus(e.target.value)} style={input}><option value="draft">Brouillon</option><option value="published">Publié</option><option value="archived">Archivé</option></select>
          <div style={{display:"flex",gap:9}}><button disabled={busy} style={btn}>{busy?"Enregistrement…":editingId?"Enregistrer les modifications":"Créer"}</button>{editingId&&<button type="button" onClick={reset} style={{...btn,background:"#333",color:"#fff"}}>Annuler</button>}</div>
          {message&&<p role="status" style={{color:"#d7b98b",fontSize:13}}>{message}</p>}
        </form>
        <section style={{display:"grid",gap:10}}>
          {(tab==="products"?products:collections).map((item:any)=><article key={item.id} style={{padding:17,background:"#141414",border:"1px solid #292929",borderRadius:14,display:"flex",justifyContent:"space-between",gap:12,alignItems:"center"}}>
            <div style={{minWidth:0}}><strong style={{display:"block",overflowWrap:"anywhere"}}>{item.name}</strong><small style={{color:"#999"}}>{tab==="products"?Number(item.price).toFixed(2)+" "+item.currency+" · stock "+item.stock_quantity:item.product_count+" produit(s)"} · {item.status}</small></div>
            <div style={{display:"flex",gap:7,flexShrink:0}}><button onClick={()=>tab==="products"?editProduct(item):editCollection(item)} style={{...btn,padding:"8px 11px"}}>Modifier</button><button onClick={()=>remove(item.id)} style={{...btn,padding:"8px 11px",background:"#3a2020",color:"#f4dede"}}>Supprimer</button></div>
          </article>)}
          {(tab==="products"?products:collections).length===0&&<p style={{color:"#888"}}>Aucun élément pour le moment.</p>}
        </section>
      </div>
    </section>
  </main></AdminShell>;
}
