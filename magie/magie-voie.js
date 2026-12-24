/* ================================================================
   LA VOIE : l'école de magie. Sept degrés, cinq gestes par degré,
   une séance composée sur mesure, un grimoire qui se remplit.
   Les 65 leçons d'origine et les deux livres deviennent la bibliothèque.
   ================================================================ */
(() => {
  const M = window.ArcanesMagie, V = window.MAGIE_VOIE; if(!M || !V) return;
  const _ = M._, {EXT, PL, h, cap, uid, bindLinks, K} = _;
  const {G, DEGRES, LIVRES, livre} = V;
  const q1 = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stv = () => { const s = _.st(), v = s.voie = s.voie && typeof s.voie === "object" ? s.voie : {}; ["n", "ep", "ok", "cases", "notes"].forEach(k => { if(!v[k] || typeof v[k] !== "object") v[k] = {}; }); if(v.clo === undefined) v.clo = true; return v; };
  const save = () => _.save();
  const DEG = n => DEGRES[n - 1];
  const okN = d => d.g.filter(id => stv().ok[id]).length;
  const prochain = () => { for(const d of DEGRES) for(const id of d.g) if(!stv().ok[id]) return G[id]; return null; };
  const connu = id => !!(stv().n[id] || stv().ok[id]);
  const casesOk = d => { const c = stv().cases[d.n] || [], n = d.cases.filter((x, i) => c[i]).length; return {n, ok:n >= d.faut && (d.oblige || []).every(i => c[i])}; };
  const mn = s => { const m = Math.round(s/60); return m < 1 ? "moins d'une minute" : m + " min"; };
  const horl = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2, "0")}`;

  /* une figure : « nom » ou « nom1-5 » (une suite de poses) */
  const figs = f => { const m = f && f.match(/^([a-z]+)(\d)-(\d)$/); return !f ? [] : m ? Array.from({length:m[3] - m[2] + 1}, (z, i) => m[1] + (+m[2] + i)) : [f]; };
  const src = f => `magie/voie/${f}.webp`;
  const plaque = (f, cls = "", tick = 1300) => { const L = figs(f); if(!L.length) return "";
    return `<span class="v-pl ${cls}${L.length > 1 ? " suite" : ""}" data-tick="${tick}">${L.map((x, i) => `<img src="${src(x)}" alt="" ${i ? "" : 'class="on"'} decoding="async">`).join("")}</span>`; };
  const SIL = /^(detente|asana|croix|trace|homme|boule|centre|circuit|entrant|salut|serment|geste|projeter)/;
  let tickT = null;
  const animer = root => { clearInterval(tickT); const S = qa(".v-pl.suite", root); if(!S.length || reduce()) return;
    tickT = setInterval(() => { if(!document.contains(S[0])) return clearInterval(tickT); S.forEach(p => { const I = qa("img", p), k = I.findIndex(x => x.classList.contains("on")); I[k].classList.remove("on"); I[(k + 1)%I.length].classList.add("on"); }); }, 1300); };

  /* ---------- l'étoile d'un degré : cinq pointes, dans l'ordre du tracé ---------- */
  const PT = [[23.5, 88], [50, 7], [76.5, 88], [7, 38], [93, 38]].map(([x, y]) => [x, y]); /* bas gauche, sommet, bas droite, gauche, droite */
  function etoile(d){
    const v = stv(), ok = d.g.map(id => !!v.ok[id]), nx = prochain(), n = ok.filter(Boolean).length;
    const seg = PT.map((p, i) => { const q = PT[(i + 1)%5], plein = ok[i] && (i < 4 ? ok[i + 1] : ok[0]); return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"${plein ? ' class="on"' : ""}/>`; }).join("");
    return `<div class="v-star${n === 5 ? " pleine" : ""}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${seg}</svg>
      <div class="v-coeur"><b>${n === 5 ? "Acquis" : `${n} sur 5`}</b></div>
      ${d.g.map((id, i) => { const g = G[id]; return `<button type="button" class="v-pt p${i}${ok[i] ? " ok" : v.n[id] ? " vu" : ""}${nx && nx.id === id ? " nx" : ""}" style="left:${PT[i][0]}%;top:${PT[i][1]}%" data-vg="${id}" aria-label="${h(g.t)}, ${ok[i] ? "réussi" : v.n[id] ? "en cours" : "à découvrir"}"><span class="v-pt-i${g.f === "carre" ? " br" : SIL.test(g.f) ? "" : " dg"}">${g.f === "carre" ? "" : `<img src="${src(figs(g.f)[Math.min(2, figs(g.f).length - 1)])}" alt="">`}</span><span class="v-pt-t">${h(g.t)}</span></button>`; }).join("")}</div>`;
  }
  const mini = d => { const n = okN(d); const P = [[14, 41], [25, 7], [36, 41], [7, 20], [43, 20]];
    return `<svg viewBox="0 0 50 48" aria-hidden="true">${P.map((p, i) => { const q = P[(i + 1)%5]; return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"${n > i ? ' class="on"' : ""}/>`; }).join("")}</svg>`; };

  /* ================================================================
     MA SÉANCE : elle se compose avec ce que tu sais déjà faire
     ================================================================ */
  const E = (t, x, d, f, o) => Object.assign({t, x, d, f:f || ""}, o || {});
  const somme = S => S.reduce((a, e) => a + e.d, 0);
  const sansPrepa = id => G[id].etapes.slice(1);
  const BLOCS = {
    poser:{nom:"Se poser", S:() => [E("Se poser", "Assis, le dos droit, les pieds à plat. Relâche la mâchoire, les épaules, le ventre. Laisse la journée derrière la porte.", 40, "asana")]},
    detente:{nom:"La détente", S:() => G.detente.etapes.slice(1, 7).map(e => Object.assign({}, e, {d:Math.round(e.d*.7)}))},
    souffle:{nom:"Le souffle carré", S:() => [E("Le souffle carré", "Inspire, retiens, expire, reste vide. Suis le point.", 64, "", {br:[4, 4, 4, 4]})]},
    croix:{nom:"La Croix kabbalistique", S:() => sansPrepa("croix")},
    pentagramme:{nom:"Le pentagramme", S:() => sansPrepa("pentagramme").filter(e => e.t !== "Le tracé")},
    pilier:{nom:"Le Pilier du Milieu", S:() => sansPrepa("pilier").map(e => Object.assign({}, e, {d:Math.round(e.d*.6)}))},
    circulation:{nom:"La circulation", S:() => sansPrepa("circulation").map(e => Object.assign({}, e, {d:Math.round(e.d*.65)}))},
    pensee:{nom:"Une seule pensée", S:() => [E("Une seule pensée", "Choisis un objet simple. Ne pense qu'à lui. Chaque fois que tu pars, plie un doigt, et reviens.", 150, "asana")]},
    image:{nom:"L'image qui tient", S:() => [E("L'image qui tient", "Un cercle blanc sur fond noir. Puis un triangle rouge, un carré jaune, un croissant argenté. Tiens chaque forme un moment.", 90, "tattvas")]},
    planete:{nom:"La planète du jour", S:() => { const p = PL[["lune", "mars", "mercure", "jupiter", "venus", "saturne", "soleil"][(new Date().getDay() + 6)%7]]; return [E("La planète du jour", `Aujourd'hui, c'est ${p.nom === "Lune" ? "la Lune" : p.nom === "Soleil" ? "le Soleil" : p.nom}. Où as-tu vu sa force, autour de toi ou en toi ?`, 45, "etoile7")]; }}
  };
  function composer(min){
    const T = min*60, fin = 25, silMin = min === 5 ? 40 : 60, L = [], a = id => L.some(b => b.k === id);
    let reste = T - fin - silMin;
    const mettre = (k, o) => { if(a(k)) return false; const b = o || BLOCS[k], S = b.S(), d = somme(S); if(d > reste) return false; L.push({k, nom:b.nom, S, d, neuf:b.neuf}); reste -= d; return true; };
    mettre("poser");
    const nx = prochain(), penta = connu("pentagramme") && min >= 10;
    if(penta) mettre("pentagramme"); else if(connu("croix")) mettre("croix");
    /* le geste que tu es en train d'apprendre, s'il se fait d'une traite */
    if(nx && min >= 10 && nx.etapes.every(e => e.d) && !a(nx.id)) mettre(nx.id, {nom:nx.t, neuf:true, S:() => nx.etapes});
    if(!a("souffle")) mettre("souffle");
    if(connu("pilier")) mettre("pilier");
    if(connu("circulation") && a("pilier")) mettre("circulation");
    if(!a("pilier") && min >= 20 || !connu("croix")) mettre("detente");
    if(reste > 90 && connu("planete")) mettre("planete");
    if(reste > 150) mettre("pensee");
    if(reste > 120) mettre("image");
    const ORD = ["poser", "detente", "souffle", "croix", "pentagramme", "pilier", "circulation", "boule", "respirer", "image", "pensee", "planete"];
    const rang = b => { const i = ORD.indexOf(b.k); return i < 0 ? 8.5 : i; };
    L.sort((x, y) => rang(x) - rang(y));
    /* trop de silence d'affilée décourage : on rend du temps au souffle et à l'attention */
    let sil = T - fin - L.reduce((s, b) => s + b.d, 0);
    [["souffle", 64], ["pensee", 150]].forEach(([k, max]) => { const b = L.find(x => x.k === k); if(b && sil > 210){ const p = k === "souffle" ? max : Math.min(max, sil - 180); b.S[0].d += p; b.d += p; sil -= p; } });
    L.push({k:"silence", nom:"Le silence", d:sil, S:[E("Le silence", "Plus rien à faire. Les pensées passent comme des voitures sous un pont. Tu restes sur le pont.", sil, "asana")]});
    L.push({k:"revenir", nom:"Revenir", d:fin, S:[E("Revenir", "Sens tes pieds. Touche le sol ou un mur des deux mains. Ouvre les yeux.", fin, "geste5")]});
    return L;
  }
  let dureeS = null;
  function semaine(){
    const J = [], now = new Date(); const ids = ["soleil", "lune", "mars", "mercure", "jupiter", "venus", "saturne"];
    for(let i = 6; i >= 0; i--){ const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i), f = +d + 864e5; const on = _.st().carnet.some(e => e.t >= +d && e.t < f);
      J.push(`<li class="${on ? "on" : ""}${i ? "" : " auj"}"><span>${`<span class="ag mg">${PL[ids[d.getDay()]].gl}${_.T}</span>`}</span><small>${"dlmmjvs"[d.getDay()]}</small></li>`); }
    return `<ol class="v-sem" aria-label="Tes sept derniers jours de pratique">${J.join("")}</ol>`;
  }
  function seanceHTML(){
    const v = stv(), min = dureeS || v.min || 10, L = composer(min);
    return `<section class="v-seance" id="v-seance"><div class="v-seance-t"><h2>Ma séance</h2><p>Dis combien de temps tu as. Elle se compose avec ce que tu sais déjà faire.</p></div>
      <div class="v-durees" role="group" aria-label="Durée">${[5, 10, 20].map(m => `<button type="button" data-vmin="${m}" aria-pressed="${m === min}"><b>${m}</b> min</button>`).join("")}</div>
      <ol class="v-plan">${L.map(b => `<li${b.neuf ? ' class="neuf"' : ""}><span>${h(b.nom)}${b.neuf ? "<small>à apprendre</small>" : ""}</span><i>${horl(b.d)}</i></li>`).join("")}</ol>
      <button type="button" class="v-go" data-vseance="${min}">Commencer la séance</button>${semaine()}</section>`;
  }

  /* ================================================================
     L'ACCUEIL DE L'ÉCOLE
     ================================================================ */
  let vue = {p:"voie", g:null, tab:"sens"};
  function accueil(root){
    const v = stv(), nx = prochain(), sel = DEG(v.sel || (nx ? nx.d : 7)), tot = Object.keys(v.ok).length, c = v.cases[sel.n] || [], co = casesOk(sel);
    root.innerHTML = `<header class="v-tete"><h1>La voie</h1><p>Sept degrés, trente-cinq gestes. Chaque geste se comprend en une minute, puis se fait, guidé.</p></header>
      <section class="v-nuit">
        <nav class="v-degs" aria-label="Les sept degrés">${DEGRES.map(d => `<button type="button" data-vdeg="${d.n}" aria-current="${d.n === sel.n}" aria-label="Degré ${d.n} : ${h(d.t)}, ${okN(d)} gestes sur 5">${mini(d)}<span>${d.r}</span></button>`).join("")}</nav>
        <div class="v-ciel"><div class="v-dit"><h2><span>${sel.r}</span>${h(sel.t)}</h2><p>${sel.but}</p>${sel.avant ? `<p class="v-avant">${sel.avant}</p>` : ""}
          ${nx && nx.d === sel.n ? `<button type="button" class="v-go" data-vg="${nx.id}">${v.n[nx.id] ? "Reprendre" : tot ? "Le geste suivant" : "Commencer"} : ${h(nx.t[0].toLowerCase() + nx.t.slice(1))}</button>` : ""}</div>
          ${etoile(sel)}</div>
        <details class="v-pass"${co.n || okN(sel) === 5 ? " open" : ""}><summary>Passer au degré suivant <small>${co.ok ? "tu es prêt" : `${co.n} sur ${sel.cases.length}, il en faut ${sel.faut}`}</small></summary>
          <p>Aucun quiz. Coche ce qui est vrai${sel.oblige ? ", dont la première et la dernière case, obligatoires" : ""}. Compte ${sel.temps} environ, en pratiquant un peu chaque jour.</p>
          <ul>${sel.cases.map((x, i) => `<li><label><input type="checkbox" data-vcase="${sel.n}:${i}"${c[i] ? " checked" : ""}><span>${x}</span></label></li>`).join("")}</ul>
          ${co.ok && sel.n < 7 ? `<button type="button" class="v-go" data-vdeg="${sel.n + 1}">Ouvrir le degré ${DEG(sel.n + 1).r}, ${h(DEG(sel.n + 1).t.toLowerCase())}</button>` : co.ok ? `<p class="v-avant">Les sept étoiles sont à toi. La suite s'écrit dans ton grimoire.</p>` : ""}</details>
      </section>
      ${seanceHTML()}
      <section class="v-portes">
        <button type="button" class="v-porte" data-vp="biblio">${couverture("L'Art magique", "star")}${couverture("L'Atelier du magicien", "roue")}<span><b>La bibliothèque</b><small>Tes deux livres, et les ${K.MODULES.reduce((a, m) => a + m.lecons.length, 0)} leçons du château</small></span></button>
        <button type="button" class="v-porte" data-mgo="carnet:grimoire"><span class="v-livre-o" aria-hidden="true"><i>${tot}</i></span><span><b>Le grimoire</b><small>${tot ? `${tot} page${tot > 1 ? "s" : ""} écrite${tot > 1 ? "s" : ""} de ta main` : "Une page s'écrit à chaque geste réussi"}</small></span></button>
      </section>`;
    lier(root);
  }
  const couverture = (t, k, sous = "") => `<span class="v-couv" aria-hidden="true"><em>${t}</em><svg viewBox="-50 -50 100 100"><circle r="42"/><circle r="39" class="f"/>${k === "star" ? `<path d="M0-36L21.200 29.100-34.200-11.100H34.200L-21.200 29.100Z"/>` : `<circle r="7"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="0" y1="-7" x2="0" y2="-39" transform="rotate(${a})"/>`).join("")}`}<circle r="2" class="pt"/></svg>${sous ? `<small>${sous}</small>` : ""}</span>`;

  /* ================================================================
     UN GESTE : le sens, le geste, l'épreuve, la trace
     ================================================================ */
  const TABS = [["sens", "Le sens"], ["geste", "Le geste"], ["epreuve", "L'épreuve"], ["trace", "La trace"]];
  function pageGeste(root){
    const g = G[vue.g]; if(!g){ vue = {p:"voie"}; return accueil(root); }
    const v = stv(), d = DEG(g.d), ok = v.ok[g.id], L = livre(g.p), libre = g.etapes.some(e => !e.d), dur = somme(g.etapes);
    const all = DEGRES.flatMap(x => x.g), k = all.indexOf(g.id), pre = all[k - 1], sui = all[k + 1], ep = v.ep[g.id] || [], tr = _.st().carnet.filter(e => e.voie === g.id);
    const corps = {
      sens:() => `<div class="v-sens">${g.sens.map(p => `<p>${p}</p>`).join("")}</div>${g.garde ? `<aside class="v-garde"><b>Avant de commencer</b><p>${g.garde}</p></aside>` : ""}
        <div class="v-acts"><button type="button" class="v-go" data-vtab="geste">Voir le geste</button></div>`,
      geste:() => `<div class="v-acts haut"><button type="button" class="v-go" data-vjouer="${g.id}">Commencer, guidé</button><p>${libre ? "Tu avances à ton rythme ; les moments de pratique ont leur minuteur." : `${mn(dur)}, les yeux fermés si tu veux : une cloche annonce chaque étape, et la voix peut lire.`}</p></div>
        <ol class="v-etapes">${g.etapes.map(e => `<li>${e.f ? `<span class="v-vig"><img src="${src(figs(e.f)[Math.min(1, figs(e.f).length - 1)])}" alt="" loading="lazy"></span>` : e.br ? `<span class="v-vig br" aria-hidden="true"></span>` : `<span class="v-vig vide" aria-hidden="true"></span>`}<div><b>${e.t}</b><p>${e.x}</p>${e.dire ? `<p class="v-dire">${e.dire}${e.trad ? `<small>${e.trad}</small>` : ""}</p>` : ""}</div></li>`).join("")}</ol>`,
      epreuve:() => `<p class="v-intro">Pas de quiz. ${g.epreuve.length > 1 ? "Quand tout est vrai" : "Quand c'est vrai"}, le geste entre dans ton grimoire.</p>
        <ul class="v-crit">${g.epreuve.map((x, i) => `<li><label><input type="checkbox" data-vep="${i}"${ep[i] || ok ? " checked" : ""}><span>${x}</span></label></li>`).join("")}</ul>
        ${ok ? `<p class="v-acquis">Acquis le ${_.fmt(new Date(ok), {day:"numeric", month:"long", year:"numeric"})}. <button type="button" class="linkbtn" data-mgo="carnet:grimoire">Voir la page du grimoire</button></p>` : ""}
        <dl class="v-reperes"><div><dt>Combien de temps</dt><dd>${g.duree}</dd></div><div><dt>Un conseil</dt><dd>${g.astuce}</dd></div></dl>
        ${ok ? "" : `<p class="help m-left">Rien ne t'empêche de continuer avant d'avoir tout coché. Ces critères sont là pour toi.</p>`}`,
      trace:() => `<form class="v-trace" autocomplete="off"><label for="v-tx">${g.trace}</label><textarea id="v-tx" name="tx" rows="3" maxlength="1200" placeholder="Une ligne suffit. « Rien » est une bonne réponse."></textarea>
          ${calme()}<div class="v-acts"><button type="submit" class="v-go">Garder dans mon carnet</button></div></form>
        ${tr.length ? `<h3>Tes traces</h3><ol class="v-traces">${tr.slice(0, 12).map(e => `<li><time>${_.fmt(new Date(e.t), {day:"numeric", month:"short"})}</time><p>${h(e.texte || "Fait.")}</p></li>`).join("")}</ol>` : ""}`};
    root.innerHTML = `<p class="crumb"><button type="button" class="linkbtn" data-vp="voie">← La voie</button></p>
      <article class="v-geste" style="--dc:${d.col}"><header>${plaque(g.f, "grande")}<div><p class="v-deg">Degré ${d.r}, ${h(d.t.toLowerCase())}</p><h1>${h(g.t)}</h1><p class="v-sous">${h(g.sous)}. ${g.min} minutes environ${v.n[g.id] ? `, fait ${v.n[g.id]} fois` : ""}.</p>
          <a class="v-lien" href="${L.url}" target="_blank" rel="noopener">Lire le chapitre dans ${L.nom}, p. ${L.page}</a></div></header>
        <nav class="v-tabs" role="tablist">${TABS.map(([id, t]) => `<button type="button" role="tab" aria-selected="${vue.tab === id}" data-vtab="${id}">${t}</button>`).join("")}</nav>
        <div class="v-corps" role="tabpanel">${corps[vue.tab]()}</div>
        ${g.lec.length || g.tools.length || g.ext ? `<footer class="v-plus"><h3>Pour aller plus loin</h3><div>${g.tools.map(t => EXT.toolRender[t] || OUT[t] ? `<button type="button" data-mgo="atelier:${t}"><small>Outil</small>${OUT[t] || t}</button>` : "").join("")}${g.ext ? `<button type="button" data-mtarot="tirage"><small>Outil</small>${g.ext[1]}</button>` : ""}${g.lec.map(id => { const m = K.MODULES.find(m => m.lecons.some(l => l.id === id)), l = m && m.lecons.find(l => l.id === id); return l ? `<button type="button" data-mgo="lec:${id}"><small>Leçon</small>${l.t}</button>` : ""; }).join("")}</div></footer>` : ""}
        <nav class="v-suite">${pre ? `<button type="button" data-vg="${pre}"><small>Avant</small>${G[pre].t}</button>` : "<span></span>"}${sui ? `<button type="button" data-vg="${sui}"><small>Ensuite</small>${G[sui].t}</button>` : ""}</nav></article>`;
    lier(root);
    const f = q1(".v-trace", root);
    if(f) f.onsubmit = e => { e.preventDefault(); const D = new FormData(f); noter(g.t, String(D.get("tx") || "").trim(), +D.get("calme") || 3, g.id); vue.tab = "trace"; pageGeste(root); };
  }
  const OUT = {composer:"Composer un rituel", rituels:"Les rituels guidés", sigil:"Le sigil", sceau:"Tracer sur un carré", pentacles:"Les pentacles", arbre:"L'Arbre interactif", corresp:"Les correspondances", toile:"La toile", election:"Choisir son moment", kepler:"Les planètes en musique", palais:"Le palais de mémoire", roues:"Les roues de Lulle"};
  const calme = () => `<fieldset class="v-calme"><legend>Ton état, après</legend>${["agité", "tendu", "neutre", "calme", "très calme"].map((t, i) => `<label><input type="radio" name="calme" value="${i + 1}"${i === 2 ? " checked" : ""}><span>${t}</span></label>`).join("")}</fieldset>`;
  function noter(titre, texte, c, id){
    const d = new Date(), H = M.hoursOf(d), L = _.moon(d), cur = H && H.cur >= 0 ? H.hours[H.cur] : null, s = _.st();
    s.carnet.unshift({id:uid(), t:+d, type:"rituel", titre, intention:"", texte, calme:c, jour:H ? H.day : null, heure:cur ? cur.pl : null, lune:L ? L.nom : null, voie:id || "seance"});
    s.carnet = s.carnet.slice(0, 400); save();
  }

  /* ---------- tous les liens de la voie ---------- */
  function rendre(){ const r = q1("#v-m-ecole"); if(r) _.renderEcole(); }
  const allerGeste = (id, tab) => { vue = {p:"geste", g:id, tab:tab || "sens"}; _.setEv({}); _.mView("ecole"); };
  function lier(root){
    bindLinks(root); animer(root);
    qa("[data-vg]", root).forEach(b => b.onclick = () => allerGeste(b.dataset.vg));
    qa("[data-vp]", root).forEach(b => b.onclick = () => { vue = {p:b.dataset.vp}; rendre(); window.scrollTo({top:0}); });
    qa("[data-vdeg]", root).forEach(b => b.onclick = () => { stv().sel = +b.dataset.vdeg; save(); const y = window.scrollY, deg = !!b.closest(".v-degs"); rendre(); if(deg) window.scrollTo({top:y}); else { const n = q1(".v-nuit"); if(n) window.scrollTo({top:n.getBoundingClientRect().top + window.scrollY - 90}); } });
    qa("[data-vcase]", root).forEach(b => b.onchange = () => { const [d, i] = b.dataset.vcase.split(":").map(Number), c = stv().cases; c[d] = c[d] || []; c[d][i] = b.checked; save(); const y = window.scrollY; rendre(); window.scrollTo({top:y}); });
    qa("[data-vtab]", root).forEach(b => b.onclick = () => { vue.tab = b.dataset.vtab; const t = q1(".v-tabs", root), y = t ? t.getBoundingClientRect().top + window.scrollY - 80 : 0; rendre(); if(window.scrollY > y) window.scrollTo({top:y}); });
    qa("[data-vep]", root).forEach(b => b.onchange = () => { const v = stv(), g = G[vue.g], a = v.ep[g.id] = v.ep[g.id] || (v.ok[g.id] ? g.epreuve.map(() => true) : []); a[+b.dataset.vep] = b.checked;
      const tout = g.epreuve.every((x, i) => a[i]), avait = v.ok[g.id]; if(tout && !avait){ v.ok[g.id] = Date.now(); save(); reussi(g); } else { if(!tout) delete v.ok[g.id]; save(); } const y = window.scrollY; rendre(); window.scrollTo({top:y}); });
    qa("[data-vmin]", root).forEach(b => b.onclick = () => { dureeS = +b.dataset.vmin; stv().min = dureeS; save(); const s = q1("#v-seance"); if(s){ s.outerHTML = seanceHTML(); lier(root); } });
    qa("[data-vseance]", root).forEach(b => b.onclick = () => { const m = +b.dataset.vseance, L = composer(m); jouer({titre:"Ma séance", S:L.flatMap(x => x.S), ids:L.map(x => x.k).filter(k => G[k]), min:m}); });
    qa("[data-vjouer]", root).forEach(b => b.onclick = () => { const g = G[b.dataset.vjouer]; jouer({titre:g.t, S:g.etapes, ids:[g.id], g}); });
  }
  function reussi(g){
    const d = DEG(g.d), plein = okN(d) === 5;
    _.sheet(`<div class="v-bravo">${plaque(g.f, "grande")}<h2>${plein ? `L'étoile du degré ${d.r} est complète` : "Une page de plus"}</h2><p>« ${h(g.t)} » est entré dans ton grimoire.</p><div class="v-acts"><button type="button" class="v-go" data-mgo="carnet:grimoire">Ouvrir le grimoire</button></div></div>`);
    const b = q1(".v-bravo"); if(b){ animer(b); bindLinks(b); }
    cloche(2);
  }

  /* ================================================================
     LE GUIDE : plein écran, minuteur, cloche, voix
     ================================================================ */
  let P = null, ac = null;
  function cloche(n = 1){ try{ ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if(ac.state === "suspended") ac.resume(); const t0 = ac.currentTime;
    for(let k = 0; k < n; k++) [[261.600, .5, 4.500], [523.900, .28, 3.200], [785.500, .12, 2.200], [1412, .05, 1.200]].forEach(([f, v, d]) => { const o = ac.createOscillator(), g = ac.createGain(), t = t0 + k*.9; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v*.22, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .1); }); }catch(e){} }
  const parler = s => { try{ speechSynthesis.cancel(); if(!stv().vox) return; const dit = e => String(e || "").replace(/YHVH/g, "yod, hé, vav, hé").replace(/[A-ZÉÈÀÏÔÎÂ]{3,}/g, m => m.toLowerCase());
    const V0 = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)), u = t => { const x = new SpeechSynthesisUtterance(t); x.lang = "fr-FR"; x.rate = .88; if(V0.length) x.voice = V0.find(v => /natural|premium|enhanced|amélie|audrey|thomas/i.test(v.name)) || V0[0]; speechSynthesis.speak(x); };
    u(s.t + ". " + dit(s.x)); if(s.dire) u(dit(s.dire)); }catch(e){} };
  const taire = () => { try{ speechSynthesis.cancel(); }catch(e){} };
  const voixDispo = () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

  function jouer(o){
    let ov = q1("#m-rite"); if(!ov){ ov = document.createElement("div"); ov.id = "m-rite"; document.body.appendChild(ov); }
    ov.className = "m-rite v-guide"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", o.titre);
    P = Object.assign({i:0, t:0, pause:false, der:0, raf:0, ov, foc:document.activeElement}, o);
    ov.hidden = false; document.body.classList.add("locked", "m-riting"); if(stv().clo) cloche(1); dessiner();
  }
  function fermer(){ if(!P) return; cancelAnimationFrame(P.raf); taire(); P.ov.hidden = true; P.ov.innerHTML = ""; P.ov.className = "m-rite"; document.body.classList.remove("locked", "m-riting"); const f = P.foc; P = null; try{ if(f && document.contains(f)) f.focus({preventScroll:true}); }catch(e){} }
  const PH = ["Inspire", "Retiens", "Expire", "Reste vide"];
  function dessiner(){
    const s = P.S[P.i], v = stv(), n = P.S.length; P.t = 0; P.der = 0; P.pause = false; P.ph = -1;
    P.ov.innerHTML = `<div class="v-g-in"><header><p>${h(P.titre)}</p><button type="button" class="m-rite-x" data-px aria-label="Quitter">×</button></header>
      <div class="v-g-bar" aria-hidden="true">${P.S.map((x, k) => `<i class="${k < P.i ? "d" : ""}" style="flex:${Math.max(12, x.d || 25)}"><b></b></i>`).join("")}</div>
      <div class="v-g-corps">${s.br ? `<div class="v-br"><svg viewBox="0 0 200 200" aria-hidden="true"><path class="c" d="M30 30H170V170H30Z"/><path class="p" d="M30 30H170V170H30Z" pathLength="4"/><circle r="8" cx="30" cy="30"/></svg><p aria-live="off"><b>Inspire</b><small></small></p></div>` : s.f ? plaque(s.f, "guide") : ""}
        <h2 tabindex="-1">${s.t}</h2><p class="v-g-x">${s.x}</p>${s.dire ? `<p class="v-g-dire${s.dire.length > 40 ? " long" : ""}">${s.dire}</p>` : ""}${s.trad ? `<p class="v-g-trad">${s.trad}</p>` : ""}</div>
      <footer><div class="v-g-cmd"><button type="button" data-pi="-1" aria-label="Étape précédente"${P.i ? "" : " disabled"}>‹</button>
          ${s.d ? `<button type="button" class="v-g-t" data-pp aria-label="Mettre en pause"><span>${horl(s.d)}</span><small>pause</small></button>` : `<button type="button" class="v-go" data-pi="1">${P.i === n - 1 ? "Terminer" : "C'est fait"}</button>`}
          <button type="button" data-pi="1" aria-label="Étape suivante">›</button></div>
        <div class="v-g-opt"><label><input type="checkbox" data-pc${v.clo ? " checked" : ""}> Cloche</label>${voixDispo() ? `<label><input type="checkbox" data-pv${v.vox ? " checked" : ""}> Voix</label>` : ""}</div></footer></div>`;
    animer(P.ov); P.ov.scrollTop = 0;
    q1("[data-px]", P.ov).onclick = fermer;
    qa("[data-pi]", P.ov).forEach(b => b.onclick = () => avancer(+b.dataset.pi));
    const pp = q1("[data-pp]", P.ov); if(pp) pp.onclick = () => { P.pause = !P.pause; pp.classList.toggle("stop", P.pause); q1("small", pp).textContent = P.pause ? "reprendre" : "pause"; pp.setAttribute("aria-label", P.pause ? "Reprendre" : "Mettre en pause"); if(P.pause) taire(); };
    q1("[data-pc]", P.ov).onchange = e => { v.clo = e.target.checked; save(); if(v.clo) cloche(1); };
    const pv = q1("[data-pv]", P.ov); if(pv) pv.onchange = e => { v.vox = e.target.checked; save(); if(v.vox) parler(s); else taire(); };
    parler(s); cancelAnimationFrame(P.raf); P.raf = requestAnimationFrame(battre);
  }
  function battre(ts){
    if(!P) return; const s = P.S[P.i], dt = P.der ? Math.min(2, (ts - P.der)/1000) : 0; P.der = ts;
    if(!P.pause && s.d){ P.t += dt; const r = Math.max(0, s.d - P.t), sp = q1(".v-g-t span", P.ov); if(sp){ const x = horl(Math.ceil(r)); if(sp.textContent !== x) sp.textContent = x; }
      const b = qa(".v-g-bar i", P.ov)[P.i]; if(b) b.firstElementChild.style.width = Math.min(100, P.t/s.d*100) + "%";
      if(s.br){ const T = s.br.reduce((a, c) => a + c, 0), u = P.t%T; let k = 0, acc = 0; while(u >= acc + s.br[k]){ acc += s.br[k]; k++; } const f = (u - acc)/s.br[k], C = [[30, 30], [170, 30], [170, 170], [30, 170], [30, 30]], x = C[k][0] + (C[k + 1][0] - C[k][0])*f, y = C[k][1] + (C[k + 1][1] - C[k][1])*f, c = q1(".v-br circle", P.ov);
        c.setAttribute("cx", x); c.setAttribute("cy", y); q1(".v-br .p", P.ov).style.strokeDasharray = `${k + f} 4`; q1(".v-br small", P.ov).textContent = Math.floor(u - acc) + 1; if(k !== P.ph){ P.ph = k; q1(".v-br b", P.ov).textContent = PH[k]; try{ if(navigator.vibrate) navigator.vibrate(k === 0 ? 45 : 20); }catch(e){} } }
      if(r <= 0) return avancer(1, true); }
    P.raf = requestAnimationFrame(battre);
  }
  function avancer(k, auto){
    const i = P.i + k; if(i < 0) return; if(i >= P.S.length) return finir(); P.i = i; if(stv().clo && auto) cloche(1); dessiner();
  }
  function finir(){
    cancelAnimationFrame(P.raf); taire(); if(stv().clo) cloche(3); const v = stv(); P.ids.forEach(id => { v.n[id] = (v.n[id] || 0) + 1; }); save();
    const g = P.g, o = P;
    P.ov.innerHTML = `<div class="v-g-in fin"><header><p>${h(P.titre)}</p><button type="button" class="m-rite-x" data-px aria-label="Fermer sans noter">×</button></header>
      <form class="v-g-corps v-trace" autocomplete="off"><h2>C'est fait</h2><label for="v-fin">${g ? g.trace : "Qu'est-ce qui reste de cette séance ?"}</label><textarea id="v-fin" name="tx" rows="3" maxlength="1200" placeholder="Une ligne suffit. « Rien » est une bonne réponse."></textarea>${calme()}
        <button type="submit" class="v-go">Garder dans mon carnet</button></form></div>`;
    const sortir = () => { fermer(); if(g) allerGeste(g.id, "epreuve"); else { vue = {p:"voie"}; _.mView("ecole"); } };
    q1("[data-px]", P.ov).onclick = sortir;
    q1("form", P.ov).onsubmit = e => { e.preventDefault(); const D = new FormData(e.target); noter(g ? g.t : `Séance de ${o.min} minutes`, String(D.get("tx") || "").trim(), +D.get("calme") || 3, g ? g.id : null); sortir(); };
  }
  document.addEventListener("keydown", e => { if(!P) return; if(e.key === "Escape") fermer(); if(/TEXTAREA|INPUT/.test(e.target.tagName)) return; if(e.key === "ArrowRight" && q1("[data-pi]", P.ov)) avancer(1); if(e.key === "ArrowLeft" && q1("[data-pi]", P.ov)) avancer(-1); });

  /* ================================================================
     LA BIBLIOTHÈQUE : les deux livres, puis le château et ses leçons
     ================================================================ */
  EXT.biblioHead = () => `<p class="crumb"><button type="button" class="linkbtn" data-vp="voie">← La voie</button></p>
    <header class="v-tete"><h1>La bibliothèque</h1><p>Pour comprendre d'où viennent les gestes, et creuser ce qui t'attire.</p></header>
    <section class="v-rayon"><h2>Les deux livres</h2>
      <div class="v-livres"><article>${couverture("L'Art magique", "star", "Les sept tomes")}<div><h3>L'Art magique</h3><p>Le cours complet, 361 pages. Un tome par degré de la voie.</p>
        <ol>${LIVRES.map(l => `<li><a href="magie/livres/art-magique-tome-${l.k}.pdf" target="_blank" rel="noopener"><b>${DEG(l.k).r}</b><span>${l.t}<small>${l.x}</small></span></a></li>`).join("")}</ol>
        <p><a class="v-lien" href="magie/livres/art-magique-complet.pdf" target="_blank" rel="noopener">Ouvrir les sept tomes en un seul fichier (10 Mo)</a></p></div></article>
      <article>${couverture("L'Atelier du magicien", "roue", "Hors-série")}<div><h3>L'Atelier du magicien</h3><p>Créer son propre système, pièce par pièce, 46 pages. Il accompagne le septième degré.</p><p><a class="v-lien" href="magie/livres/atelier-du-magicien.pdf" target="_blank" rel="noopener">Ouvrir le livre (1 Mo)</a></p></div></article></div></section>
    <h2 class="v-h2">Les ${K.MODULES.reduce((a, m) => a + m.lecons.length, 0)} leçons du château</h2>
    <p class="v-p">Le cours d'origine est toujours là, avec ta progression. Il ne commande plus rien : on y entre par curiosité. Les quiz sont là pour le plaisir.</p>`;
  EXT.ecole = root => { if(vue.p === "biblio"){ setTimeout(() => { const r = q1("#v-m-ecole"); if(r && vue.p === "biblio") qa("[data-vp]", r).forEach(b => b.onclick = () => { vue = {p:"voie"}; rendre(); window.scrollTo({top:0}); }); }, 0); return false; }
    if(vue.p === "geste") pageGeste(root); else accueil(root); return true; };
  EXT.ecoleMod = () => { vue = {p:"biblio"}; };
  EXT.ecoleReset = () => { vue = {p:"voie"}; };
  EXT.go.geste = id => allerGeste(id);
  EXT.go.voie = () => { vue = {p:"voie"}; _.setEv({}); _.mView("ecole"); };
  EXT.go.seance = () => { vue = {p:"voie"}; _.setEv({}); _.mView("ecole"); const s = q1("#v-seance"); if(s) window.scrollTo({top:s.getBoundingClientRect().top + window.scrollY - 80}); };

  /* ================================================================
     LE GRIMOIRE : une page par geste réussi
     ================================================================ */
  EXT.carnetTabs.unshift({id:"grimoire", label:"Le grimoire", render(){
    const v = stv(), L = DEGRES.flatMap(d => d.g).filter(id => v.ok[id]);
    if(!L.length){ const nx = prochain(); return `<div class="v-grim-vide">${couverture("Grimoire", "star")}<div><h3>Ton livre est encore blanc</h3><p>Chaque geste réussi y écrit une page : ses formules, ses images, et tes propres mots. À la fin, c'est ton livre.</p><button type="button" class="v-go" data-mgo="geste:${nx.id}">Commencer par ${h(nx.t.toLowerCase())}</button></div></div>`; }
    return `<div class="v-grim-t"><p>${L.length} page${L.length > 1 ? "s" : ""} sur 35. Annote-les : c'est ta version qui compte.</p><button type="button" class="linkbtn" data-vprint>Imprimer mon grimoire</button></div>
      <div class="v-grim">${L.map(id => { const g = G[id], tr = _.st().carnet.filter(e => e.voie === id && e.texte).slice(0, 3); return `<article class="v-page">${plaque(g.f, "page")}<div><p class="v-deg">Degré ${DEG(g.d).r}</p><h3>${h(g.t)}</h3><ul>${g.page.map(x => `<li>${x}</li>`).join("")}</ul>
        <label>Mes annotations<textarea data-vnote="${id}" rows="2" maxlength="2000">${h(v.notes[id] || "")}</textarea></label>
        ${tr.length ? `<ol class="v-traces">${tr.map(e => `<li><time>${_.fmt(new Date(e.t), {day:"numeric", month:"short"})}</time><p>${h(e.texte)}</p></li>`).join("")}</ol>` : ""}
        <p class="v-page-f">Acquis le ${_.fmt(new Date(v.ok[id]), {day:"numeric", month:"long", year:"numeric"})}. <button type="button" class="linkbtn" data-mgo="geste:${id}">Refaire</button></p></div></article>`; }).join("")}</div>`; },
    bind(root){ animer(root); const haut = t => { t.style.height = "auto"; t.style.height = t.scrollHeight + 4 + "px"; };
      qa("[data-vnote]", root).forEach(t => { haut(t); t.oninput = () => { haut(t); stv().notes[t.dataset.vnote] = t.value; save(); }; });
      const p = q1("[data-vprint]", root); if(p) p.onclick = () => window.print(); }});
  if(M.active && M.active()) _.renderEcole();
  window.ArcanesVoie = {composer, jouer, G, DEGRES, etat:stv};
})();
