"use client";
import { useState } from "react";
import { ArrowUpRight, Moon, Sun, ShoppingBag, Menu, Instagram } from "lucide-react";
const products = [
  { name:"Oversized Tee", type:"Essentials / 001", price:"$38", image:"photo-1521572163474-6864f9cf17ab" },
  { name:"Shadow Runner", type:"Footwear / 002", price:"$95", image:"photo-1542291026-7eec264c27ff" },
  { name:"Monochrome Layer", type:"Outerwear / 003", price:"$120", image:"photo-1591047139829-d91aecb6caea" },
  { name:"Urban Form", type:"Style / 004", price:"$72", image:"photo-1529139574466-a303027c1d8b" }
];
export default function Home(){
 const [light,setLight]=useState(false); const [bag,setBag]=useState(0); const [menu,setMenu]=useState(false);
 return <main className={light?"site light":"site"}>
  <header className="header"><a className="brand" href="#">◈ THE WOLF<span>WEAR YOUR INSTINCT</span></a>
   <button className="menu" onClick={()=>setMenu(!menu)} aria-label="Menu"><Menu size={20}/></button>
   <nav className={menu?"nav open":"nav"}><a href="#collection">COLLECTIONS</a><a href="#story">THE STORY</a><a href="#journal">STYLE JOURNAL</a><a href="#contact">CONTACT</a></nav>
   <div className="actions"><button onClick={()=>setLight(!light)} aria-label="Changer le thème">{light?<Moon/>:<Sun/>}</button><button onClick={()=>setBag(bag+1)} className="bag"><ShoppingBag size={17}/> BAG ({bag})</button></div>
  </header>
  <section className="hero">
   <div className="heroPortrait"><img src="/media/WhatsApp%20Image%202026-12-10%20at%2012.27.21.jpeg" alt="Portrait du mannequin THE WOLF"/></div>
   <div className="heroGradient"/>
   <div className="eyebrow">INDEPENDENT FASHION HOUSE · EST. 2026</div>
   <div className="heroText"><p>NOT MADE TO FOLLOW.</p><h1>OWN YOUR<br/><i>INSTINCT.</i></h1><p>Le style n'est pas seulement ce que tu portes.<br/>C'est l'énergie que tu apportes dans la pièce.</p><a className="pill" href="#collection">EXPLORER LA COLLECTION <ArrowUpRight size={17}/></a></div>
   <span className="vertical">BUILT FOR THE FEARLESS</span><div className="heroFoot">LUBUMBASHI · RDC <span>01 — 04</span></div>
  </section>
  <div className="ticker">WALK YOUR WAY ✳ DEFINE YOUR OWN ✳ NO RULES, JUST PRESENCE ✳</div>
  <section id="collection" className="section"><div className="sectionHead"><div><p className="eyebrow darkText">THE WOLF SELECTION</p><h2>THE NEW<br/><i>STANDARD.</i></h2></div><p>Des pièces fortes. Des lignes épurées.<br/>Une identité qui ne demande pas la permission.</p></div><div className="grid">{products.map((p,i)=><article className="product" key={p.name}><div className="productImage" style={{backgroundImage:`url(https://images.unsplash.com/${p.image}?auto=format&fit=crop&w=900&q=85)`}}><span>0{i+1}</span><button onClick={()=>setBag(bag+1)} aria-label="Ajouter au sac"><ShoppingBag size={18}/></button></div><div className="productInfo"><div><h3>{p.name}</h3><p>{p.type}</p></div><strong>{p.price}</strong></div></article>)}</div></section>
  <section id="story" className="story"><div className="storyImage"/><div className="storyCopy"><p className="eyebrow">MORE THAN CLOTHING</p><h2>FIND YOUR<br/><i>OWN PACK.</i></h2><p>THE WOLF est une expression de caractère. Une sélection mode pensée pour celles et ceux qui avancent avec confiance, liberté et intention.</p><a href="#contact" className="textLink">NOTRE UNIVERS <ArrowUpRight size={16}/></a></div></section>
  <section id="journal" className="journal"><p className="eyebrow darkText">THE STYLE JOURNAL</p><h2>STYLE IS A<br/><i>LANGUAGE.</i></h2><p>Inspiration, conseils et idées de looks pour affirmer ton identité au quotidien.</p><a className="pill darkPill" href="#contact">DÉCOUVRIR NOS CONSEILS <ArrowUpRight size={17}/></a></section>
  <footer id="contact"><a className="brand" href="#">◈ THE WOLF<span>WEAR YOUR INSTINCT</span></a><p>Une identité. Aucune limite.</p><a href="https://instagram.com" aria-label="Instagram"><Instagram/></a><small>© 2026 THE WOLF · LUBUMBASHI, RDC</small></footer>
 </main>
}