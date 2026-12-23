/* Toutes les images : une galerie de l'iconographie de l'app, rangée par collection, chaque image s'ouvre en grand. */
(function(){
  const css=`.gal{position:fixed;inset:0;z-index:400;overflow-y:auto;background:var(--sky-1);color:var(--ink);font-family:var(--f-text);padding:0 max(16px,env(safe-area-inset-right,0px)) 60px max(16px,env(safe-area-inset-left,0px))}
.gal[hidden],.galv[hidden]{display:none!important}.gal-top{position:sticky;top:0;z-index:2;background:var(--sky-1);margin:0 -16px;padding:14px 16px 10px;border-bottom:1px solid var(--line)}
.gal-h{display:flex;justify-content:space-between;align-items:center;gap:12px;max-width:1180px;margin:auto}.gal-h h2{font:400 30px/1.05 var(--f-display);margin:0}
.gal button{font:600 15px/1 var(--f-ui);color:inherit;background:none;border:1px solid var(--line);border-radius:22px;min-height:44px;padding:0 16px;cursor:pointer}
.gal .gal-c{display:flex;gap:8px;overflow-x:auto;max-width:1180px;margin:10px auto 0;padding-bottom:4px}.gal-c button{flex:none}.gal-c button[aria-pressed=true]{background:var(--ink);color:var(--sky-1)}
.gal-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:18px 14px;max-width:1180px;margin:22px auto 0;align-items:start}
.gal .gal-i{display:block;border:0;border-radius:4px;padding:0;min-height:0;text-align:left;font:400 14px/1.3 var(--f-text)}.gal-i img{display:block;width:100%;aspect-ratio:3/4;object-fit:contain;background:var(--cloth-2);border-radius:4px;margin-bottom:6px}.gal-i span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.galv{position:fixed;inset:0;z-index:410;background:#0b0a0d;color:#efe8d8;display:grid;grid-template-rows:auto minmax(0,1fr) auto}.galv-b{overflow:auto;display:grid;place-items:center;padding:0 12px}.galv-b img{max-width:100%;max-height:100%;object-fit:contain;cursor:zoom-in}.galv-b.z{display:block}.galv-b.z img{max-width:none;max-height:none;width:max(180vw,1100px);cursor:zoom-out}
.galv p{margin:0 auto;padding:12px 18px;max-width:70ch;text-align:center;font:400 16px/1.4 var(--f-text)}.galv p small{display:block;opacity:.7;font-size:14px;margin-top:3px}.galv nav{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px}.galv button{font:600 15px/1 var(--f-ui);color:inherit;background:none;border:1px solid rgba(239,232,216,.35);border-radius:22px;min-height:44px;min-width:44px;padding:0 16px;cursor:pointer}
.gal :focus-visible,.galv :focus-visible{outline:2px solid var(--or);outline-offset:2px}`;
  let G,V,cur=0,ix=0,ret=null,load=null;
  const el=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
  const data=()=>load||(load=new Promise((ok,no)=>{const s=el("script");s.src="galerie-data.js";s.onload=()=>ok(window.GALERIE);s.onerror=()=>{load=null;no()};document.head.appendChild(s)}));
  const btn=(t,f)=>{const b=el("button");b.type="button";b.textContent=t;b.onclick=f;return b};
  function build(D){
    const s=el("style");s.textContent=css;document.head.appendChild(s);
    G=el("div","gal");G.setAttribute("role","dialog");G.setAttribute("aria-label","Toutes les images");
    const top=el("div","gal-top"),h=el("div","gal-h"),t=el("h2");t.textContent="Toutes les images";h.append(t,btn("Fermer",ferme));
    const c=el("div","gal-c");D.forEach(([n,L],i)=>c.append(btn(n+" · "+L.length,()=>montre(i))));top.append(h,c);G.append(top,el("div","gal-g"));
    V=el("div","galv");V.hidden=true;V.setAttribute("role","dialog");V.setAttribute("aria-label","Image en grand");
    const nav=el("nav"),b=el("div","galv-b"),im=el("img");b.append(im);im.onclick=()=>b.classList.toggle("z");
    nav.append(btn("‹ Avant",()=>grand(ix-1)),btn("Fermer",()=>{V.hidden=true}),btn("Après ›",()=>grand(ix+1)));V.append(nav,b,el("p"));
    document.body.append(G,V);
    document.addEventListener("keydown",e=>{if(G.hidden)return;if(e.key==="Escape"){e.stopPropagation();V.hidden?ferme():V.hidden=true}else if(!V.hidden&&e.key==="ArrowLeft")grand(ix-1);else if(!V.hidden&&e.key==="ArrowRight")grand(ix+1)},true);
  }
  function montre(i){cur=i;const L=window.GALERIE[i][1],g=G.querySelector(".gal-g");g.textContent="";
    G.querySelectorAll(".gal-c button").forEach((b,j)=>b.setAttribute("aria-pressed",j===i));
    L.forEach((x,j)=>{const b=el("button","gal-i"),im=el("img"),s=el("span");b.type="button";im.loading="lazy";im.alt=x[1]||"";im.src=x[0]+".webp";s.textContent=x[1]||"";b.append(im,s);if(!x[1])b.setAttribute("aria-label","Image "+(j+1));b.onclick=()=>grand(j);g.append(b)});G.scrollTop=0}
  function grand(j){const L=window.GALERIE[cur][1];ix=(j+L.length)%L.length;const x=L[ix],p=V.querySelector("p");V.querySelector(".galv-b").className="galv-b";const im=V.querySelector("img");im.src=x[0]+".webp";im.alt=x[1]||"";
    p.textContent=x[1]||window.GALERIE[cur][0];const s=el("small");s.textContent=(x[2]?x[2]+" ":"")+(ix+1)+" sur "+L.length;p.append(s);V.hidden=false}
  function ferme(){G.hidden=true;document.body.classList.remove("locked");ret&&ret.focus()}
  function ouvrir(){ret=document.activeElement;data().then(D=>{if(!G)build(D);G.hidden=false;document.body.classList.add("locked");montre(cur)})}
  document.addEventListener("click",e=>{if(e.target.closest("[data-galerie]")){e.preventDefault();ouvrir()}});
  /* une entrée dans Mon espace, à chaque fois qu'il se redessine */
  const j=document.getElementById("v-journal");
  const pose=()=>{const h=j.querySelector(".sec-head");if(h&&!j.querySelector("[data-galerie]")){const b=btn("Toutes les images");b.className="btn ghost";b.dataset.galerie="";b.onclick=null;b.style.margin="0 0 18px";h.after(b)}};
  if(j){new MutationObserver(pose).observe(j,{childList:true});pose()}
  window.ArcanesGalerie={ouvrir};
})();
