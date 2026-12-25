"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, Moon, Sun, ShoppingBag, Menu, Instagram, Play, X, Video } from "lucide-react";
const products = [
  { name:"Oversized Tee", type:"Essentials / 001", price:"$38", image:"photo-1521572163474-6864f9cf17ab" },
  { name:"Shadow Runner", type:"Footwear / 002", price:"$95", image:"photo-1542291026-7eec264c27ff" },
  { name:"Monochrome Layer", type:"Outerwear / 003", price:"$120", image:"photo-1591047139829-d91aecb6caea" },
  { name:"Urban Form", type:"Style / 004", price:"$72", image:"photo-1529139574466-a303027c1d8b" }

];
const outfits = [
 {title:"URBAN SHADOW",description:"Un look urbain aux tons neutres, pensé pour une allure nette et affirmée.",image:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1400&q=90",panel:"#292627",pieces:[{name:"Chemise oversize",note:"Coupe ample · Noir",price:"$42"},{name:"Pantalon cargo",note:"Coupe droite · Noir",price:"$55"},{name:"Sneakers",note:"Streetwear · Blanc",price:"$85"},{name:"Accessoires",note:"Lunettes & détails",price:"$18"}],total:"$200"},
 {title:"CLEAN CLASSIC",description:"L'équilibre entre simplicité et élégance. Des essentiels faciles à associer.",image:"https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=90",panel:"#393536",pieces:[{name:"Polo premium",note:"Maille fine · Blanc",price:"$35"},{name:"Pantalon ajusté",note:"Coupe slim · Beige",price:"$48"},{name:"Chaussures casual",note:"Cuir · Marron",price:"$78"},{name:"Montre",note:"Accessoire minimal",price:"$30"}],total:"$191"},
 {title:"AFTER HOURS",description:"Une silhouette plus audacieuse pour sortir du quotidien avec confiance.",image:"https://images.unsplash.com/photo-1506629905607-d9b4b8a9b1f4?auto=format&fit=crop&w=1400&q=90",panel:"#30272b",pieces:[{name:"T-shirt graphique",note:"Coupe boxy · Gris",price:"$32"},{name:"Veste légère",note:"Style bomber · Noir",price:"$68"},{name:"Jean denim",note:"Délavé · Anthracite",price:"$52"},{name:"Sneakers",note:"High-top · Noir",price:"$90"}],total:"$242"},
 {title:"WEEKEND FORM",description:"Un ensemble confortable et soigné pour garder du style sans en faire trop.",image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=90",panel:"#343536",pieces:[{name:"Polo texturé",note:"Manches courtes · Crème",price:"$38"},{name:"Short premium",note:"Coupe relax · Sable",price:"$36"},{name:"Sneakers basses",note:"Minimal · Blanc",price:"$72"},{name:"Casquette",note:"Coton · Noir",price:"$20"}],total:"$166"}
];

type PhotoPalette = { background:string; accent:string; soft:string };
type CartLine = { id:string; name:string; type:string; price:string; image:string; quantity:number };
function extractPhotoPalette(image: HTMLImageElement): PhotoPalette | null {
 try {
  const canvas=document.createElement("canvas");
  canvas.width=48; canvas.height=48;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  if(!ctx) return null;
  ctx.drawImage(image,0,0,48,48);
  const pixels=ctx.getImageData(0,0,48,48).data;
  const buckets=new Map<string,{r:number;g:number;b:number;count:number;sat:number}>();
  for(let i=0;i<pixels.length;i+=16){
   const r=pixels[i],g=pixels[i+1],b=pixels[i+2],a=pixels[i+3];
   if(a<180) continue;
   const max=Math.max(r,g,b),min=Math.min(r,g,b),sat=max===0?0:(max-min)/max;
   if(max>248&&min>235) continue;
   const key=[r,g,b].map(v=>Math.round(v/32)*32).join("-");
   const old=buckets.get(key)||{r:0,g:0,b:0,count:0,sat:0};
   old.r+=r;old.g+=g;old.b+=b;old.count++;old.sat+=sat;buckets.set(key,old);
  }
  const ranked=[...buckets.values()].sort((a,b)=>(b.count*(1+b.sat*.35))-(a.count*(1+a.sat*.35)));
  const chosen=ranked[0]; if(!chosen) return null;
  let r=Math.round(chosen.r/chosen.count),g=Math.round(chosen.g/chosen.count),b=Math.round(chosen.b/chosen.count);
  const luminance=(.2126*r+.7152*g+.0722*b)/255;
  const factor=luminance>.62?.42:.62;
  r=Math.round(r*factor);g=Math.round(g*factor);b=Math.round(b*factor);
  const accent=ranked.find(x=>x.sat/x.count>.32)||chosen;
  const hex=(v:number)=>v.toString(16).padStart(2,"0");
  return {background:"#"+hex(r)+hex(g)+hex(b),accent:"#"+hex(Math.round(accent.r/accent.count))+hex(Math.round(accent.g/accent.count))+hex(Math.round(accent.b/accent.count)),soft:"rgba(255,255,255,.10)"};
 } catch { return null; }
}

export default function Home(){
 const [light,setLight]=useState(false); const [cart,setCart]=useState<CartLine[]>([]); const [cartLoaded,setCartLoaded]=useState(false); const [cartOpen,setCartOpen]=useState(false); const [menu,setMenu]=useState(false); const [activeOutfit,setActiveOutfit]=useState(0); const [photoPalette,setPhotoPalette]=useState<PhotoPalette|null>(null); const [heroSrc,setHeroSrc]=useState("/media/WhatsApp%20Image%202026-12-10%20at%2012.27.21.jpeg"); const [videoProduct,setVideoProduct]=useState<(typeof products)[number]|null>(null); const [visibleProducts,setVisibleProducts]=useState(products); const [visibleOutfits,setVisibleOutfits]=useState(outfits); const currentOutfit=visibleOutfits[activeOutfit]||visibleOutfits[0];
 const cartCount=cart.reduce((sum,item)=>sum+item.quantity,0);
 const cartTotal=cart.reduce((sum,item)=>sum+(Number(item.price.replace(/[^0-9.,]/g,"").replace(",", "."))||0)*item.quantity,0);
 function addToCart(item:{name:string;type:string;price:string;image:string;id?:string}){
  const id=item.id||[item.name,item.type,item.price,item.image].join("::");
  setCart(previous=>previous.some(line=>line.id===id)?previous.map(line=>line.id===id?{...line,quantity:line.quantity+1}:line):[...previous,{id,name:item.name,type:item.type,price:item.price,image:item.image,quantity:1}]);
  setCartOpen(true);
 }
 function changeCartQuantity(id:string,delta:number){setCart(previous=>previous.map(line=>line.id===id?{...line,quantity:Math.max(1,line.quantity+delta)}:line))}
 function removeFromCart(id:string){setCart(previous=>previous.filter(line=>line.id!==id))}
 useEffect(()=>{try{const saved=localStorage.getItem("the-wolf-cart");if(saved){const parsed=JSON.parse(saved);if(Array.isArray(parsed))setCart(parsed)}}catch{}finally{setCartLoaded(true)}},[]);
 useEffect(()=>{if(!cartLoaded)return;try{localStorage.setItem("the-wolf-cart",JSON.stringify(cart))}catch{}},[cart,cartLoaded]);
 useEffect(()=>{if(!cartOpen)return;const previous=document.body.style.overflow;document.body.style.overflow="hidden";const onKey=(event:KeyboardEvent)=>{if(event.key==="Escape")setCartOpen(false)};window.addEventListener("keydown",onKey);return()=>{document.body.style.overflow=previous;window.removeEventListener("keydown",onKey)}},[cartOpen]);
 useEffect(()=>{try{const saved=localStorage.getItem("wolf-brand-settings");if(saved){const data=JSON.parse(saved);if(data.heroImage)setHeroSrc(data.heroImage);if(data.palette)setPhotoPalette(data.palette);}}catch{} fetch("/api/brand-settings",{cache:"no-store"}).then(r=>r.json()).then(data=>{if(data.heroImage)setHeroSrc(data.heroImage);if(data.palette)setPhotoPalette(data.palette)}).catch(()=>{}); fetch("/api/catalog",{cache:"no-store"}).then(r=>r.json()).then(data=>{const slots=data.defaultMedia||{}; if(Array.isArray(data.products)&&data.products.length){setVisibleProducts(data.products.map((p:any,i:number)=>({name:p.name,type:p.collection_name||"THE WOLF SELECTION",price:(p.currency==="USD"?"$":"")+Number(p.price).toFixed(2),image:p.image_url||slots[["product-oversized-tee","product-shadow-runner","product-monochrome-layer","product-urban-form"][i%4]]||products[i%products.length].image})));}else{setVisibleProducts(products.map((p,i)=>({...p,image:slots[["product-oversized-tee","product-shadow-runner","product-monochrome-layer","product-urban-form"][i]]||p.image})));} if(Array.isArray(data.looks)&&data.looks.length){setVisibleOutfits(data.looks.map((look:any,i:number)=>({title:look.title,description:look.description,image:look.image_url||slots[["outfit-urban-shadow","outfit-clean-classic","outfit-after-hours","outfit-weekend-form"][i%4]]||outfits[i%outfits.length].image,panel:"#303030",pieces:(look.pieces||[]).map((piece:any)=>({name:piece.name,note:piece.note,price:(look.currency==="USD"?"$":"")+Number(piece.price).toFixed(2)})),total:look.total_price==null?"":(look.currency==="USD"?"$":"")+Number(look.total_price).toFixed(2)})));setActiveOutfit(0);}else{setVisibleOutfits(outfits.map((look,i)=>({...look,image:slots[["outfit-urban-shadow","outfit-clean-classic","outfit-after-hours","outfit-weekend-form"][i]]||look.image})));}}).catch(()=>{});},[]);
 useEffect(()=>{if(!videoProduct)return;const previous=document.body.style.overflow;document.body.style.overflow="hidden";const onKey=(event:KeyboardEvent)=>{if(event.key==="Escape")setVideoProduct(null)};window.addEventListener("keydown",onKey);return()=>{document.body.style.overflow=previous;window.removeEventListener("keydown",onKey)}},[videoProduct]);
 return <main className={light?"site light":"site"} style={photoPalette?({"--photo-bg":photoPalette.background,"--photo-accent":photoPalette.accent} as React.CSSProperties):undefined}>
  <header className="header"><a className="brand" href="#">◈ THE WOLF<span>WEAR YOUR INSTINCT</span></a>
   <button className="menu" onClick={()=>setMenu(!menu)} aria-label="Menu"><Menu size={20}/></button>
   <nav className={menu?"nav open":"nav"}><a href="#collection">COLLECTIONS</a><a href="#story">THE STORY</a><a href="#journal">STYLE JOURNAL</a><a href="#contact">CONTACT</a></nav>
   <div className="actions"><button onClick={()=>setLight(!light)} aria-label="Changer le thème">{light?<Moon/>:<Sun/>}</button><button onClick={()=>setCartOpen(true)} className="bag" aria-label={`Ouvrir le panier, ${cartCount} article(s)`}><ShoppingBag size={17}/> BAG ({cartCount})</button></div>
  </header>
  <section className="hero">
   <div className="heroPortrait"><img src={heroSrc} alt="Portrait du mannequin THE WOLF" onLoad={e=>{const palette=extractPhotoPalette(e.currentTarget);if(palette)setPhotoPalette(palette)}}/></div>
   <div className="heroGradient"/>
   <div className="eyebrow">INDEPENDENT FASHION HOUSE · EST. 2026</div>
   <div className="heroText"><p>NOT MADE TO FOLLOW.</p><h1>OWN YOUR<br/><i>INSTINCT.</i></h1><p>Le style n'est pas seulement ce que tu portes.<br/>C'est l'énergie que tu apportes dans la pièce.</p><a className="pill" href="#collection">EXPLORER LA COLLECTION <ArrowUpRight size={17}/></a></div>
   <span className="vertical">BUILT FOR THE FEARLESS</span><div className="heroFoot">LUBUMBASHI · RDC <span>01 — 04</span></div>
  </section>
  <div className="ticker">WALK YOUR WAY ✳ DEFINE YOUR OWN ✳ NO RULES, JUST PRESENCE ✳</div>
  <section id="collection" className="section"><div className="sectionHead"><div><p className="eyebrow darkText">THE WOLF SELECTION</p><h2>THE NEW<br/><i>STANDARD.</i></h2></div><p>Des pièces fortes. Des lignes épurées.<br/>Une identité qui ne demande pas la permission.</p></div><div className="grid">{visibleProducts.map((p,i)=><article className="product" key={p.name}><div className="productImage" style={{backgroundImage:`url(${p.image.startsWith("http")?p.image:"https://images.unsplash.com/"+p.image+"?auto=format&fit=crop&w=900&q=85"})`}}><span>0{i+1}</span><button className="productAdd" onClick={()=>addToCart({id:`product:${p.name}:${p.type}`,name:p.name,type:p.type,price:p.price,image:p.image.startsWith("http")?p.image:"https://images.unsplash.com/"+p.image+"?auto=format&fit=crop&w=900&q=85"})} aria-label={`Ajouter ${p.name} au panier`}><ShoppingBag size={18}/></button><button className="productVideo" onClick={()=>setVideoProduct(p)} aria-label={`Voir la vidéo de ${p.name}`} title="Voir la vidéo"><Play size={16} fill="currentColor"/></button></div><div className="productInfo"><div><h3>{p.name}</h3><p>{p.type}</p></div><strong>{p.price}</strong></div></article>)}</div></section>
  <section id="story" className="story">
   <div className="storyVisual">
    <div className="storyImage" style={{backgroundImage:`url(${currentOutfit.image})`}}/><img className="paletteSampler" src={currentOutfit.image} alt="" crossOrigin="anonymous"/>
    <div className="outfitCounter"><span>LOOK 0{activeOutfit+1}</span><span>0{visibleOutfits.length}</span></div>
    <div className="outfitControls">
     <button onClick={()=>setActiveOutfit((activeOutfit-1+visibleOutfits.length)%visibleOutfits.length)} aria-label="Look précédent">←</button>
     <button onClick={()=>setActiveOutfit((activeOutfit+1)%visibleOutfits.length)} aria-label="Look suivant">→</button>
    </div>
   </div>
   <div className="storyCopy outfitDetails" style={{backgroundColor:photoPalette?.background||currentOutfit.panel}}>
    <p className="eyebrow">THE WOLF OUTFIT EDIT · LOOK 0{activeOutfit+1}</p>
    <h2>{currentOutfit.title}</h2>
    <p className="outfitDescription">{currentOutfit.description}</p>
    <div className="outfitPieces">
     {currentOutfit.pieces.map((piece,i)=><article className="outfitPiece" key={piece.name}>
      <span className="pieceNumber">0{i+1}</span><div className="pieceText"><strong>{piece.name}</strong><small>{piece.note}</small></div><strong className="piecePrice">{piece.price}</strong><button className="pieceAdd" onClick={()=>addToCart({id:`look:${currentOutfit.title}:${piece.name}`,name:piece.name,type:currentOutfit.title,price:piece.price,image:currentOutfit.image})} aria-label={`Ajouter ${piece.name} au panier`}>+</button>
     </article>)}
    </div>
    <div className="outfitTotal"><span>LOOK COMPLET</span><strong>{currentOutfit.total}</strong></div>
    <div className="outfitDots">{visibleOutfits.map((look,i)=><button key={look.title} onClick={()=>setActiveOutfit(i)} className={i===activeOutfit?"active":""} aria-label={`Afficher le look ${i+1}`}/>)}</div>
   </div>
  </section>
  <section id="journal" className="journal"><p className="eyebrow darkText">THE STYLE JOURNAL</p><h2>STYLE IS A<br/><i>LANGUAGE.</i></h2><p>Inspiration, conseils et idées de looks pour affirmer ton identité au quotidien.</p><a className="pill darkPill" href="#contact">DÉCOUVRIR NOS CONSEILS <ArrowUpRight size={17}/></a></section>
  <footer id="contact"><a className="brand" href="#">◈ THE WOLF<span>WEAR YOUR INSTINCT</span></a><p>Une identité. Aucune limite.</p><a href="https://instagram.com" aria-label="Instagram"><Instagram/></a><small>© 2026 THE WOLF · LUBUMBASHI, RDC</small></footer>
  {cartOpen&&<div className="cartOverlay" role="dialog" aria-modal="true" aria-label="Votre panier" onMouseDown={e=>{if(e.target===e.currentTarget)setCartOpen(false)}}>
   <aside className="cartDrawer">
    <div className="cartHead"><div><span>THE WOLF / SELECTION</span><h2>Votre panier <small>({cartCount})</small></h2></div><button onClick={()=>setCartOpen(false)} aria-label="Fermer le panier"><X size={21}/></button></div>
    {cart.length===0?<div className="cartEmpty"><ShoppingBag size={34}/><h3>Votre panier est vide</h3><p>Ajoutez une pièce de la collection pour la retrouver ici.</p><button onClick={()=>setCartOpen(false)}>Continuer mes achats</button></div>:<>
     <div className="cartItems">{cart.map(line=><article className="cartItem" key={line.id}><div className="cartItemImage" style={{backgroundImage:`url("${line.image}")`}}/><div className="cartItemInfo"><span>{line.type}</span><h3>{line.name}</h3><strong>{line.price}</strong><div className="cartItemControls"><button onClick={()=>changeCartQuantity(line.id,-1)} aria-label={`Diminuer la quantité de ${line.name}`}>−</button><b>{line.quantity}</b><button onClick={()=>changeCartQuantity(line.id,1)} aria-label={`Augmenter la quantité de ${line.name}`}>+</button><button className="cartRemove" onClick={()=>removeFromCart(line.id)}>Retirer</button></div></div></article>)}</div>
     <div className="cartSummary"><div><span>Sous-total</span><strong>${cartTotal.toFixed(2)}</strong></div><p>Les frais de livraison seront confirmés lors de la commande.</p><button onClick={()=>{window.location.href=`https://wa.me/?text=${encodeURIComponent("Bonjour THE WOLF, je souhaite commander :\n"+cart.map(line=>`${line.quantity} × ${line.name} — ${line.price}`).join("\n")+`\nTotal : ${cartTotal.toFixed(2)}`)}`}}>Commander maintenant <ArrowUpRight size={17}/></button><button className="cartContinue" onClick={()=>setCartOpen(false)}>Continuer mes achats</button></div>
    </>}
   </aside>
  </div>}
  {videoProduct&&<div className="videoOverlay" role="dialog" aria-modal="true" aria-label={`Vidéo produit ${videoProduct.name}`} onMouseDown={e=>{if(e.target===e.currentTarget)setVideoProduct(null)}}><div className="videoModal"><button className="videoClose" onClick={()=>setVideoProduct(null)} aria-label="Fermer la fenêtre vidéo"><X size={20}/></button><div className="videoStage"><div className="videoStageIcon"><Video size={30}/></div><span className="videoStageLabel">THE WOLF · PRODUCT FILM</span><p>La vidéo de ce produit sera bientôt disponible.</p><small>Les photos et vidéos seront ajoutées depuis le dashboard admin.</small></div><div className="videoModalInfo"><div><span>THE WOLF SELECTION</span><h2>{videoProduct.name}</h2><p>{videoProduct.type}</p></div><strong>{videoProduct.price}</strong></div></div></div>}
 </main>
}
