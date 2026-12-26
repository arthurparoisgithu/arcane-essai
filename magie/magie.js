/* ===== Arcanes · Magie : l'interface =====
   Un troisième univers à côté du tarot et de l'astrologie, avec la même logique :
   Le moment (l'heure planétaire), L'atelier (les outils), L'école (huit modules), Histoire, Le carnet.
   On y entre par la pilule Tarot · Astrologie · Magie de l'en-tête. Le calcul du ciel vient du moteur de l'astrologie. */
(() => {
  if(typeof MAGIE_DATA === "undefined" || typeof MAGIE_COURS === "undefined") return;
  const D = MAGIE_DATA, K = MAGIE_COURS, T = D.T, PL = D.PL;
  const AC = typeof ASTRO_CALC !== "undefined" ? ASTRO_CALC : null;
  const q1 = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)];
  const h = s => String(s ?? "").replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  const f1 = n => (+n).toFixed(1);
  const nb = t => String(t ?? "").replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
  const rad = Math.PI/180, DAY = 864e5;
  const gl = (s, cls = "") => `<span class="ag mg ${cls}" aria-hidden="true">${s}${T}</span>`;
  const pg = id => `<span class="ag mg" style="color:${PL[id].hex}" aria-hidden="true">${PL[id].gl}${T}</span>`;
  /* points d'extension : magie-plus.js y branche outils, schémas, rituels, onglets et gloses */
  const EXT = {tools:[], toolRender:{}, toolIcon:{}, vis:{}, moment:[], carnetTabs:[], histTabs:[], marge:null, onGrade:null, afterRite:null, go:{}, ecoleHead:null};
  const ST = {doc:["Documenté","st-doc"], trad:["Tradition","st-trad"], mod:["Lecture moderne","st-mod"]};
  const badge = k => `<span class="m-st ${ST[k][1]}">${ST[k][0]}</span>`;

  /* ---------- mémoire ---------- */
  const STORE = "arcanes.magie.v1";
  const DEF = () => ({vue:"moment", done:[], best:{}, carnet:[], sceaux:[], last:null, signaux:[]});
  const load = () => { try{ const v = JSON.parse(localStorage.getItem(STORE) || "{}"); return Object.assign(DEF(), v && typeof v === "object" ? v : {}); }catch(e){ return DEF(); } };
  let st = load();
  const save = () => { try{ localStorage.setItem(STORE, JSON.stringify(st)); }catch(e){} };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* ---------- les gravures (chargées à la première visite) ---------- */
  const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
  const IMG = k => (window.MAGIE_IMG && window.MAGIE_IMG[k]) || BLANK;
  let imgLoading = false;
  function loadImgs(){
    if(window.MAGIE_IMG || imgLoading) return; imgLoading = true;
    const sc = document.createElement("script"); sc.src = "magie/magie-img.js"; sc.async = true;
    sc.onload = () => { if(active()) qa(".m-view img[data-mimg]").forEach(i => i.src = IMG(i.dataset.mimg)); };
    sc.onerror = () => { imgLoading = false; };
    document.head.appendChild(sc);
  }
  const img = (k, alt = "", cls = "") => `<img class="${cls}" data-mimg="${k}" src="${IMG(k)}" alt="${h(alt)}" loading="lazy" decoding="async">`;
  const CRED = {
    lab:"Heinrich Khunrath, l'oratoire-laboratoire, Amphitheatrum sapientiae aeternae, 1609",
    homme:"L'homme dans le carré, Agrippa, De occulta philosophia, 1533",
    tmercure:"La table de Mercure, Agrippa, Three Books of Occult Philosophy, Londres, 1651",
    pentacles:"Pentacles, Agrippa, Three Books of Occult Philosophy, 1651",
    influences:"Les planètes et les signes versent leur influence sur l'homme, gravure, XVIIe siècle",
    singe:"Le singe de la Nature, Robert Fludd, Utriusque cosmi historia, 1618",
    necessite:"La Nécessité entourée des planètes et des Sirènes, gravure",
    kircher:"Kircher guidé par un ange à travers les sphères, Iter exstaticum, 1660",
    hibou:"La chouette de Khunrath, vers 1600",
    ktitre:"Khunrath, Amphitheatrum sapientiae aeternae, page de titre, 1609",
    monas:"La Monade hiéroglyphique de John Dee, 1564",
    grimoire:"Un philosophe se moque de la magie, gravure, XVIIIe siècle",
    monocorde:"Le monocorde divin, Robert Fludd, Utriusque cosmi historia, 1617-1618",
    geomancie:"Secrets de la géomancie arabique et arbre géomantique, gravure, XVIIIe siècle",
    alchimie:"Le roi rouge dans le vase, d'après le Splendor solis (XVIe siècle), aquarelle de E. A. Ibbs",
    chateau:"Le château de la connaissance, entre la sphère du destin et la roue de la fortune, gravure sur bois, 1556",
    hermes:"Hermès Trismégiste devant ses colonnes, eau-forte de Cook, XVIIIe siècle",
    p_agrippa:"Agrippa, gravure sur bois, 1533", p_dee:"John Dee, gravure, 1658", p_fludd:"Robert Fludd, gravure, 1626", p_khunrath:"Heinrich Khunrath, gravure, 1602"
  };

  /* ---------- le lieu et le ciel (moteur de l'astrologie) ---------- */
  const lieu = () => { try{ return window.ArcanesAstro.state().lieu; }catch(e){ return {nom:"Paris (France)", lat:48.857, lon:2.352, tz:"Europe/Paris"}; } };
  const fmt = (d, o) => { try{ return d.toLocaleString("fr-FR", Object.assign({timeZone:lieu().tz}, o)); }catch(e){ return d.toLocaleString("fr-FR", o); } };
  const HM = {hour:"2-digit", minute:"2-digit"};
  const wdOf = d => { try{ return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(new Intl.DateTimeFormat("en-US", {timeZone:lieu().tz, weekday:"short"}).format(d)); }catch(e){ return d.getDay(); } };
  /* les 24 heures planétaires du « jour planétaire » (du lever au lever suivant) qui contient la date */
  function hoursOf(date){
    const A = window.Astronomy; if(!A) return null;
    try{
      const L = lieu(), obs = new A.Observer(L.lat, L.lon, 0);
      let rise = A.SearchRiseSet(A.Body.Sun, obs, +1, new Date(date.getTime() - 1.6*DAY), 2); if(!rise) return null;
      for(let i = 0; i < 4; i++){ const n = A.SearchRiseSet(A.Body.Sun, obs, +1, new Date(rise.date.getTime() + 3600000), 2); if(!n || n.date > date) break; rise = n; }
      const set = A.SearchRiseSet(A.Body.Sun, obs, -1, rise.date, 1), next = set && A.SearchRiseSet(A.Body.Sun, obs, +1, set.date, 1);
      if(!set || !next) return null;
      const day = D.WEEK[wdOf(rise.date)], c0 = D.CHALD.indexOf(day), dl = (set.date - rise.date)/12, nl = (next.date - set.date)/12;
      const hours = [];
      for(let i = 0; i < 24; i++){ const s = i < 12 ? rise.date.getTime() + i*dl : set.date.getTime() + (i - 12)*nl, e = s + (i < 12 ? dl : nl);
        hours.push({i, start:new Date(s), end:new Date(e), pl:D.CHALD[(c0 + i) % 7], jour:i < 12}); }
      const cur = hours.findIndex(x => date >= x.start && date < x.end);
      return {day, rise:rise.date, set:set.date, next:next.date, hours, cur};
    }catch(e){ return null; }
  }
  const PHASES = ["Nouvelle Lune","Premier croissant","Premier quartier","Lune gibbeuse croissante","Pleine Lune","Lune gibbeuse décroissante","Dernier quartier","Dernier croissant"];
  function moon(date){
    if(!AC) return null;
    try{ const m = AC.moonInfo(date), lon = AC.lonOf("lune", date), k = AC.si(lon); return {phase:m.phase, ill:m.ill, nom:PHASES[m.idx % 8], croit:m.phase < 180, signe:AC.SG[k], k, next:(AC.lunations(date, 1) || [])[0]}; }catch(e){ return null; }
  }
  const PID = {saturne:"saturne", jupiter:"jupiter", mars:"mars", soleil:"soleil", venus:"venus", mercure:"mercure", lune:"lune"};
  function etat(pid, date, diurne){
    const p = AC.posOf(pid, date), dg = AC.dignities(pid, p.lon, diurne).list, k = AC.si(p.lon);
    return {lon:p.lon, retro:p.retro, signe:AC.SG[k], fort:dg.includes("domicile") || dg.includes("exaltation"), faible:dg.includes("exil") || dg.includes("chute"), dg};
  }

  /* ================================================================
     LES DESSINS
     ================================================================ */
  /* l'heptagramme de la semaine : les sept planètes dans l'ordre chaldéen, reliées de trois en trois */
  const HPOS = i => { const a = (-90 + i*360/7)*rad; return [Math.cos(a), Math.sin(a)]; };
  function heptaSVG(o = {}){
    const R = o.R || 112, cls = o.cls || "";
    const P = id => { const [x, y] = HPOS(D.CHALD.indexOf(id)); return [x*R, y*R]; };
    let s = `<svg class="m-hepta ${cls}" viewBox="${o.ring ? "-160 -160 320 320" : "-176 -160 352 320"}" role="img" aria-label="${h(o.label || "L'heptagramme des jours et des heures")}">`;
    if(o.ring){ // les 24 heures du jour planétaire
      const H = o.ring.hours, total = o.ring.next - o.ring.rise, a = t => -90 + (t - o.ring.rise)/total*360;
      const arc = (a0, a1, r0, r1) => { const p = (aa, r) => [r*Math.cos(aa*rad), r*Math.sin(aa*rad)], [x0, y0] = p(a0, r1), [x1, y1] = p(a1, r1), [x2, y2] = p(a1, r0), [x3, y3] = p(a0, r0), big = a1 - a0 > 180 ? 1 : 0;
        return `M${f1(x0)} ${f1(y0)}A${r1} ${r1} 0 ${big} 1 ${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}A${r0} ${r0} 0 ${big} 0 ${f1(x3)} ${f1(y3)}Z`; };
      H.forEach((x, i) => { const a0 = a(x.start), a1 = a(x.end) - .6, on = i === o.ring.cur, sl = o.sel === "h" + i;
        s += o.tap ? `<g class="m-hrg${sl ? " sel" : ""}" data-mhr="${i}" role="button" tabindex="0" aria-label="Heure ${x.jour ? i + 1 : i - 11} ${x.jour ? "du jour" : "de la nuit"}, ${PL[x.pl].nom}, ${fmt(x.start, HM)}"><path d="${arc(a0 - .3, a1 + .3, 132, 160)}" class="m-hr-hit"/><path d="${arc(a0, a1, sl ? 138 : 140, sl ? 156 : 152)}" class="m-hr${x.jour ? " j" : " n"}${on ? " on" : ""}${sl ? " sel" : ""}" style="${on || sl ? `fill:${PL[x.pl].hex}` : ""}"/></g>`
          : `<path d="${arc(a0, a1, 140, 152)}" class="m-hr${x.jour ? " j" : " n"}${on ? " on" : ""}" style="${on ? `fill:${PL[x.pl].hex}` : ""}"><title>${PL[x.pl].nom}</title></path>`; });
      const pr = (o.now - o.ring.rise)/total, na = (-90 + pr*360)*rad;
      s += `<line x1="${f1(Math.cos(na)*134)}" y1="${f1(Math.sin(na)*134)}" x2="${f1(Math.cos(na)*158)}" y2="${f1(Math.sin(na)*158)}" class="m-now"/>`;
      const sa = a(o.ring.set)*rad; s += `<circle cx="${f1(Math.cos(sa)*146)}" cy="${f1(Math.sin(sa)*146)}" r="2.6" class="m-sunset"/>`;
    }
    s += `<circle r="${R + 18}" class="m-h-out"/><circle r="${R - 22}" class="m-h-in"/>`;
    const order = [0, 3, 6, 2, 5, 1, 4];
    let d = "";
    order.forEach((ci, k) => { const [x, y] = HPOS(ci); d += (k ? "L" : "M") + f1(x*R) + " " + f1(y*R); });
    s += `<path d="${d}Z" class="m-h-star"/>`;
    if(o.drawn){ // les jours déjà parcourus dans le schéma
      let dd = ""; o.drawn.forEach((id, k) => { const [x, y] = P(id); dd += (k ? "L" : "M") + f1(x) + " " + f1(y); });
      s += `<path d="${dd}" class="m-h-walk"/>`;
    }
    if(o.hourStep != null){ // la boucle des heures
      const [x0, y0] = P(o.hourFrom), [x1, y1] = P(o.hourPl);
      s += `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" class="m-h-hop"/>`;
    }
    if(o.sel){ // le rayon qui relie le centre à ce qu'on a touché
      let tx, ty, col;
      if(o.sel[0] === "h" && o.ring){ const x = o.ring.hours[+o.sel.slice(1)]; if(x){ const total = o.ring.next - o.ring.rise, mid = (-90 + ((x.start - o.ring.rise) + (x.end - x.start)/2)/total*360)*rad; tx = Math.cos(mid)*136; ty = Math.sin(mid)*136; col = PL[x.pl].hex; } }
      else if(PL[o.sel]){ [tx, ty] = P(o.sel); const L = Math.hypot(tx, ty); tx *= (L - 20)/L; ty *= (L - 20)/L; col = PL[o.sel].hex; }
      if(tx != null) s += `<line x1="0" y1="0" x2="${f1(tx)}" y2="${f1(ty)}" class="m-h-ray" style="stroke:${col}" pathLength="1"/>`;
    }
    D.CHALD.forEach(id => { const [x, y] = P(id), p = PL[id], isDay = o.day === id, isHour = o.hour === id;
      s += `<g class="m-h-node${isDay ? " day" : ""}${isHour ? " hour" : ""}${o.sel === id ? " sel" : ""}" ${o.tap ? "data-mnode" : "data-mpl"}="${id}" role="button" tabindex="0" aria-label="${p.nom}"${o.tap ? ` aria-pressed="${o.sel === id}"` : ""}>
        <circle cx="${f1(x)}" cy="${f1(y)}" r="19" class="m-h-disc" style="${isHour ? `fill:${p.hex};stroke:${p.hex}` : ""}"/>
        <text x="${f1(x)}" y="${f1(y + 1)}" class="m-h-gl" style="${isHour ? "fill:#fff" : `fill:${p.hex}`}">${p.gl}${T}</text>
        ${o.labels !== false ? `<text x="${f1(x*1.36)}" y="${f1(y*1.36 + 1)}" class="m-h-lab">${o.dayNames ? cap(p.jour) : p.nom}</text>` : ""}</g>`; });
    if(o.center) s += o.center;
    return s + `</svg>`;
  }

  /* le carré magique, et le tracé d'un sceau */
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/Œ/g, "OE").replace(/Æ/g, "AE");
  const digits = v => String(v).split("").reduce((a, b) => a + +b, 0);
  function sceauNums(mot, n){
    const max = n*n, out = [];
    norm(mot).replace(/[^A-Z]/g, "").split("").forEach(c => { let v = c.charCodeAt(0) - 64; while(v > max) v = digits(v); out.push({c, v}); });
    return out;
  }
  function kameaSVG(pid, o = {}){
    const M = D.KAMEAS[pid], n = M.length, S = 300, c = S/n, fs = Math.min(30, c*.42);
    const pos = {}; M.forEach((row, i) => row.forEach((v, j) => pos[v] = [j*c + c/2, i*c + c/2]));
    let s = `<svg class="m-kamea${o.cls ? " " + o.cls : ""}" viewBox="-6 -6 ${S + 12} ${S + 12}" role="img" aria-label="${h(o.label || "Carré de " + PL[pid].nom)}">`;
    s += `<rect x="-4" y="-4" width="${S + 8}" height="${S + 8}" class="m-k-frame"/>`;
    M.forEach((row, i) => row.forEach((v, j) => { const hl = o.hl && o.hl(i, j);
      s += `<rect x="${f1(j*c)}" y="${f1(i*c)}" width="${f1(c)}" height="${f1(c)}" class="m-k-cell${hl ? " hl" : ""}" data-kc="${i},${j}"/>`;
      s += `<text x="${f1(j*c + c/2)}" y="${f1(i*c + c/2 + 1)}" class="m-k-num${hl ? " hl" : ""}" style="font-size:${f1(fs)}px">${v}</text>`; }));
    if(o.path && o.path.length){
      const pts = []; o.path.forEach(x => { const p = pos[x.v]; if(!pts.length || pts[pts.length-1].v !== x.v) pts.push({v:x.v, p, rep:1}); else pts[pts.length-1].rep++; });
      const d = pts.map((x, k) => (k ? "L" : "M") + f1(x.p[0]) + " " + f1(x.p[1])).join("");
      s += `<path d="${d}" class="m-k-path"${o.anim ? ` pathLength="1"` : ""}/>`;
      const [sx, sy] = pts[0].p; s += `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(c*.16)}" class="m-k-start"/>`;
      pts.forEach(x => { if(x.rep > 1) s += `<circle cx="${f1(x.p[0] + c*.18)}" cy="${f1(x.p[1] - c*.18)}" r="${f1(c*.09)}" class="m-k-rep"/>`; });
      const last = pts[pts.length-1].p, prev = pts.length > 1 ? pts[pts.length-2].p : [last[0] - 1, last[1]];
      let dx = last[0] - prev[0], dy = last[1] - prev[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      const bl = c*.22; s += `<line x1="${f1(last[0] - dy*bl)}" y1="${f1(last[1] + dx*bl)}" x2="${f1(last[0] + dy*bl)}" y2="${f1(last[1] - dx*bl)}" class="m-k-end"/>`;
    }
    return s + `</svg>`;
  }
  /* le sceau seul (pour le carnet) */
  function sceauSeul(pid, mot){
    return kameaSVG(pid, {path:sceauNums(mot, D.KAMEAS[pid].length), cls:"seul"});
  }

  /* les sigils à la manière de Spare : des lettres superposées */
  const LETTRES = {
    A:[[[0,14],[5,0],[10,14]],[[2.5,8],[7.5,8]]], B:[[[0,0],[0,14]],[[0,0],[6,0],[8.5,1.8],[8.5,5],[6,7],[0,7]],[[6,7],[9,9],[9,12.2],[6.5,14],[0,14]]],
    C:[[[10,2],[7,0],[3,0],[0,3],[0,11],[3,14],[7,14],[10,12]]], D:[[[0,0],[0,14]],[[0,0],[5,0],[10,4],[10,10],[5,14],[0,14]]],
    E:[[[10,0],[0,0],[0,14],[10,14]],[[0,7],[7,7]]], F:[[[10,0],[0,0],[0,14]],[[0,7],[7,7]]],
    G:[[[10,2],[7,0],[3,0],[0,3],[0,11],[3,14],[7,14],[10,11],[10,8],[6,8]]], H:[[[0,0],[0,14]],[[10,0],[10,14]],[[0,7],[10,7]]],
    I:[[[5,0],[5,14]],[[2,0],[8,0]],[[2,14],[8,14]]], J:[[[8,0],[8,11],[5,14],[2,14],[0,11]]],
    K:[[[0,0],[0,14]],[[10,0],[0,8]],[[3,6],[10,14]]], L:[[[0,0],[0,14],[10,14]]], M:[[[0,14],[0,0],[5,8],[10,0],[10,14]]],
    N:[[[0,14],[0,0],[10,14],[10,0]]], O:[[[5,0],[8.5,1.4],[10,5],[10,9],[8.5,12.6],[5,14],[1.5,12.6],[0,9],[0,5],[1.5,1.4],[5,0]]],
    P:[[[0,14],[0,0],[7,0],[10,2.5],[10,5],[7,7.5],[0,7.5]]], Q:[[[5,0],[8.5,1.4],[10,5],[10,9],[8.5,12.6],[5,14],[1.5,12.6],[0,9],[0,5],[1.5,1.4],[5,0]],[[6,10],[10,14]]],
    R:[[[0,14],[0,0],[7,0],[10,2.5],[10,5],[7,7.5],[0,7.5]],[[5,7.5],[10,14]]], S:[[[10,1.5],[7,0],[3,0],[0,2.5],[0,5],[3,6.8],[7,7.2],[10,9],[10,11.5],[7,14],[3,14],[0,12.5]]],
    T:[[[0,0],[10,0]],[[5,0],[5,14]]], U:[[[0,0],[0,10],[3,14],[7,14],[10,10],[10,0]]], V:[[[0,0],[5,14],[10,0]]],
    W:[[[0,0],[2.5,14],[5,5],[7.5,14],[10,0]]], X:[[[0,0],[10,14]],[[10,0],[0,14]]], Y:[[[0,0],[5,7],[10,0]],[[5,7],[5,14]]], Z:[[[0,0],[10,0],[0,14],[10,14]]]
  };
  const VOY = new Set(["A","E","I","O","U","Y"]);
  function spareLetters(phrase, sansVoyelles){
    const all = norm(phrase).replace(/[^A-Z]/g, "").split(""), seen = new Set(), keep = [], marks = [];
    all.forEach(c => { const drop = seen.has(c) || (sansVoyelles && VOY.has(c)); marks.push({c, drop}); if(!drop){ keep.push(c); } seen.add(c); });
    return {all, marks, keep};
  }
  const rnd = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function sigilSVG(letters, variation = 0, o = {}){
    if(!o.old && window.MagieSigil) return window.MagieSigil.svg({pieces:window.MagieSigil.auto(letters, variation), style:"plume", sym:"aucune", frame:o.cercle === false ? "aucun" : "cercle", dots:true}, o);
    const r = rnd(7919*(variation + 1) + letters.join("").length*131 + letters.join("").charCodeAt(0));
    const ROT = variation ? [0, 0, 45, -45, 90, -90, 180] : [0, 0, 0, 90, -90];
    const segs = [];
    letters.forEach((c, i) => {
      const L = LETTRES[c]; if(!L) return;
      const mx = r() < .5 ? -1 : 1, sc = .5 + r()*.45, rot = ROT[Math.floor(r()*ROT.length)]*rad;
      const ox = (r() - .5)*(i ? 9 : 0), oy = (r() - .5)*(i ? 9 : 0);
      L.forEach(pl => { segs.push(pl.map(([x, y]) => { let X = (x - 5)*mx*sc, Y = (y - 7)*sc;
        const xx = X*Math.cos(rot) - Y*Math.sin(rot), yy = X*Math.sin(rot) + Y*Math.cos(rot);
        return [xx + ox, yy + oy]; })); });
    });
    // recentrer et mettre à l'échelle dans le cercle
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    segs.forEach(pl => pl.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }));
    const k = segs.length ? 132/Math.max(x1 - x0, y1 - y0, 1) : 1, cx = (x0 + x1)/2, cy = (y0 + y1)/2;
    segs.forEach(pl => pl.forEach(p => { p[0] = (p[0] - cx)*k; p[1] = (p[1] - cy)*k; }));
    // supprimer les traits en double (les lettres qui partagent une même barre)
    const key = pl => pl.map(([x, y]) => Math.round(x/5) + ":" + Math.round(y/5)).join("|"), seen = new Set(), uniq = [];
    segs.forEach(pl => { const k1 = key(pl), k2 = key([...pl].reverse()); if(seen.has(k1) || seen.has(k2)) return; seen.add(k1); uniq.push(pl); });
    const d = uniq.map(pl => pl.map(([x, y], k) => (k ? "L" : "M") + f1(x) + " " + f1(y)).join("")).join("");
    const ends = uniq.length ? [uniq[0][0], uniq[uniq.length-1][uniq[uniq.length-1].length-1]] : [];
    let s = `<svg class="m-sigil${o.cls ? " " + o.cls : ""}" viewBox="-110 -110 220 220" role="img" aria-label="Un sigil">`;
    if(o.cercle !== false) s += `<circle r="104" class="m-sg-ring"/><circle r="98" class="m-sg-ring2"/>`;
    s += `<path d="${d}" class="m-sg-path"${o.anim ? ` pathLength="1"` : ""}/>`;
    if(ends.length) s += `<circle cx="${f1(ends[0][0])}" cy="${f1(ends[0][1])}" r="4" class="m-sg-dot"/><circle cx="${f1(ends[1][0])}" cy="${f1(ends[1][1])}" r="2.6" class="m-sg-dot"/>`;
    return s + `</svg>`;
  }

  /* l'Arbre de vie */
  const SEP = Object.fromEntries(D.SEPHIROTH.map(s => [s.n, s]));
  function treeSVG(o = {}){
    const mode = o.mode || "lettres";
    const KAB = window.MAGIE_KAB, CQ = KAB && o.lect ? KAB.CALQUES[o.lect] || {} : {};
    let s = `<svg class="m-tree${CQ.flash ? " flash" : ""}${o.lect ? " lect" : ""}" viewBox="${o.lect ? "0 -20 300 562" : "0 0 300 540"}" role="img" aria-label="L'Arbre de vie, ses dix sephiroth et ses vingt-deux sentiers">`;
    s += `<g class="m-t-pillars"><line x1="50" y1="70" x2="50" y2="400"/><line x1="250" y1="70" x2="250" y2="400"/><line x1="150" y1="20" x2="150" y2="525"/></g>`;
    if(o.lect){ s += `<g class="m-t-lect" pointer-events="none">`;
      if(CQ.g) CQ.g.forEach((g, i) => { const x0 = SEP[g.s[0]].x, ys = g.s.map(n => SEP[n].y), y0 = Math.min(...ys) - 32, y1 = Math.max(...ys) + 32;
        s += `<rect x="${x0 - 33}" y="${y0}" width="66" height="${y1 - y0}" rx="33" fill="${g.c}" opacity=".24"/><text x="${x0}" y="${i === 2 ? -6 : y0 - 7}" class="m-t-lab">${["Miséricorde","Rigueur","Équilibre"][i]}</text>`; });
      if(CQ.tri) CQ.tri.forEach((t, i) => { const P = t.slice(0, 3).map(n => SEP[n]);
        s += `<polygon points="${P.map(q => q.x + "," + q.y).join(" ")}" fill="${t[3]}" opacity=".3" stroke="${t[3]}" stroke-width="1.5"/><text x="4" y="${[60, 262, 420][i]}" class="m-t-lab s">${["triade céleste","triade morale","triade astrale"][i]}</text>`; });
      if(CQ.bandes) CQ.bandes.forEach(bd => { s += `<rect x="2" y="${bd[0]}" width="296" height="${bd[1] - bd[0] - 3}" rx="8" fill="${bd[3]}" opacity=".2"/><text x="9" y="${bd[0] + 12}" class="m-t-lab s">${bd[2]}</text>`; });
      if(CQ.voiles){ const wav = (y) => { let d = `M6 ${y}`; for(let x = 6; x < 294; x += 16) d += ` q4 -5 8 0 t8 0`; return d; };
        s += `<path d="${wav(155)}" class="m-t-voile"/><text x="294" y="147" class="m-t-lab e">l'Abîme</text><path d="${wav(322)}" class="m-t-voile v2"/><text x="294" y="314" class="m-t-lab e">voile de Paroketh</text>`;
        [30, 38, 46].forEach(r => { s += `<path d="M${150 - r} 42 A${r} ${r} 0 0 1 ${150 + r} 42" class="m-t-ain"/>`; });
        s += `<text x="150" y="-10" class="m-t-lab">Ain · Ain Soph · Ain Soph Aur</text>`; }
      s += `</g>`; }
    D.PATHS.forEach(p => { const a = SEP[p.a], b = SEP[p.b], on = o.path === p.n;
      s += `<g class="m-t-path${on ? " on" : ""}" data-mpath="${p.n}" role="button" tabindex="0" aria-label="Sentier ${p.n}, ${p.lettre}, ${p.lameNom}">
        <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="m-t-hit"/><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="m-t-line ${p.type}"/></g>`; });
    D.PATHS.forEach(p => { const a = SEP[p.a], b = SEP[p.b]; let t = .5;
      if(p.n === 13) t = .62; if(p.n === 25) t = .45; if(p.n === 32) t = .56;
      const x = a.x + (b.x - a.x)*t, y = a.y + (b.y - a.y)*t;
      const lab = mode === "lettres" ? `<text x="${f1(x)}" y="${f1(y + 1)}" class="m-t-heb">${p.heb}</text>` : mode === "lames" ? `<text x="${f1(x)}" y="${f1(y + 1)}" class="m-t-num">${p.num}</text>` : `<text x="${f1(x)}" y="${f1(y + 1)}" class="m-t-num">${p.n}</text>`;
      s += `<g class="m-t-tag" data-mpath="${p.n}" pointer-events="none"><circle cx="${f1(x)}" cy="${f1(y)}" r="9.5" class="m-t-tagbg"/>${lab}</g>`; });
    s += `<g class="m-t-daathg" data-mdaath role="button" tabindex="0" aria-label="Daath, la Connaissance"><circle cx="150" cy="155" r="18" class="m-t-daath" pointer-events="all"/><text x="150" y="158" class="m-t-dname">Daath</text></g>`;
    s += `<path class="m-t-flash" d="M150 42 L250 98 L50 98 L250 212 L50 212 L150 270 L250 370 L50 370 L150 430 L150 500" pathLength="1"/>`;
    D.SEPHIROTH.forEach(x => { const on = o.sep === x.n;
      let fill = `fill="${x.hex}"`;
      s += `<g class="m-t-sep${on ? " on" : ""}" data-msep="${x.n}" role="button" tabindex="0" aria-label="${x.nom}, ${x.sens}">`;
      if(x.hex === "quart"){ s += `<g class="m-t-quart"><path d="M${x.x} ${x.y}L${x.x - 16} ${x.y - 16}A22.6 22.6 0 0 1 ${x.x + 16} ${x.y - 16}Z" fill="#c9b037"/><path d="M${x.x} ${x.y}L${x.x + 16} ${x.y - 16}A22.6 22.6 0 0 1 ${x.x + 16} ${x.y + 16}Z" fill="#6b7a2e"/><path d="M${x.x} ${x.y}L${x.x + 16} ${x.y + 16}A22.6 22.6 0 0 1 ${x.x - 16} ${x.y + 16}Z" fill="#1c1a17"/><path d="M${x.x} ${x.y}L${x.x - 16} ${x.y + 16}A22.6 22.6 0 0 1 ${x.x - 16} ${x.y - 16}Z" fill="#8a4b2a"/></g><circle cx="${x.x}" cy="${x.y}" r="22.6" class="m-t-disc ring"/>`; fill = ""; }
      else s += `<circle cx="${x.x}" cy="${x.y}" r="22.6" class="m-t-disc" ${fill}/>`;
      s += `<text x="${x.x}" y="${x.y - 3}" class="m-t-n" fill="${x.txt}">${x.n}</text><text x="${x.x}" y="${x.y + 9}" class="m-t-sheb" fill="${x.txt}">${x.heb}</text>`;
      s += `<text x="${x.x + (x.n === 9 ? 46 : 0)}" y="${x.y + (x.n === 10 ? 36 : x.n === 9 ? 31 : 35)}" class="m-t-name${x.n === 9 ? " halo" : ""}">${x.nom}</text></g>`; });
    if(CQ.serpent){ const P = [SEP[10]]; for(let n = 32; n >= 11; n--){ const pp = D.PATHS.find(x => x.n === n); P.push({x:(SEP[pp.a].x + SEP[pp.b].x)/2, y:(SEP[pp.a].y + SEP[pp.b].y)/2}); } P.push(SEP[1]);
      let d = `M${P[0].x} ${P[0].y}`; for(let i = 1; i < P.length - 1; i++){ const mx = (P[i].x + P[i + 1].x)/2, my = (P[i].y + P[i + 1].y)/2; d += ` Q${f1(P[i].x)} ${f1(P[i].y)} ${f1(mx)} ${f1(my)}`; } d += ` L${P[P.length - 1].x} ${P[P.length - 1].y}`;
      s += `<g pointer-events="none"><line x1="150" y1="500" x2="150" y2="42" class="m-t-fleche"/><path d="${d}" class="m-t-serpent" pathLength="1"/></g>`; }
    return s + `</svg>`;
  }

  /* la boussole des éléments (vue de dessus, l'est en haut) */
  function boussoleSVG(cur){
    let s = `<svg class="m-bous" viewBox="-150 -150 300 300" role="img" aria-label="Les quatre quartiers du cercle">`;
    s += `<circle r="140" class="m-b-out"/>`;
    const pos = {air:-90, feu:0, eau:90, terre:180};
    D.ELEMENTS.forEach(e => { const a0 = (pos[e.id] - 45)*rad, a1 = (pos[e.id] + 45)*rad, on = cur === e.id;
      const p = (a, r) => `${f1(Math.cos(a)*r)} ${f1(Math.sin(a)*r)}`;
      s += `<g class="m-b-q${on ? " on" : ""}" data-mel="${e.id}" role="button" tabindex="0" aria-label="${e.dir} : ${e.nom}">
        <path d="M${p(a0, 46)}A46 46 0 0 1 ${p(a1, 46)}L${p(a1, 132)}A132 132 0 0 0 ${p(a0, 132)}Z" style="fill:${e.hex}" class="m-b-wedge"/>
        <text x="${f1(Math.cos(pos[e.id]*rad)*96)}" y="${f1(Math.sin(pos[e.id]*rad)*96 - 7)}" class="m-b-dir">${e.dir.toUpperCase()}</text>
        <text x="${f1(Math.cos(pos[e.id]*rad)*96)}" y="${f1(Math.sin(pos[e.id]*rad)*96 + 11)}" class="m-b-el">${e.nom}</text></g>`; });
    s += `<circle r="44" class="m-b-core"/><path d="M0 -30 L7 -6 L0 -12 L-7 -6Z" class="m-b-arrow"/><text y="16" class="m-b-you">toi</text>`;
    return s + `</svg>`;
  }

  /* le pentagramme, tracé pour bannir ou invoquer (de la Terre) */
  const PENT = (() => { const p = k => { const a = (-90 + k*72)*rad; return [Math.cos(a)*90, Math.sin(a)*90]; }; return {top:p(0), ur:p(1), lr:p(2), ll:p(3), ul:p(4)}; })();
  function pentaSVG(kind, o = {}){
    const ord = kind === "invoquer" ? ["top","ll","ur","ul","lr","top"] : ["ll","top","lr","ul","ur","ll"];
    const d = ord.map((k, i) => (i ? "L" : "M") + f1(PENT[k][0]) + " " + f1(PENT[k][1])).join("");
    const [sx, sy] = PENT[ord[0]], [nx, ny] = PENT[ord[1]];
    const ax = sx + (nx - sx)*.32, ay = sy + (ny - sy)*.32, ang = Math.atan2(ny - sy, nx - sx)/rad;
    return `<svg class="m-penta${o.cls ? " " + o.cls : ""}" viewBox="-120 -120 240 240" role="img" aria-label="Pentagramme ${kind === "invoquer" ? "d'invocation" : "de bannissement"}">
      <circle r="108" class="m-p-ring"/><path d="${d}" class="m-p-ghost"/><path d="${d}" class="m-p-path" pathLength="1"/>
      <circle cx="${f1(sx)}" cy="${f1(sy)}" r="7" class="m-p-start"/><path d="M-7 -6 L7 0 L-7 6Z" transform="translate(${f1(ax)} ${f1(ay)}) rotate(${f1(ang)})" class="m-p-arrow"/></svg>`;
  }

  /* le corps et les cinq centres du Pilier du milieu */
  const PILIER = [
    {y:20, nom:"Kether", lieu:"au-dessus de la tête", dit:"Eheieh", c:"#f6f1e2"},
    {y:92, nom:"Daath", lieu:"à la gorge", dit:"YHVH Elohim", c:"#a99bc4"},
    {y:150, nom:"Tiphareth", lieu:"au cœur", dit:"YHVH Eloah ve-Daath", c:"#e2b04a"},
    {y:228, nom:"Yesod", lieu:"au bas-ventre", dit:"Shaddai El Chai", c:"#8a64b8"},
    {y:330, nom:"Malkuth", lieu:"sous les pieds", dit:"Adonai ha-Aretz", c:"#8a4b2a"}
  ];
  function corpsSVG(k, o = {}){
    let s = `<svg class="m-corps${o.cls ? " " + o.cls : ""}${k === 6 ? " circule" : ""}" viewBox="-90 -10 180 360" role="img" aria-label="Le Pilier du milieu">`;
    s += `<path class="m-c-body" d="M0 34 C-16 34 -22 46 -22 58 C-22 72 -14 82 0 82 C14 82 22 72 22 58 C22 46 16 34 0 34Z M-14 86 C-44 90 -54 104 -56 132 L-60 214 C-60 222 -48 222 -47 214 L-40 140 L-34 214 L-38 318 C-38 328 -22 328 -22 318 L-8 226 L0 226 L8 226 L22 318 C22 328 38 328 38 318 L34 214 L40 140 L47 214 C48 222 60 222 60 214 L56 132 C54 104 44 90 14 86Z"/>`;
    if(k >= 5) s += `<line x1="0" y1="20" x2="0" y2="330" class="m-c-beam"/>`;
    if(k === 6) s += `<path class="m-c-flow" d="M0 330 C-70 300 -74 60 0 20 C74 60 70 300 0 330" pathLength="1"/>`;
    PILIER.forEach((c, i) => { const on = k >= i;
      s += `<circle cx="0" cy="${c.y}" r="${i === 0 ? 15 : 12}" class="m-c-sph${on ? " on" : ""}" style="${on ? `fill:${c.c}` : ""}"/>`;
      if(o.labels) s += `<text x="${i % 2 ? -26 : 26}" y="${c.y + 4}" class="m-c-lab" text-anchor="${i % 2 ? "end" : "start"}">${c.nom}</text>`; });
    return s + `</svg>`;
  }

  /* une silhouette debout, pour la Croix kabbalistique */
  function croixSVG(k){
    const pts = [[0,30],[0,150],[34,104],[-34,104],[0,122]];
    let s = `<svg class="m-croix" viewBox="-100 -10 200 280" role="img" aria-label="La Croix kabbalistique">`;
    s += `<path class="m-c-body" d="M0 8 C-15 8 -21 20 -21 32 C-21 46 -13 56 0 56 C13 56 21 46 21 32 C21 20 15 8 0 8Z M-13 60 C-44 64 -52 78 -54 104 L-58 186 C-58 194 -46 194 -45 186 L-38 112 L-32 186 L-36 262 C-36 270 -20 270 -20 262 L-7 196 L7 196 L20 262 C20 270 36 270 36 262 L32 186 L38 112 L45 186 C46 194 58 194 58 186 L54 104 C52 78 44 64 13 60Z"/>`;
    s += `<circle cx="0" cy="-2" r="11" class="m-c-sph on" style="fill:#fffaf0"/>`;
    if(k >= 1) s += `<line x1="0" y1="-2" x2="0" y2="270" class="m-c-beam"/>`;
    if(k >= 3) s += `<line x1="-80" y1="104" x2="80" y2="104" class="m-c-beam"/>`;
    else if(k >= 2) s += `<line x1="0" y1="104" x2="80" y2="104" class="m-c-beam"/>`;
    pts.forEach((p, i) => { if(i <= k) s += `<circle cx="${p[0]}" cy="${p[1]}" r="${i === k ? 7 : 4.5}" class="m-c-pt${i === k ? " on" : ""}"/>`; });
    return s + `</svg>`;
  }

  /* les quartiers du rituel, vus de dessus */
  function cercleRitSVG(k, mode){
    const dirs = [["E",-90,"#c9a227","Raphaël"],["S",0,"#b5361f","Michaël"],["O",90,"#2b5fa0","Gabriel"],["N",180,"#4f6b3a","Auriel"]];
    let s = `<svg class="m-rcercle" viewBox="-150 -150 300 300" role="img" aria-label="Le cercle et les quatre quartiers">`;
    const done = mode === "cercle" || mode === "anges" || mode === "etoile" ? 4 : k + 1;
    if(done >= 1){ const end = mode === "cercle" || mode === "anges" || mode === "etoile" ? 359.9 : k*90; const a0 = -90*rad, a1 = (-90 + end)*rad;
      if(end > 0) s += `<path d="M${f1(Math.cos(a0)*100)} ${f1(Math.sin(a0)*100)}A100 100 0 ${end > 180 ? 1 : 0} 1 ${f1(Math.cos(a1)*100)} ${f1(Math.sin(a1)*100)}" class="m-r-arc"/>`; }
    s += `<circle r="100" class="m-r-guide"/>`;
    dirs.forEach(([l, a, col, ange], i) => { const x = Math.cos(a*rad)*100, y = Math.sin(a*rad)*100, on = i < done, cur = mode === "penta" && i === k;
      if(on){ const P = ["ll","top","lr","ul","ur","ll"].map(p => `${f1(x + PENT[p][0]*.2)} ${f1(y + PENT[p][1]*.2)}`); s += `<path d="M${P.join("L")}" class="m-r-pent${cur ? " cur" : ""}"/>`; }
      s += `<text x="${f1(Math.cos(a*rad)*132)}" y="${f1(Math.sin(a*rad)*132 + 4)}" class="m-r-dir${cur ? " cur" : ""}">${l}</text>`;
      if(mode === "anges") s += `<circle cx="${f1(Math.cos(a*rad)*62)}" cy="${f1(Math.sin(a*rad)*62)}" r="15" style="fill:${col}" class="m-r-ange"/><text x="${f1(Math.cos(a*rad)*62)}" y="${f1(Math.sin(a*rad)*62 + 30)}" class="m-r-alab">${ange}</text>`; });
    if(mode === "etoile") s += `<path d="M0 -26 L22.5 13 L-22.5 13Z M0 26 L22.5 -13 L-22.5 -13Z" class="m-r-hex"/>`;
    s += `<circle r="5" class="m-r-you"/>`;
    return s + `</svg>`;
  }

  /* ================================================================
     LA FEUILLE DU BAS
     ================================================================ */
  function sheet(html){
    const sh = document.getElementById("sheet"); if(!sh) return;
    sh.querySelector(".sheet-body").innerHTML = `<div class="m-sheet">${html}</div>`;
    sh.hidden = false; document.body.classList.add("locked");
    const p = sh.querySelector(".sheet-panel"); if(p) p.scrollTop = 0;
    bindLinks(sh);
  }
  const close = () => { if(typeof closeSheet === "function") closeSheet(); else { const sh = document.getElementById("sheet"); if(sh) sh.hidden = true; document.body.classList.remove("locked"); } };
  function planetSheet(id){
    const p = PL[id], now = new Date(), H = hoursOf(now);
    const nexts = H ? H.hours.filter(x => x.pl === id && x.end > now).slice(0, 3) : [];
    sheet(`<p class="eyebrow">Planète · ${cap(p.jour)}</p><h2><span class="ag mg big" style="color:${p.hex}">${p.gl}${T}</span> ${p.nom}</h2>
      <p class="m-lede">${p.mot} Le verbe de ${p.nom === "Lune" ? "la Lune" : p.nom} : <b>${p.verbe}</b>.</p>
      <h4>Ce qu'elle gouverne</h4><p>${cap(p.domaines)}.</p><p class="help m-left">Son ombre : ${p.ombre}.</p>
      ${corrTable(id)}
      ${nexts.length ? `<h4>Ses prochaines heures aujourd'hui</h4><p>${nexts.map(x => `${fmt(x.start, HM)} – ${fmt(x.end, HM)}`).join(" · ")}</p>` : ""}
      <div class="m-acts"><button type="button" class="btn small" data-mgo="atelier:election:${id}">Choisir un moment</button><button type="button" class="btn ghost small" data-mgo="atelier:sceau:${id}">Son carré</button></div>`);
  }
  function corrTable(id){
    const p = PL[id], sp = SEP[p.sephira];
    return `<dl class="m-corr">
      <div><dt>Jour</dt><dd>${cap(p.jour)}</dd></div><div><dt>Métal</dt><dd>${cap(p.metal)}</dd></div>
      <div><dt>Couleur</dt><dd><i class="m-sw" style="background:${p.hex}"></i>${cap(p.couleur)}</dd></div><div><dt>Pierre</dt><dd>${cap(p.pierre)}</dd></div>
      <div><dt>Plantes</dt><dd>${cap(p.plantes)}</dd></div><div><dt>Parfum</dt><dd>${cap(p.parfum)}</dd></div>
      <div><dt>Nombre et carré</dt><dd>${p.nombre} × ${p.nombre}, ${p.nombre*(p.nombre*p.nombre + 1)/2} par ligne</dd></div><div><dt>Ange du jour</dt><dd>${p.ange} <small>(Heptameron)</small></dd></div>
      <div><dt>Sephira</dt><dd>${sp.nom}, ${sp.sens}</dd></div><div><dt>Lettre</dt><dd><span class="m-heb">${p.lettre}</span> ${p.lettreNom}</dd></div>
      <div class="w"><dt>Lame du tarot</dt><dd>${p.lame.n} · ${p.lame.nom} <small>(Golden Dawn)</small></dd></div></dl>
      <p class="help m-left">Les correspondances varient selon les auteurs : on suit Agrippa et la Golden Dawn. Pour les plantes et les parfums, on a gardé des choix courants et sans danger.</p>`;
  }
  function sepSheet(n){
    const x = SEP[n], pths = D.PATHS.filter(p => p.a === n || p.b === n);
    sheet(`<p class="eyebrow">Sephira ${n} · pilier ${x.pilier === "milieu" ? "du milieu" : x.pilier === "droite" ? "de droite, la Miséricorde" : "de gauche, la Rigueur"}</p>
      <h2><span class="m-heb big">${x.heb}</span> ${x.nom}</h2><p class="m-lede">${cap(x.sens)}.</p><p>${x.dit}</p>
      <dl class="m-corr"><div><dt>Nom divin</dt><dd>${x.nomDivin}</dd></div><div><dt>Archange</dt><dd>${x.archange}</dd></div>
        <div><dt>Sphère</dt><dd>${cap(x.sphere)}</dd></div><div><dt>Couleur</dt><dd>${x.hex === "quart" ? "citrin, olive, roux et noir" : `<i class="m-sw" style="background:${x.hex}"></i>`}</dd></div></dl>
      ${(() => { const K = window.MAGIE_KAB, e = K && K.SEPH[n]; if(!e) return ""; return `<h4>Son rôle dans l'Arbre</h4><p>${e.role}</p>
        <dl class="m-corr"><div><dt>Triade</dt><dd>${e.tri ? cap(e.tri) : "Aucune : elle reçoit tout"}</dd></div><div><dt>Monde</dt><dd>${e.monde}</dd></div>
        <div><dt>Dans le corps</dt><dd>${cap(e.corps)}</dd></div><div><dt>Image traditionnelle</dt><dd>${cap(e.image)}</dd></div>
        <div><dt>Expérience</dt><dd>${cap(e.exp)}</dd></div><div><dt>Vertu · excès</dt><dd>${cap(e.vertu)} · ${e.vice}</dd></div>
        <div><dt>Valeur du nom</dt><dd><span lang="he">${x.heb}</span> = ${K.GEM.std(x.heb)}</dd></div></dl>
        <blockquote class="m-kq"><p class="eyebrow">La question qu'elle te pose</p><p>${e.q}</p></blockquote>`; })()}
      <h4>Ses sentiers</h4><div class="m-chips">${pths.map(p => `<button type="button" class="chip" data-mpath="${p.n}">${p.n} · ${p.lettre} · ${p.lameNom}</button>`).join("")}</div>
      ${x.planete ? `<div class="m-acts"><button type="button" class="btn ghost small" data-mpl="${x.planete}">Sa planète : ${PL[x.planete].nom}</button></div>` : ""}
      <p class="help m-left">Attributions de la Golden Dawn (couleurs de l'« échelle de la Reine »). Vertus, excès et expériences d'après Dion Fortune, 1935.</p>`);
  }
  function daathSheet(){ const K = window.MAGIE_KAB; if(!K) return; const d = K.DAATH;
    sheet(`<p class="eyebrow">Sur l'Abîme · pilier du milieu</p><h2><span class="m-heb big">${d.heb}</span> ${d.nom}</h2><p class="m-lede">${cap(d.sens)}.</p><p>${d.txt}</p>
      <dl class="m-corr"><div><dt>Valeur du nom</dt><dd><span lang="he">${d.heb}</span> = ${K.GEM.std(d.heb)}</dd></div><div><dt>Statut</dt><dd>Ce n'est pas une sephira</dd></div></dl>`); }
  function pathSheet(n){
    const p = D.PATHS.find(x => x.n === n), a = SEP[p.a], b = SEP[p.b];
    sheet(`<p class="eyebrow">Sentier ${p.n} · lettre ${p.type}</p>
      <div class="m-path-head"><img class="m-trump" src="jeux/ws/${p.lame}.webp" alt="${h(p.lameNom)}, tarot Waite-Smith" loading="lazy">
      <div><h2><span class="m-heb big">${p.heb}</span> ${p.lettre}</h2><p class="m-lede">« ${p.sens} »</p>
      <dl class="m-corr one"><div><dt>Lame</dt><dd>${p.num} · ${p.lameNom}</dd></div><div><dt>Astre ou élément</dt><dd>${cap(p.attr)}</dd></div>
      <div><dt>Relie</dt><dd>${a.nom} (${a.sens}) et ${b.nom} (${b.sens})</dd></div></dl></div></div>
      ${(() => { const K = window.MAGIE_KAB, L = K && K.LETTRES[p.heb]; if(!L) return ""; const G = K.GEM, v = G.std(p.heb), fin = L.fin, w = L.mot;
        return `<dl class="m-corr"><div><dt>Son nom veut dire</dt><dd>${cap(L.sens)}</dd></div><div><dt>Valeur</dt><dd>${v}${fin ? ` · en finale <span lang="he">${fin}</span>, ${K.FINV[fin]} dans le « grand nombre »` : ""}</dd></div>
          <div><dt>Se prononce</dt><dd>${cap(L.son)}</dd></div><div><dt>Nom en toutes lettres</dt><dd><span lang="he">${K.NOMS[p.heb]}</span> = ${G.std(K.NOMS[p.heb])}</dd></div></dl>
          <h4>Ce que la tradition en dit</h4><p>${L.dit}</p><h4>Pourquoi ce sentier</h4><p>${L.sentier}</p>
          <p class="m-kmot"><span class="eyebrow">Un mot</span><b lang="he" dir="rtl">${w[0]}</b> <i>${w[1]}</i>, « ${w[2]} » : ${[...w[0]].map(c => G.std(c)).join(" + ")} = <strong>${G.std(w[0])}</strong></p>
          <p class="help m-left">${K.FAMILLES[p.type] || ""}</p>`; })()}
      <p>Méditer ce sentier, c'est contempler la lame en sachant qu'elle mène de ${a.nom} à ${b.nom} : ${b.n > a.n ? `de ${a.sens} vers ${b.sens}` : ""}. Dans le sens de la remontée, on part de ${b.nom}.</p>
      <p class="help m-left">Attribution de la Golden Dawn (1888). Lévi, en 1856, rangeait les lames autrement. Illustration : tarot Waite-Smith (1909), dessiné par Pamela Colman Smith, membre de la Golden Dawn.</p>`);
  }

  /* ================================================================
     LES PAGES
     ================================================================ */
  const VIEWS = ["moment","atelier","ecole","histoire","carnet"];
  const ICO = {
    moment:`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="M12 4.2L15.6 18.5 5.3 9.4 18.7 9.4 8.4 18.5Z" stroke-width="1.1"/></svg>`,
    atelier:`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6.2"/><path d="M8.6 9.2l6.8 5.6M9.4 15.6c1.6-4 3.6-6.2 6-7" stroke-width="1.15"/><circle cx="8.6" cy="9.2" r=".9" fill="currentColor"/></svg>`,
    ecole:`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.4c-2.3-1.7-5.4-2.1-8.5-1.4v13.2c3.1-.7 6.2-.3 8.5 1.4 2.3-1.7 5.4-2.1 8.5-1.4V5c-3.1-.7-6.2-.3-8.5 1.4z"/><path d="M12 6.4v12.8"/><path d="M15.6 8.4l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z" stroke-width="1"/></svg>`,
    histoire:`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h10.5a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2H8.5"/><path d="M6.5 4.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h9.5a2 2 0 0 0 2-2V8.5"/><path d="M8 11.5h7M8 14.5h5" stroke-width="1.1"/></svg>`,
    carnet:`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5h11.5a1.5 1.5 0 0 1 1.5 1.5v14.5a1.5 1.5 0 0 1-1.5 1.5H5z"/><path d="M8 3.5v17"/><path d="M20.5 3.8l-6.2 8.4-.6 2.4 2.1-1.4 6.2-8.4z" stroke-width="1.05"/></svg>`
  };
  const LAB = {moment:["Aujourd'hui","Jour"], atelier:["Pratiquer","Pratiquer"], ecole:["Apprendre","Apprendre"], histoire:["Histoire","Histoire"], carnet:["Carnet","Carnet"]};
  const FOOT = `<p class="foot-line">La magie est présentée ici comme un patrimoine culturel et une pratique symbolique, pour réfléchir et apprendre : elle ne remplace pas l'avis d'un médecin, d'un psychologue, d'un juriste ou d'un conseiller financier. <button type="button" class="foot-cred" data-credits>Crédits et sources</button></p>`;
  let mNav = null, inited = false, on = false, otherFoot = "";
  const active = () => on;

  /* ---------- LE MOMENT ---------- */
  let momTimer = null;
  const mo = {off:0, sel:null, raf:0};   // le décalage du curseur du temps (minutes) et ce qu'on a touché sur l'horloge
  const deP = n => n === "Lune" ? "de la Lune" : "de " + n;
  const dur = m => { m = Math.round(Math.abs(m)); return m < 60 ? m + " min" : Math.floor(m/60) + " h" + (m % 60 ? " " + String(m % 60).padStart(2, "0") : ""); };
  function momCtx(){
    const real = new Date(), now = new Date(real.getTime() + mo.off*60000), H = hoursOf(now);
    if(!H || H.cur < 0) return null;
    const cur = H.hours[H.cur];
    return {real, now, H, cur, hp:PL[cur.pl], dp:PL[H.day], M:moon(now)};
  }
  function momHero(c){
    const {now, H, cur, hp, dp} = c, L = lieu(), rest = Math.round((cur.end - now)/60000);
    const quand = mo.off === 0 ? "" : mo.off > 0 ? `Dans ${dur(mo.off)}, à ${fmt(now, HM)} : ` : `Il y a ${dur(mo.off)}, à ${fmt(now, HM)} : `;
    return `<p class="eyebrow">${cap(fmt(now, {weekday:"long", day:"numeric", month:"long"}))} · ${h(L.nom)}</p>
      <h1>${quand ? `<small class="m-when">${quand}</small>` : ""}L'heure ${deP(hp.nom)}</h1>
      <p class="m-lede">Jour ${deP(dp.nom)} · ${mo.off === 0 ? `jusqu'à ${fmt(cur.end, HM)}, encore ${dur(rest)}.` : `de ${fmt(cur.start, HM)} à ${fmt(cur.end, HM)}.`}</p>`;
  }
  function momClock(c){
    const {now, H, cur, hp} = c;
    const center = `<g class="m-h-center"><circle r="40" class="m-h-cdisc"/><text y="-6" class="m-h-cgl" style="fill:${hp.hex}">${hp.gl}${T}</text><text y="22" class="m-h-ctx">heure ${cur.jour ? cur.i + 1 : cur.i - 11}</text><text y="32" class="m-h-ctx">${cur.jour ? "du jour" : "de la nuit"}</text></g>`;
    return heptaSVG({ring:H, now, day:H.day, hour:cur.pl, center, tap:true, sel:mo.sel, label:"L'horloge planétaire du jour"});
  }
  function momInsp(c){
    if(!mo.sel) return "";
    const {now, H} = c;
    if(mo.sel[0] === "h"){
      const x = H.hours[+mo.sel.slice(1)]; if(!x) return "";
      const p = PL[x.pl], past = x.end <= c.real, en = x.start <= c.real && c.real < x.end;
      return `<div class="m-insp-in" style="--pc:${p.hex}"><span class="m-insp-gl">${p.gl}${T}</span><div>
        <p class="eyebrow">${x.jour ? `${x.i + 1}ᵉ heure du jour` : `${x.i - 11}ᵉ heure de la nuit`} · ${fmt(x.start, HM)} – ${fmt(x.end, HM)}</p>
        <h3>L'heure ${deP(p.nom)}</h3><p>${p.mot} Son verbe : <b>${p.verbe}</b>.</p>
        <p class="help m-left">${en ? "C'est l'heure qui court en ce moment." : past ? `Passée depuis ${dur((c.real - x.end)/60000)}.` : `Elle commence dans ${dur((x.start - c.real)/60000)}.`} Elle dure ${dur((x.end - x.start)/60000)} : les heures planétaires n'ont pas soixante minutes, elles partagent le jour et la nuit en douze parts chacun.</p>
        <div class="m-acts start">${!en ? `<button type="button" class="btn small" data-mjump="${x.start.getTime() + 60000}">Placer le curseur sur cette heure</button>` : ""}<button type="button" class="btn ghost small" data-mpl="${x.pl}">Toutes ses correspondances</button></div></div>
        <button type="button" class="m-insp-x" data-mclose aria-label="Fermer">×</button></div>`;
    }
    const id = mo.sel, p = PL[id], nexts = [];
    let t = new Date(now.getTime()), guard = 0;
    while(nexts.length < 3 && guard++ < 4){ const HH = hoursOf(t); if(!HH) break; HH.hours.forEach(x => { if(x.pl === id && x.end > now && nexts.length < 3 && !nexts.find(n => +n.start === +x.start)) nexts.push(x); }); t = new Date(HH.next.getTime() + 60000); }
    let E = null; try{ E = etat(id, now, c.cur.jour); }catch(e){}
    return `<div class="m-insp-in" style="--pc:${p.hex}"><span class="m-insp-gl">${p.gl}${T}</span><div>
      <p class="eyebrow">${cap(p.jour)}${id === H.day ? " · c'est son jour" : ""}${id === c.cur.pl ? " · c'est son heure" : ""}</p>
      <h3>${p.nom}</h3><p>${p.mot} Son verbe : <b>${p.verbe}</b>. La tradition lui confie ${p.domaines}.</p>
      ${E ? `<p class="help m-left">Dans le ciel à cet instant : ${p.nom} en ${h(E.signe.nom)}${E.retro ? ", rétrograde" : ""}${E.fort ? ". La tradition y voit une position forte (domicile ou exaltation)" : E.faible ? ". La tradition y voit une position faible (exil ou chute)" : ""}.</p>` : ""}
      ${nexts.length ? `<p class="m-insp-next"><span>Ses prochaines heures</span>${nexts.map(x => `<button type="button" class="chip small" data-mjump="${x.start.getTime() + 60000}">${fmt(x.start, {weekday:"short"})} ${fmt(x.start, HM)}</button>`).join("")}</p>` : ""}
      <div class="m-acts start"><button type="button" class="btn small" data-mrite="contemple:${id}">Cinq minutes avec ${p.nom === "Lune" ? "la Lune" : p.nom}</button><button type="button" class="btn ghost small" data-mpl="${id}">Toutes ses correspondances</button></div></div>
      <button type="button" class="m-insp-x" data-mclose aria-label="Fermer">×</button></div>`;
  }
  function momScrub(c){
    const lab = mo.off === 0 ? `<b>Maintenant</b> · ${fmt(c.real, HM)}` : `<b>${fmt(c.now, {weekday:"long"})} ${fmt(c.now, HM)}</b> · ${mo.off > 0 ? "dans" : "il y a"} ${dur(mo.off)}`;
    return `<span class="m-scrub-t" aria-live="polite">${lab}</span>${mo.off !== 0 ? `<button type="button" class="linkbtn" data-mnow>Revenir à maintenant</button>` : ""}`;
  }
  function momGrid(c){
    const {now, H, cur, hp, dp, M} = c, prochaines = H.hours.slice(H.cur + 1, H.cur + 5);
    return `<article class="m-card m-hourcard" style="--pc:${hp.hex}"><p class="eyebrow">L'heure</p><h2>${pg(cur.pl)} ${hp.nom}</h2>
          <p class="m-verbe">${hp.mot} Son verbe : <b>${hp.verbe}</b>.</p><p>La tradition lui confie ${hp.domaines}.</p>
          <div class="m-tags"><span>${cap(hp.couleur.split(",")[0])}</span><span>${cap(hp.metal.split(" (")[0])}</span><span>${cap(hp.parfum)}</span></div>
          <div class="m-acts"><button type="button" class="btn small" data-mrite="contemple:${cur.pl}">Cinq minutes avec ${hp.nom === "Lune" ? "la Lune" : hp.nom}</button><button type="button" class="btn ghost small" data-mpl="${cur.pl}">Ses correspondances</button></div></article>
        <article class="m-card"><p class="eyebrow">Le jour</p><h2>${pg(H.day)} ${cap(dp.jour)}</h2>
          <p>Le jour ${deP(dp.nom)}, sous la garde de l'ange <b>${dp.ange}</b> selon l'<i>Heptameron</i>. Il convient à ${dp.domaines.split(", ").slice(0, 3).join(", ")}.</p>
          <p class="help m-left">Lever ${fmt(H.rise, HM)} · coucher ${fmt(H.set, HM)}</p></article>
        ${M ? `<article class="m-card"><p class="eyebrow">La Lune</p><h2>${M.nom}</h2>
          <p>En ${h(M.signe.nom)}, éclairée à ${Math.round(M.ill*100)} %. ${M.croit ? "Elle <b>croît</b> : la tradition y place ce qu'on veut commencer, attirer ou faire grandir." : "Elle <b>décroît</b> : la tradition y place ce qu'on veut terminer, défaire ou éloigner."}</p>
          ${M.next ? `<p class="help m-left">${M.next.type === "nl" ? "Nouvelle Lune" : "Pleine Lune"} le ${fmt(M.next.date, {day:"numeric", month:"long"})} à ${fmt(M.next.date, HM)}</p>` : ""}</article>` : ""}
        <article class="m-card"><p class="eyebrow">Les heures qui viennent</p>
          <ol class="m-next">${prochaines.map(x => `<li><span class="t">${fmt(x.start, HM)}</span>${pg(x.pl)}<span>${PL[x.pl].nom}</span>${x.jour !== cur.jour && x === prochaines.find(y => y.jour !== cur.jour) ? `<em>${x.jour ? "lever" : "coucher"}</em>` : ""}</li>`).join("")}</ol>
          <details class="m-fold in"><summary><span>Les 24 heures</span><i class="a-chev" aria-hidden="true"></i></summary>
            <div class="m-allh"><div><p class="eyebrow">Jour</p>${H.hours.slice(0, 12).map(x => `<p class="${x.i === H.cur ? "on" : ""}"><span class="t">${fmt(x.start, HM)}</span>${pg(x.pl)} ${PL[x.pl].nom}</p>`).join("")}</div>
              <div><p class="eyebrow">Nuit</p>${H.hours.slice(12).map(x => `<p class="${x.i === H.cur ? "on" : ""}"><span class="t">${fmt(x.start, HM)}</span>${pg(x.pl)} ${PL[x.pl].nom}</p>`).join("")}</div></div></details></article>`;
  }
  /* repeindre seulement ce qui dépend de l'instant : le titre, l'horloge, le panneau, les cartes */
  function paintMoment(part){
    const root = q1("#v-m-moment"); if(!root || !q1(".m-clock", root)) return renderMoment(true);
    const c = momCtx(); if(!c) return;
    if(mo.sel && mo.sel[0] === "h" && !c.H.hours[+mo.sel.slice(1)]) mo.sel = null;
    q1(".m-hero-moment", root).innerHTML = momHero(c);
    q1(".m-clock-svg", root).innerHTML = momClock(c);
    q1(".m-scrub-l", root).innerHTML = momScrub(c);
    const r = q1(".m-scrub input", root); if(r && +r.value !== mo.off) r.value = mo.off;
    const insp = q1(".m-insp", root), html = momInsp(c);
    if(part !== "scrub" || html){ q1(".m-insp-body", insp).innerHTML = html || q1(".m-insp-body", insp).innerHTML; }
    insp.classList.toggle("open", !!html); insp.setAttribute("aria-hidden", html ? "false" : "true");
    if(part !== "scrub") { q1(".m-grid2", root).innerHTML = momGrid(c); }
    else { cancelAnimationFrame(mo.gr); mo.gr = requestAnimationFrame(() => { q1(".m-grid2", root).innerHTML = momGrid(c); bindLinks(q1(".m-grid2", root)); }); }
    bindLinks(insp); bindLinks(q1(".m-grid2", root)); bindLinks(q1(".m-scrub-l", root));
  }
  function renderMoment(keep){
    const root = q1("#v-m-moment"); if(!root) return;
    if(keep !== true){ mo.off = 0; mo.sel = null; }
    const L = lieu(), c = momCtx();
    if(!c){ root.innerHTML = `<header class="m-hero"><p class="eyebrow">Le moment</p><h1>Les heures planétaires</h1><p class="m-lede">Le lever et le coucher du soleil n'ont pas pu être calculés pour ${h(L.nom)}. Change de lieu dans l'astrologie, onglet Mon espace.</p></header>`; return; }
    root.innerHTML = `
      <header class="m-hero m-hero-moment">${momHero(c)}</header>
      <section class="m-clock"><div class="m-clock-svg">${momClock(c)}</div>
        <div class="m-scrub"><button type="button" class="m-scrub-b" data-mstep="-1" aria-label="Heure planétaire précédente">‹</button>
          <input type="range" min="-720" max="2160" step="5" value="${mo.off}" aria-label="Avancer ou reculer dans le temps, de douze heures en arrière à un jour et demi en avant">
          <button type="button" class="m-scrub-b" data-mstep="1" aria-label="Heure planétaire suivante">›</button></div>
        <p class="m-scrub-l">${momScrub(c)}</p>
        <div class="m-insp${mo.sel ? " open" : ""}" aria-hidden="${mo.sel ? "false" : "true"}"><div class="m-insp-body">${momInsp(c)}</div></div>
        <p class="help">L'anneau extérieur, ce sont les 24 heures du jour planétaire, du lever au lever suivant ; le petit point marque le coucher du soleil. Touche une planète ou une heure ; fais glisser le curseur pour voyager dans le temps.</p></section>
      ${EXT.momentCta ? EXT.momentCta(c) : ""}
      <details class="m-more"${EXT.momentCta ? "" : " open"}><summary><span>Le jour en détail</span><small>L'heure, le jour, la Lune, les heures qui viennent, le cycle</small></summary>
      <div class="m-grid2">${momGrid(c)}</div>
      ${EXT.moment.map(f => { try{ return f(c.H, c.M, c.real) || ""; }catch(e){ return ""; } }).join("")}
      <p class="eyebrow m-k">Préparer un moment</p>
      <div class="m-quick">
        <button type="button" class="m-qt" data-mgo="atelier:election"><span class="m-qi">${gl("♃")}</span><b>Choisir le moment</b><small>La prochaine bonne fenêtre d'une planète</small></button>
        <button type="button" class="m-qt" data-mrite="carre"><span class="m-qi"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="1"/><circle cx="5" cy="5" r="1.8" fill="currentColor"/></svg></span><b>Respirer</b><small>La respiration en carré, 3 minutes</small></button>
        <button type="button" class="m-qt" data-mrite="lbrp"><span class="m-qi"><svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M-6.5 8.5L0 -10 6.5 8.5 -9.5 -2.5 9.5 -2.5Z"/></svg></span><b>Le Pentagramme</b><small>Faire place nette, 10 minutes</small></button>
        <button type="button" class="m-qt" data-mgo="carnet:new"><span class="m-qi">${ICO.carnet}</span><b>Écrire</b><small>Une entrée datée à cette heure</small></button>
      </div>
      <p class="m-cross"><button type="button" class="btn ghost small" data-mastro="ciel">Voir le ciel du jour, en astrologie</button></p></details>`;
    bindLinks(root); if(EXT.momentBind) EXT.momentBind(root, c);
    const clock = q1(".m-clock", root);
    const pick = (el, kb) => { const n = el.closest("[data-mnode]"), r = el.closest("[data-mhr]"); if(!n && !r) return false;
      const v = n ? n.dataset.mnode : "h" + r.dataset.mhr; mo.sel = mo.sel === v ? null : v; paintMoment();
      const ins = q1(".m-insp", root); if(mo.sel && ins){ const b = ins.getBoundingClientRect(); if(b.top > innerHeight - 160) ins.scrollIntoView({behavior:"smooth", block:"nearest"}); }
      const back = q1(n ? `[data-mnode="${v}"]` : `[data-mhr="${r.dataset.mhr}"]`, root); if(back && kb) back.focus({preventScroll:true});
      return true; };
    clock.addEventListener("click", e => {
      if(pick(e.target)) return;
      const j = e.target.closest("[data-mjump]"); if(j){ mo.off = Math.max(-720, Math.min(2160, Math.round((+j.dataset.mjump - Date.now())/60000))); if(mo.sel && mo.sel[0] === "h") mo.sel = null; paintMoment(); return; }
      if(e.target.closest("[data-mnow]")){ mo.off = 0; paintMoment(); return; }
      if(e.target.closest("[data-mclose]")){ mo.sel = null; paintMoment(); return; }
      const st1 = e.target.closest("[data-mstep]"); if(st1){ const c2 = momCtx(); if(!c2) return; const dir = +st1.dataset.mstep;
        const tgt = dir > 0 ? c2.cur.end.getTime() + 60000 : c2.cur.start.getTime() - 60000; let off = Math.round((tgt - Date.now())/60000);
        if(dir < 0){ const H2 = hoursOf(new Date(tgt)); if(H2 && H2.cur >= 0) off = Math.round((H2.hours[H2.cur].start.getTime() + 60000 - Date.now())/60000); }
        mo.off = Math.max(-720, Math.min(2160, off)); if(mo.sel && mo.sel[0] === "h") mo.sel = null; paintMoment(); }
    });
    clock.addEventListener("keydown", e => { if((e.key === "Enter" || e.key === " ") && (e.target.closest("[data-mnode]") || e.target.closest("[data-mhr]"))){ e.preventDefault(); pick(e.target, true); } });
    const rg = q1(".m-scrub input", root);
    rg.addEventListener("input", () => { mo.off = +rg.value; cancelAnimationFrame(mo.raf); mo.raf = requestAnimationFrame(() => paintMoment("scrub")); });
    clearTimeout(momTimer);
    momTimer = setTimeout(() => { if(on && st.vue === "moment" && !document.hidden){ const r2 = q1("#v-m-moment"); if(r2 && r2.contains(document.activeElement) && document.activeElement.type === "range") return; renderMoment(true); } }, Math.max(30000, Math.min(c.cur.end - c.now + 1500, 300000)));
  }
  /* ---------- L'ATELIER ---------- */
  let at = {tool:null, arg:null};
  const TOOLS = [
    ["sceau","Le sceau sur le carré","Un mot devient une ligne sur le carré d'une planète, à la manière d'Agrippa", "kamea"],
    ["sigil","Le sigil","Une phrase devient un signe, à la manière d'Austin Spare", "sigil"],
    ["arbre","L'Arbre de vie","Dix sphères, vingt-deux sentiers, et le tarot de la Golden Dawn", "arbre"],
    ["corresp","Les correspondances","Ce qu'Agrippa et la Golden Dawn rattachent à chaque planète et à chaque élément", "corresp"],
    ["election","Choisir le moment","Les prochaines bonnes fenêtres d'une planète, calculées pour ton lieu", "election"],
    ["rituels","Les rituels guidés","Respiration, Pentagramme mineur, Pilier du milieu, contemplation", "rituels"]
  ];
  function toolIcon(k){
    if(k === "kamea") return `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="6" y="6" width="48" height="48"/><path d="M22 6v48M38 6v48M6 22h48M6 38h48" class="f"/><path d="M14 46L30 14 46 30 30 46" class="s"/><circle cx="14" cy="46" r="3"/></svg>`;
    if(k === "sigil") return `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" class="f"/><path d="M18 44L30 14 42 44M22 34h16M30 14v34M20 22h20" class="s"/></svg>`;
    if(k === "arbre") return `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 6L46 15 14 15 46 30 14 30 30 39 46 46 14 46 30 52" class="f"/><g class="d"><circle cx="30" cy="6" r="3.4"/><circle cx="46" cy="15" r="3.4"/><circle cx="14" cy="15" r="3.4"/><circle cx="46" cy="30" r="3.4"/><circle cx="14" cy="30" r="3.4"/><circle cx="30" cy="39" r="3.4"/><circle cx="46" cy="46" r="3.4"/><circle cx="14" cy="46" r="3.4"/><circle cx="30" cy="52" r="3.4"/></g></svg>`;
    if(k === "corresp") return `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24" class="f"/><path d="M30 8L41.6 52.6 9.6 22.4 50.4 22.4 18.4 52.6Z" class="s" transform="rotate(0 30 30)"/></svg>`;
    if(k === "election") return `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24" class="f"/><path d="M30 12v18l11 8" class="s"/><path d="M44 8a10 10 0 1 0 8 14 8 8 0 0 1-8-14z" class="d2"/></svg>`;
    return `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24" class="f"/><path d="M30 10L41.8 46.2 11 23.8 49 23.8 18.2 46.2Z" class="s"/></svg>`;
  }
  function renderAtelier(){
    const root = q1("#v-m-atelier"); if(!root) return;
    if(!at.tool && EXT.atelierHome){ root.innerHTML = EXT.atelierHome(TOOLS.concat(EXT.tools), ic => EXT.toolIcon[ic] || toolIcon(ic)); bindLinks(root); if(EXT.atelierBind) EXT.atelierBind(root); return; }
    if(!at.tool){
      root.innerHTML = `<header class="m-hero"><p class="eyebrow">Les instruments</p><h1>L'atelier</h1><p class="m-lede">Les outils de la magie savante, à manipuler. Rien ne s'envoie nulle part : tout est calculé sur ton appareil.</p></header>
        <figure class="m-medal">${img("lab", "Le laboratoire-oratoire de Khunrath", "m-medal-img")}<figcaption>${CRED.lab}</figcaption></figure>
        <div class="m-tools">${TOOLS.concat(EXT.tools).map(([k, t, d, ic]) => `<button type="button" class="m-tool" data-mtool="${k}"><span class="m-tool-ic">${EXT.toolIcon[ic] || toolIcon(ic)}</span><span class="m-tool-t"><b>${t}</b><small>${d}</small></span></button>`).join("")}</div>`;
      bindLinks(root); return;
    }
    const head = (t, sous) => `<p class="crumb"><button type="button" class="linkbtn" data-mtool="">← L'atelier</button></p><header class="m-hero sm"><p class="eyebrow">L'atelier</p><h1>${t}</h1>${sous ? `<p class="m-lede">${sous}</p>` : ""}</header>`;
    const host = `<div class="m-toolhost"></div>`;
    const T0 = at.tool;
    if(T0 === "sceau"){ root.innerHTML = head("Le sceau sur le carré", "Écris un mot, choisis la planète qui lui convient : le mot devient une ligne sur son carré.") + host; schemas.sceau(q1(".m-toolhost", root), {full:true, pl:at.arg}); }
    else if(T0 === "sigil"){ root.innerHTML = head("Le sigil", "Écris ton intention en une phrase, au présent. Les lettres en double disparaissent ; celles qui restent deviennent des pièces que tu composes : déplace-les, tourne-les, agrandis-les, efface des traits, jusqu'à ce que le sens disparaisse.") + host; schemas.spare(q1(".m-toolhost", root), {full:true}); }
    else if(T0 === "arbre"){ root.innerHTML = head("L'Arbre de vie", "Touche une sphère, un sentier ou une lettre. Les boutons « Lire l'Arbre » montrent comment il fonctionne : piliers, triades, mondes, descente et remontée.") + host; schemas.arbre(q1(".m-toolhost", root), {full:true}); }
    else if(T0 === "corresp"){ root.innerHTML = head("Les correspondances", "Choisis une planète ou un élément : tout ce que la tradition lui rattache, au même endroit.") + host; schemas.corresp(q1(".m-toolhost", root), {pl:at.arg}); }
    else if(T0 === "election"){ root.innerHTML = head("Choisir le moment", "Les heures de la planète choisie, sur les trente prochains jours, classées selon les règles des élections.") + host; schemas.election(q1(".m-toolhost", root), {full:true, pl:at.arg}); }
    else if(EXT.toolRender[T0]){ const X = EXT.toolRender[T0]; root.innerHTML = head(X.t, X.sous) + host; X.render(q1(".m-toolhost", root), {full:true, arg:at.arg}); }
    else if(T0 === "rituels"){ root.innerHTML = head("Les rituels guidés", "Étape par étape, avec un minuteur. Commence par la respiration en carré.") + `<div class="m-rites">${Object.entries(D.RITUELS).map(([k, r]) => `<button type="button" class="m-rite-c" data-mrite="${k}"><span class="m-rite-ic">${riteIcon(k)}</span><span><span class="m-st ${ST[r.statut === "Tradition" ? "trad" : "mod"][1]}">${r.statut}</span><b>${r.nom}</b><small>${r.sous} · ${r.duree}</small></span></button>`).join("")}</div>
      <p class="help m-left">Si un exercice te met mal à l'aise, arrête-le. Ces pratiques ne remplacent aucun soin.</p>`; }
    bindLinks(root);
  }
  const riteIcon = k => k === "carre" ? `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="9" y="9" width="22" height="22"/><circle cx="9" cy="9" r="2.6" fill="currentColor"/></svg>` : k === "lbrp" ? `<svg viewBox="-20 -20 40 40" aria-hidden="true"><circle r="16"/><path d="M-8.8 12.1L0 -13 8.8 12.1 -13.3 -4 13.3 -4Z"/></svg>` : k === "pilier" ? `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4v32"/><circle cx="20" cy="6" r="3"/><circle cx="20" cy="14" r="2.4"/><circle cx="20" cy="21" r="2.4"/><circle cx="20" cy="28" r="2.4"/><circle cx="20" cy="35" r="2.4"/></svg>` : `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="8"/><circle cx="20" cy="20" r="15" stroke-dasharray="2 4"/></svg>`;

  /* ---------- L'ÉCOLE ---------- */
  let ev = {mod:null, lec:null, quiz:false};
  const MOD = id => K.MODULES.find(m => m.id === id);
  const modDone = m => m.lecons.every(l => st.done.includes(l.id));
  const grade = () => { const n = K.MODULES.filter(modDone).length; let g = D.GRADES[0]; D.GRADES.forEach(x => { if(n >= x.min) g = x; }); if(window.ArcanesChemin) try{ g = window.ArcanesChemin.grade(); }catch(e){} return {g, n}; };
  function renderEcole(){
    const root = q1("#v-m-ecole"); if(!root) return;
    if(ev.mod && ev.quiz) return renderQuiz(root);
    if(ev.mod && ev.lec != null) return renderLecon(root);
    if(ev.mod) return renderModule(root);
    if(EXT.ecole && EXT.ecole(root)) return;
    const {g, n} = grade(), tot = K.MODULES.reduce((a, m) => a + m.lecons.length, 0), lus = st.done.filter(x => /^m\d+l\d+$/.test(x)).length;
    const next = (() => { for(const m of K.MODULES) for(let i = 0; i < m.lecons.length; i++) if(!st.done.includes(m.lecons[i].id)) return [m, i]; return null; })();
    root.innerHTML = `${EXT.biblioHead ? EXT.biblioHead() : ""}<header class="m-hero"${EXT.biblioHead ? " hidden" : ""}><p class="eyebrow">Apprendre la magie</p><h1>L'école</h1>
        <p class="m-lede">${K.MODULES.length > 8 ? `${["","","","","","","","","","","","","","Treize","Quatorze","Quinze","Seize","Dix-sept","Dix-huit"][K.MODULES.length] || K.MODULES.length} modules en deux cercles : d'abord la pratique, de la définition de la magie aux sigils de la magie du chaos ; puis les fondements et les arts, de l'âme du monde aux pentacles et aux écritures secrètes.` : "Huit modules, de la définition de la magie jusqu'aux rituels de la Golden Dawn et aux sigils de la magie du chaos."} Chaque leçon donne ses sources, avec leur statut : ce qui est documenté, ce qui relève d'une tradition, ce qui est une lecture moderne.</p></header>
      <section class="m-grade"><div class="m-grade-seal"><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46"/><circle r="40"/><path d="${(() => { const o = [0,3,6,2,5,1,4]; return o.map((i, k) => { const a = (-90 + i*360/7)*rad; return (k ? "L" : "M") + f1(Math.cos(a)*30) + " " + f1(Math.sin(a)*30); }).join("") + "Z"; })()}"/></svg><b>${g.code}</b></div>
        <div><p class="eyebrow">Ton degré</p><h2>${g.nom}</h2><p class="help m-left">${lus} leçon${lus > 1 ? "s" : ""} sur ${tot} · ${n} module${n > 1 ? "s" : ""} achevé${n > 1 ? "s" : ""} sur ${K.MODULES.length}. Ton degré compte les quatre arts d'Arcanes, pas seulement la magie. <button type="button" class="linkbtn" data-chemin>Voir le chemin</button></p>
        ${next ? `<button type="button" class="btn small" data-mlec="${next[0].id}:${next[1]}">${lus ? "Reprendre" : "Commencer"} : ${h(next[0].lecons[next[1]].t)}</button>` : `<p><b>Tu as parcouru tout le cours.</b></p>`}</div></section>
      ${EXT.ecoleMap ? EXT.ecoleMap(K.MODULES, st, next) : ""}
      ${[1, 2, 3].map(c => { const ms = K.MODULES.filter(m => (m.cercle || 1) === c); if(!ms.length) return "";
        return `${EXT.ecoleHead ? EXT.ecoleHead(c, ms) : ""}<div class="m-mods">${ms.map(m => { const d = m.lecons.filter(l => st.done.includes(l.id)).length;
        return `<button type="button" class="m-mod${modDone(m) ? " done" : ""}" data-mmod="${m.id}"><span class="m-mod-img">${m.img === "sigil" ? sigilSVG(spareLetters("je trouve le calme", true).keep, 2, {cercle:true}) : img(m.img)}</span>
          <span class="m-mod-b"><span class="m-mod-n">${m.n}</span><b>${nb(m.t)}</b><small>${m.sous}</small><span class="m-mod-p"><i style="width:${Math.round(d/m.lecons.length*100)}%"></i></span><span class="m-mod-f">${d}/${m.lecons.length} leçons${st.best[m.id] != null ? ` · quiz ${st.best[m.id]}/${m.quiz.length}` : ""}</span></span></button>`; }).join("")}</div>`; }).join("")}`;
    bindLinks(root);
  }
  function renderModule(root){
    const m = MOD(ev.mod); if(!m){ ev.mod = null; return renderEcole(); }
    if(EXT.ecoleMod) EXT.ecoleMod();
    root.innerHTML = `<p class="crumb"><button type="button" class="linkbtn" data-mmod="">← ${EXT.ecoleMod ? "La bibliothèque" : "L'école"}</button></p>
      <header class="m-modhead"><div class="m-modhead-img">${m.img === "sigil" ? sigilSVG(spareLetters("je trouve le calme", true).keep, 2) : img(m.img)}</div>
        <div><p class="eyebrow">Module ${m.n}</p><h1>${nb(m.t)}</h1><p class="m-lede">${m.sous}</p>${m.img !== "sigil" ? `<p class="help m-left">${CRED[m.img] || ""}</p>` : ""}</div></header>
      <ol class="m-lecs">${m.lecons.map((l, i) => `<li><button type="button" class="m-lec${st.done.includes(l.id) ? " done" : ""}" data-mlec="${m.id}:${i}"><span class="m-lec-n">${i + 1}</span><span><b>${l.t}</b><small>${l.sous}</small></span><span class="m-lec-ok" aria-label="${st.done.includes(l.id) ? "lue" : ""}">${st.done.includes(l.id) ? "✓" : ""}</span></button></li>`).join("")}
        <li><button type="button" class="m-lec quiz" data-mquiz="${m.id}"><span class="m-lec-n">?</span><span><b>Le quiz du module</b><small>${m.quiz.length} questions, chaque réponse expliquée${st.best[m.id] != null ? ` · ton meilleur score : ${st.best[m.id]}/${m.quiz.length}` : ""}</small></span></button></li></ol>`;
    bindLinks(root);
  }
  /* les fiches gardées, dans le carnet */
  EXT.carnetTabs.push({id:"fiches", label:"Mes fiches", render(){
    const F = (st.fiches || []).filter(id => (window.MAGIE_ETOFFE || {})[id]);
    if(!F.length) return `<div class="m-empty"><p>Pas encore de fiche.</p><p class="help">À la fin de chaque leçon, « Garder la fiche » range ici ses cinq points à retenir.</p><div class="m-acts"><button type="button" class="btn small" data-mgo="ecole">Aller à l'école</button></div></div>`;
    return `<div class="m-fiches">${F.map(id => { const mm = K.MODULES.find(x => x.lecons.some(y => y.id === id)), k = mm.lecons.findIndex(y => y.id === id), L = mm.lecons[k];
      return `<article class="m-fiche kept"><p class="eyebrow">Module ${mm.n} · leçon ${k + 1}</p><h3>${nb(L.t)}</h3><ol>${window.MAGIE_ETOFFE[id].ret.map(x => `<li>${x}</li>`).join("")}</ol>
        <div class="m-acts start"><button type="button" class="linkbtn" data-mgo="lec:${id}">Relire la leçon</button></div></article>`; }).join("")}</div>`; }});
  function renderLecon(root){
    if(EXT.ecoleMod) EXT.ecoleMod();
    const m = MOD(ev.mod), i = ev.lec, l = m.lecons[i]; st.last = {mod:m.id, lec:i}; save();
    const prev = i > 0 ? `${m.id}:${i - 1}` : null, next = i < m.lecons.length - 1 ? `${m.id}:${i + 1}` : null;
    const exAct = l.ex && l.ex.outil ? (() => { const [k, v] = l.ex.outil.split(":"); return k === "rituel" ? `<button type="button" class="btn small" data-mrite="${v}">Lancer le rituel guidé</button>` : k === "outil" ? `<button type="button" class="btn small" data-mgo="atelier:${v}">Ouvrir l'atelier</button>` : k === "cycle" ? `<button type="button" class="btn small" data-mgo="carnet:cycle">Ouvrir le cycle</button>` : `<button type="button" class="btn small" data-mgo="carnet:new">Ouvrir le carnet</button>`; })() : "";
    const marge = EXT.marge ? EXT.marge(l, m) : "";
    const E = (window.MAGIE_ETOFFE || {})[l.id] || null, kept = (st.fiches || []).includes(l.id);
    const lvl = E && E.prat ? [["decouvrir", "Découvrir", l.ex ? `<h3>${l.ex.t}</h3><p>${l.ex.txt}</p>${exAct ? `<div class="m-acts">${exAct}</div>` : ""}` : ""],
      ["approfondir", "Approfondir", `<p>${E.prat[0]}</p>`],
      ["cycle", "Intégrer au cycle", `<p>${E.prat[1]}</p><div class="m-acts"><button type="button" class="btn ghost small" data-mgo="carnet:cycle">Ouvrir le cycle de 28 jours</button></div>`]].filter(x => x[2]) : null;
    root.innerHTML = `<p class="crumb"><button type="button" class="linkbtn" data-mmod="${m.id}">← Module ${m.n} · ${m.t}</button></p>
      <article class="m-lesson"><header><p class="eyebrow">Leçon ${i + 1} sur ${m.lecons.length}</p><h1>${nb(l.t)}</h1><p class="m-lede">${l.sous}</p></header>
        ${E && E.acc ? `<p class="m-acc">${E.acc}</p>` : ""}
        <div class="m-lgrid${marge ? " has-marge" : ""}"><div class="m-idee">${l.idee.concat(E && E.idee || []).map((p, k) => `<p${k === 0 ? ' class="m-lettrine"' : ""}>${p}</p>`).join("")}</div>${marge}</div>
        <div class="m-srcwrap"><blockquote class="m-source"><p>${l.source.txt}</p><footer>${badge(l.source.st)}<cite>${l.source.ref}</cite></footer></blockquote>
          ${E && E.com ? `<div class="m-scom"><p class="eyebrow">La source, commentée</p><p>${E.com}</p></div>` : ""}</div>
        <figure class="m-schema" data-schema="${l.schema}"></figure>
        ${E && E.conf ? `<section class="m-conf"><p class="eyebrow">Ce qu'on confond souvent</p>${E.conf.map(([q, r]) => `<div class="m-conf-i"><p class="m-conf-q"><span>Idée reçue</span>« ${q} »</p><p class="m-conf-r">${r}</p></div>`).join("")}</section>` : ""}
        ${lvl ? `<section class="m-ex m-ex3"><p class="eyebrow">La pratique · trois niveaux, tous facultatifs</p>
            <div class="m-lvl" role="tablist" aria-label="Niveaux de pratique">${lvl.map(([k, t], n) => `<button type="button" role="tab" id="m-lt-${k}" aria-controls="m-lp-${k}" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}" data-mlvl="${k}"><span>${n + 1}</span>${t}</button>`).join("")}</div>
            ${lvl.map(([k, t, html], n) => `<div class="m-lvlp" role="tabpanel" id="m-lp-${k}" aria-labelledby="m-lt-${k}"${n ? " hidden" : ""}>${html}</div>`).join("")}</section>`
          : l.ex ? `<section class="m-ex"><p class="eyebrow">L'exercice · facultatif</p><h3>${l.ex.t}</h3><p>${l.ex.txt}</p>${exAct ? `<div class="m-acts">${exAct}</div>` : ""}</section>` : ""}
        ${E && E.ret ? `<section class="m-fiche${kept ? " kept" : ""}"><div class="m-fiche-h"><p class="eyebrow">La fiche · à retenir</p><button type="button" class="btn ${kept ? "ghost " : ""}small" data-mfiche="${l.id}" aria-pressed="${kept}">${kept ? "Fiche gardée ✓" : "Garder la fiche"}</button></div>
            <ol>${E.ret.map(x => `<li>${x}</li>`).join("")}</ol></section>` : ""}
        <section class="m-note"><p class="eyebrow">Pour ton carnet</p><p class="m-q">${l.carnet}</p><button type="button" class="btn ghost small" data-mnote="${l.id}">Écrire dans le carnet</button></section>
        ${E && E.loin ? `<details class="m-loin"><summary><span>Pour aller plus loin</span><i class="a-chev" aria-hidden="true"></i></summary><ul>${E.loin.map(x => `<li>${x}</li>`).join("")}</ul></details>` : ""}
        <nav class="m-lnav">${prev ? `<button type="button" class="btn ghost small" data-mlec="${prev}">← Précédente</button>` : "<span></span>"}
          <button type="button" class="btn small" data-mread="${l.id}" data-mnext="${next || "quiz:" + m.id}">${st.done.includes(l.id) ? (next ? "Leçon suivante →" : "Le quiz du module →") : (next ? "J'ai lu · suivante →" : "J'ai lu · le quiz →")}</button></nav></article>`;
    const tabs = qa("[data-mlvl]", root);
    const pick = b => { tabs.forEach(t => { const on = t === b; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; const pn = q1("#m-lp-" + t.dataset.mlvl, root); if(pn) pn.hidden = !on; }); };
    tabs.forEach((b, n) => { b.onclick = () => pick(b); b.onkeydown = e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if(d){ e.preventDefault(); const t = tabs[(n + d + tabs.length) % tabs.length]; pick(t); t.focus(); } }; });
    const fb = q1("[data-mfiche]", root);
    if(fb) fb.onclick = () => { st.fiches = st.fiches || []; const on = st.fiches.includes(l.id); st.fiches = on ? st.fiches.filter(x => x !== l.id) : [l.id, ...st.fiches]; save();
      fb.textContent = on ? "Garder la fiche" : "Fiche gardée ✓"; fb.classList.toggle("ghost", !on); fb.setAttribute("aria-pressed", String(!on)); fb.closest(".m-fiche").classList.toggle("kept", !on); };
    const fig = q1(".m-schema", root); if(schemas[l.schema]) schemas[l.schema](fig, {}); else fig.remove();
    if(typeof applyGloss === "function" && window.MAGIE_GLOSS) try{ applyGloss(q1(".m-lesson", root), window.MAGIE_GLOSS, ", b, .m-marge, .m-fiche, .m-schema, .m-lede"); }catch(e){}
    bindLinks(root);
  }
  let qz = null;
  function renderQuiz(root){
    const m = MOD(ev.mod);
    if(!qz || qz.mod !== m.id){ const order = m.quiz.map((q, i) => ({i, r:q.r.map((t, k) => ({t, ok:k === q.ok})).sort(() => Math.random() - .5)})); qz = {mod:m.id, k:0, score:0, ans:null, order}; }
    if(qz.k >= m.quiz.length){
      const best = Math.max(st.best[m.id] || 0, qz.score); st.best[m.id] = best; save();
      root.innerHTML = `<p class="crumb"><button type="button" class="linkbtn" data-mmod="${m.id}">← Module ${m.n}</button></p><section class="m-quiz end"><p class="eyebrow">Quiz · ${m.t}</p><h1>${qz.score} sur ${m.quiz.length}</h1>
        <p class="m-lede">${qz.score === m.quiz.length ? "Sans faute." : qz.score >= m.quiz.length - 1 ? "Presque parfait." : "Les leçons sont là pour y revenir."}</p>
        <div class="m-acts"><button type="button" class="btn small" data-mquiz="${m.id}" data-mredo="1">Recommencer</button><button type="button" class="btn ghost small" data-mmod="">Retour à l'école</button></div></section>`;
      qz = null; bindLinks(root); return;
    }
    const o = qz.order[qz.k], q = m.quiz[o.i];
    root.innerHTML = `<p class="crumb"><button type="button" class="linkbtn" data-mmod="${m.id}">← Module ${m.n}</button></p>
      <section class="m-quiz"><p class="eyebrow">Question ${qz.k + 1} sur ${m.quiz.length} · ${qz.score} bonne${qz.score > 1 ? "s" : ""} réponse${qz.score > 1 ? "s" : ""}</p><h2>${nb(q.q)}</h2>
      <div class="m-ans">${o.r.map((r, k) => `<button type="button" class="m-an${qz.ans != null ? (r.ok ? " ok" : qz.ans === k ? " ko" : "") : ""}" data-man="${k}"${qz.ans != null ? " disabled" : ""}>${r.t}</button>`).join("")}</div>
      ${qz.ans != null ? `<p class="m-exp"><b>${o.r[qz.ans].ok ? "Juste." : "Pas tout à fait."}</b> ${q.exp}</p><div class="m-acts"><button type="button" class="btn small" data-mqnext>${qz.k + 1 < m.quiz.length ? "Question suivante" : "Voir le score"}</button></div>` : ""}</section>`;
    qa("[data-man]", root).forEach(b => b.onclick = () => { qz.ans = +b.dataset.man; if(o.r[qz.ans].ok) qz.score++; renderQuiz(root); });
    const nx = q1("[data-mqnext]", root); if(nx) nx.onclick = () => { qz.k++; qz.ans = null; renderQuiz(root); window.scrollTo({top:0}); };
    bindLinks(root);
  }

  /* ---------- HISTOIRE ---------- */
  let hv = "chapitres";
  function renderHistoire(){
    const root = q1("#v-m-histoire"); if(!root) return;
    const htabs = EXT.histTabs.length ? `<nav class="subtabs m-htabs" aria-label="Histoire"><button type="button" class="subtab${hv === "chapitres" ? " on" : ""}" data-mhv="chapitres">Les chapitres</button>${EXT.histTabs.map(x => `<button type="button" class="subtab${hv === x.id ? " on" : ""}" data-mhv="${x.id}">${x.label}</button>`).join("")}</nav>` : "";
    const xt = EXT.histTabs.find(x => x.id === hv);
    if(xt){ root.innerHTML = xt.render(htabs); qa("[data-mhv]", root).forEach(b => b.onclick = () => { hv = b.dataset.mhv; renderHistoire(); }); if(xt.bind) xt.bind(root); bindLinks(root); return; }
    const HX = window.ArcanesHistoire, CH = window.MAGIE_HISTOIRE || [];
    root.innerHTML = htabs + HX.render({pfx:"mh", eyebrow:"Trente siècles en onze chapitres", titre:"Histoire de la magie",
      lede:"Des tablettes de Mésopotamie aux bibliothèques d'aujourd'hui : d'où vient le mot, qui étaient les mages, ce qu'ils faisaient vraiment, et comment leurs livres sont arrivés jusqu'à nous.",
      avant:"<b>Comment lire.</b> Chaque chapitre donne les lieux, le récit, les figures et les réponses aux questions qu'on se pose. Touche une image pour l'agrandir. Ce qui relève de la légende est toujours signalé comme tel.",
      chapitres:CH,
      fin:`<section class="hx-fin"><h2>Pour vérifier et aller plus loin</h2><ul>
        <li>Fritz Graf, <i>La Magie dans l'Antiquité gréco-romaine</i>, Les Belles Lettres, 1994</li>
        <li>Garth Fowden, <i>Hermès l'Égyptien</i>, Les Belles Lettres, 2000</li>
        <li>Richard Kieckhefer, <i>Magic in the Middle Ages</i>, Cambridge University Press, 1989</li>
        <li>Jean-Patrice Boudet, <i>Entre science et nigromance</i>, Publications de la Sorbonne, 2006</li>
        <li>Frances Yates, <i>Giordano Bruno et la tradition hermétique</i> (1964), Dervy</li>
        <li>Brian Levack, <i>La Grande Chasse aux sorcières en Europe</i>, Champ Vallon, 1991</li>
        <li>Owen Davies, <i>Grimoires: A History of Magic Books</i>, Oxford University Press, 2009</li>
        <li>Antoine Faivre, <i>L'Ésotérisme</i>, PUF, « Que sais-je ? »</li>
        <li>Wouter J. Hanegraaff, <i>Western Esotericism: A Guide for the Perplexed</i>, Bloomsbury, 2013</li></ul>
        <p class="hx-note">Les gravures viennent de la Wellcome Collection, de l'Art Institute of Chicago et du Cleveland Museum of Art, sous licence libre ; la source figure sous chaque image.</p></section>`});
    HX.bind(root);
    qa("[data-mhv]", root).forEach(b => b.onclick = () => { hv = b.dataset.mhv; renderHistoire(); });
    bindLinks(root);
  }

  /* ---------- LE CARNET ---------- */
  let cn = {edit:null, prefill:null, ref:null, tab:"entrees"};
  const TYPES = [["rituel","Un rituel"],["geomancie","Une géomancie"],["sigil","Un sigil ou un sceau"],["contemplation","Une contemplation"],["lecture","Une leçon"],["reve","Un rêve"],["autre","Autre chose"]];
  function stamp(d){
    const H = hoursOf(d), M = moon(d), cur = H && H.cur >= 0 ? H.hours[H.cur] : null;
    return {jour:H ? H.day : null, heure:cur ? cur.pl : null, lune:M ? M.nom : null, croit:M ? M.croit : null};
  }
  function renderCarnet(){
    const root = q1("#v-m-carnet"); if(!root) return;
    const {g, n} = grade();
    if(cn.edit){
      const e = cn.edit === "new" ? null : st.carnet.find(x => x.id === cn.edit);
      const d = e ? new Date(e.t) : new Date(), sp = stamp(d), pre = cn.prefill || "";
      const local = new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0, 16);
      root.innerHTML = `<p class="crumb"><button type="button" class="linkbtn" data-mcn="">← Le carnet</button></p>
        <header class="m-hero sm"><p class="eyebrow">${e ? "Modifier une entrée" : "Nouvelle entrée"}</p><h1>${e ? h(e.titre || "Une entrée") : "Une page du carnet"}</h1>
          <p class="m-lede">${sp.jour ? `Jour ${PL[sp.jour].nom === "Lune" ? "de la Lune" : "de " + PL[sp.jour].nom}, ` : ""}${sp.heure ? `heure ${PL[sp.heure].nom === "Lune" ? "de la Lune" : "de " + PL[sp.heure].nom}` : ""}${sp.lune ? `, ${sp.lune.toLowerCase()}` : ""}.</p></header>
        <form class="m-form" autocomplete="off">
          <label>Quand<input type="datetime-local" name="t" value="${local}"></label>
          <label>Ce que j'ai fait<select name="type">${TYPES.map(([k, l]) => `<option value="${k}"${(e ? e.type : cn.ref ? "lecture" : "rituel") === k ? " selected" : ""}>${l}</option>`).join("")}</select></label>
          <label>Un titre<input type="text" name="titre" maxlength="80" value="${h(e ? e.titre : cn.ref ? "Leçon : " + cn.ref : "")}" placeholder="Pentagramme du matin, sigil du calme…"></label>
          <label>L'intention<input type="text" name="intention" maxlength="160" value="${h(e ? e.intention : "")}" placeholder="Ce que je cherchais"></label>
          <label>Le déroulé, ce que j'ai ressenti<textarea name="texte" rows="7" placeholder="Y compris « rien »">${h(e ? e.texte : pre)}</textarea></label>
          <fieldset class="m-calme"><legend>Mon état après</legend>${[1,2,3,4,5].map(v => `<label><input type="radio" name="calme" value="${v}"${(e ? e.calme : 3) === v ? " checked" : ""}><span>${["agité","tendu","neutre","calme","très calme"][v-1]}</span></label>`).join("")}</fieldset>
          <div class="m-acts"><button type="submit" class="btn">Enregistrer</button>${e ? `<button type="button" class="linkbtn danger" data-mdel="${e.id}">Supprimer cette entrée</button>` : ""}</div></form>`;
      const f = q1("form", root);
      f.onsubmit = ev2 => { ev2.preventDefault(); const fd = new FormData(f), t = new Date(fd.get("t")).getTime() || Date.now(), s = stamp(new Date(t));
        const rec = {id:e ? e.id : uid(), t, type:fd.get("type"), titre:String(fd.get("titre") || "").trim(), intention:String(fd.get("intention") || "").trim(), texte:String(fd.get("texte") || "").trim(), calme:+fd.get("calme") || 3, jour:s.jour, heure:s.heure, lune:s.lune};
        if(e) Object.assign(e, rec); else st.carnet.unshift(rec);
        st.carnet.sort((a, b) => b.t - a.t); st.carnet = st.carnet.slice(0, 400); save(); cn = {edit:null, prefill:null, ref:null, tab:"entrees"}; renderCarnet(); window.scrollTo({top:0}); };
      bindLinks(root); return;
    }
    const tab = cn.tab;
    const E = window.ArcanesAstro && window.ArcanesAstro.espace;
    root.innerHTML = (E ? E.bar("magie") : "") + `<header class="m-hero"><p class="eyebrow">Le registre de l'adepte</p><h1>Le carnet</h1><p class="m-lede">Tes pratiques, datées avec leur heure planétaire et leur Lune, et tes sceaux. Tout reste sur cet appareil.</p></header>
      <section class="m-grade small"><div class="m-grade-seal"><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46"/><circle r="40"/></svg><b>${g.code}</b></div><div><p class="eyebrow">Degré</p><h2>${g.nom}</h2><p class="help m-left">${n} module${n > 1 ? "s" : ""} sur ${K.MODULES.length} · ${st.carnet.length} entrée${st.carnet.length > 1 ? "s" : ""} · ${st.sceaux.length} sceau${st.sceaux.length > 1 ? "x" : ""}</p></div></section>
      <div class="m-acts start"><button type="button" class="btn" data-mgo="carnet:new">Nouvelle entrée</button></div>
      <nav class="subtabs" aria-label="Le carnet"><button type="button" class="subtab${tab === "entrees" ? " on" : ""}" data-mctab="entrees">Les entrées</button><button type="button" class="subtab${tab === "sceaux" ? " on" : ""}" data-mctab="sceaux">Mes sceaux</button>${EXT.carnetTabs.map(x => `<button type="button" class="subtab${tab === x.id ? " on" : ""}" data-mctab="${x.id}">${x.label}</button>`).join("")}<button type="button" class="subtab${tab === "reglages" ? " on" : ""}" data-mctab="reglages">Lieu et sauvegarde</button></nav>
      <div class="m-cbody">${tab === "entrees" ? entries() : tab === "sceaux" ? sceaux() : (EXT.carnetTabs.find(x => x.id === tab) || {render:reglages}).render()}</div>`;
    if(E) E.bind(root);
    const xt = EXT.carnetTabs.find(x => x.id === tab); if(xt && xt.bind) xt.bind(root);
    qa("[data-mctab]", root).forEach(b => b.onclick = () => { cn.tab = b.dataset.mctab; renderCarnet(); });
    qa("[data-mreveal]", root).forEach(b => b.onclick = () => { const p = b.closest(".m-sc").querySelector(".m-sc-txt"); p.hidden = !p.hidden; b.textContent = p.hidden ? "Voir la phrase" : "Cacher la phrase"; });
    qa("[data-mscdel]", root).forEach(b => b.onclick = () => { st.sceaux = st.sceaux.filter(x => x.id !== b.dataset.mscdel); save(); renderCarnet(); });
    bindLinks(root);
  }
  function entries(){
    if(!st.carnet.length) return `<div class="m-empty"><p>Ton carnet est vide.</p><p class="help">Écris après chaque pratique, même courte, même si « rien » ne s'est passé. C'est ce qui rend la pratique honnête.</p></div>`;
    return `<ol class="m-entries">${st.carnet.map(e => `<li><button type="button" class="m-entry" data-mcn="${e.id}">
      <span class="m-e-gl">${e.heure ? pg(e.heure) : ""}</span>
      <span class="m-e-b"><span class="m-e-d">${cap(fmt(new Date(e.t), {weekday:"short", day:"numeric", month:"short", year:"numeric"}))} · ${fmt(new Date(e.t), HM)}${e.heure ? ` · heure ${PL[e.heure].nom === "Lune" ? "de la Lune" : "de " + PL[e.heure].nom}` : ""}</span>
      <b>${h(e.titre || (TYPES.find(t => t[0] === e.type) || ["",""])[1])}</b>${e.intention ? `<small>${h(e.intention)}</small>` : ""}${e.texte ? `<span class="m-e-x">${h(e.texte.slice(0, 160))}${e.texte.length > 160 ? "…" : ""}</span>` : ""}</span>
      <span class="m-e-c" title="État après">${"●".repeat(e.calme || 3)}<i>${"●".repeat(5 - (e.calme || 3))}</i></span></button></li>`).join("")}</ol>`;
  }
  function sceaux(){
    if(!st.sceaux.length) return `<div class="m-empty"><p>Pas encore de sceau.</p><div class="m-acts"><button type="button" class="btn small" data-mgo="atelier:sigil">Faire un sigil</button><button type="button" class="btn ghost small" data-mgo="atelier:sceau">Tracer sur un carré</button></div></div>`;
    return `<div class="m-scs">${st.sceaux.map(x => `<article class="m-sc"><div class="m-sc-art">${x.kind === "kamea" ? sceauSeul(x.pl, x.mot) : x.kind === "compo" && window.MagieSigil ? window.MagieSigil.fromSaved(x) : sigilSVG(spareLetters(x.mot, x.sv).keep, x.v || 0, {old:true})}</div>
      <p class="m-sc-d">${x.kind === "kamea" ? `Sur le carré ${PL[x.pl].nom === "Lune" ? "de la Lune" : "de " + PL[x.pl].nom}` : "Sigil"} · ${fmt(new Date(x.t), {day:"numeric", month:"short", year:"numeric"})}</p>
      <p class="m-sc-txt" hidden>« ${h(x.mot)} »</p><div class="m-acts"><button type="button" class="linkbtn" data-mreveal>Voir la phrase</button><button type="button" class="linkbtn danger" data-mscdel="${x.id}">Supprimer</button></div></article>`).join("")}</div>
      <p class="help m-left">Dans la méthode de Spare, on oublie la phrase une fois le sigil chargé : elle reste cachée ici, tu peux la révéler plus tard pour faire le point.</p>`;
  }
  function reglages(){
    const L = lieu();
    return `<section class="m-card"><h3>Le lieu</h3><p>Les heures planétaires sont calculées pour <b>${h(L.nom)}</b>, avec le lever et le coucher réels du soleil. Le lieu est le même qu'en astrologie.</p><div class="m-acts start"><button type="button" class="btn ghost small" data-mastro="moi">Changer de lieu</button></div></section>
      <section class="m-card"><h3>La sauvegarde</h3><p>La sauvegarde d'Arcanes emporte aussi ton carnet, tes sceaux et ta progression en magie. Elle se fait depuis l'espace du tarot.</p><div class="m-acts start"><button type="button" class="btn ghost small" data-mtarot="journal">Ouvrir la sauvegarde</button></div></section>
      <section class="m-card"><h3>Effacer</h3><p>Efface ton carnet, tes sceaux et ta progression en magie, sur cet appareil seulement.</p><div class="m-acts start"><button type="button" class="linkbtn danger" data-mwipe>Tout effacer</button></div></section>`;
  }

  /* ================================================================
     LES SCHÉMAS (dans les leçons, et en grand dans l'atelier)
     ================================================================ */
  const chipsPl = (cur, attr = "data-spl") => `<div class="m-plchips" role="group" aria-label="Choisir une planète">${D.PLANETES.map(p => `<button type="button" class="m-plc${cur === p.id ? " on" : ""}" ${attr}="${p.id}" style="--pc:${p.hex}" aria-pressed="${cur === p.id}"><span class="ag mg">${p.gl}${T}</span><span class="l">${p.nom}</span></button>`).join("")}</div>`;
  const schemas = {
    defs(fig){
      const C = [["Frazer, 1890","Une science fausse","La magie applique deux lois : le semblable produit le semblable, et ce qui a été en contact reste lié."],
        ["Mauss et Hubert, 1902","Un rite privé","La magie est un rite hors du culte organisé : privé, secret, parfois défendu."],
        ["Crowley, 1929","La Volonté","La science et l'art de provoquer des changements conformément à la Volonté."],
        ["Dion Fortune","La conscience","L'art de provoquer des changements dans la conscience, conformément à la volonté."]];
      fig.innerHTML = `<div class="m-flips">${C.map(([a, t, d], i) => `<button type="button" class="m-flip" data-fl="${i}" aria-pressed="false"><span class="fr"><small>${a}</small><b>${t}</b><i>Touche pour lire</i></span><span class="bk">${d}</span></button>`).join("")}</div><figcaption>Quatre définitions, quatre angles : le monde, la société, la volonté, la conscience.</figcaption>`;
      qa("[data-fl]", fig).forEach(b => b.onclick = () => b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")));
    },
    echelle(fig){
      const draw = m => m === "frazer"
        ? `<svg viewBox="0 0 320 170" class="m-sv" role="img" aria-label="L'échelle de Frazer"><path d="M20 150h90v-40h90v-40h90" class="m-sv-l"/><text x="65" y="138" class="m-sv-t">Magie</text><text x="155" y="98" class="m-sv-t">Religion</text><text x="245" y="58" class="m-sv-t">Science</text><path d="M30 52 L170 34" class="m-sv-a" marker-end="url(#m-arr)"/><text x="104" y="24" class="m-sv-s">le « progrès » selon Frazer</text><defs><marker id="m-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="m-sv-af"/></marker></defs></svg>`
        : `<svg viewBox="0 0 320 170" class="m-sv" role="img" aria-label="La lagune et la haute mer selon Malinowski"><rect x="12" y="30" width="140" height="120" rx="8" class="m-sv-box"/><rect x="168" y="30" width="140" height="120" rx="8" class="m-sv-box dark"/><text x="82" y="54" class="m-sv-t">La lagune</text><text x="238" y="54" class="m-sv-t lt">La haute mer</text><path d="M30 110 q15 -8 30 0 t30 0 t30 0 t30 0" class="m-sv-w"/><path d="M186 110 q15 -22 30 0 t30 0 t30 0 t30 0" class="m-sv-w lt"/><text x="82" y="138" class="m-sv-s">technique seule</text><text x="238" y="138" class="m-sv-s lt">technique + rite</text></svg>`;
      fig.innerHTML = `<div class="sc-seg m-seg" role="group"><button type="button" data-em="frazer" aria-pressed="true">Frazer, 1890</button><button type="button" data-em="mali" aria-pressed="false">Malinowski, 1925</button></div><div class="m-sv-host">${draw("frazer")}</div><figcaption></figcaption>`;
      const cap1 = {frazer:"Une échelle : la magie serait un premier stade, dépassé par la religion puis par la science. On ne pense plus ainsi.", mali:"Un partage des tâches : là où la technique suffit, pas de rite ; là où l'on risque sa vie, la magie prend le relais."};
      const set = m => { q1(".m-sv-host", fig).innerHTML = draw(m); q1("figcaption", fig).textContent = cap1[m]; qa("[data-em]", fig).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.em === m))); };
      qa("[data-em]", fig).forEach(b => b.onclick = () => set(b.dataset.em)); set("frazer");
    },
    souffle(fig){ fig.innerHTML = `<div class="m-breath-host"></div><figcaption>Choisis ton rythme et la longueur de l'inspiration. Lance quelques cycles, puis essaie le rituel guidé en entier.</figcaption>`; breath(q1(".m-breath-host", fig), {cycles:4, compact:true}); },
    mondes(fig){
      const M = [["intellectuel","Le monde intellectuel","Les anges, les intelligences, les idées, et au sommet le divin. Le mage y accède par la religion et la contemplation."],
        ["celeste","Le monde céleste","Les étoiles et les sept planètes, avec leurs nombres et leurs figures. On y travaille par l'astrologie et les mathématiques."],
        ["elementaire","Le monde élémentaire","Les quatre éléments, les pierres, les plantes, les animaux, le corps. On y agit par la magie naturelle et la médecine."]];
      fig.innerHTML = `<div class="m-mondes">${M.map(([k, t, d], i) => `<button type="button" class="m-monde m${i}" data-mo="${k}"><b>${t}</b></button>`).join("")}</div><p class="m-mo-d"></p><figcaption>Agrippa, La Philosophie occulte, livre I, chapitre 1 : chaque monde reçoit les vertus de celui du dessus.</figcaption>`;
      const set = k => { const x = M.find(m => m[0] === k); q1(".m-mo-d", fig).innerHTML = `<b>${x[1]}.</b> ${x[2]}`; qa("[data-mo]", fig).forEach(b => b.classList.toggle("on", b.dataset.mo === k)); };
      qa("[data-mo]", fig).forEach(b => b.onclick = () => set(b.dataset.mo)); set("celeste");
    },
    signatures(fig){
      const S = K.SIGNATURES, orgs = [...S].sort(() => Math.random() - .5); let pick = null, okN = 0;
      fig.innerHTML = `<div class="m-match"><div>${S.map((s, i) => `<button type="button" class="m-mt a" data-ma="${i}"><b>${s.chose}</b><small>${s.forme}</small></button>`).join("")}</div><div>${orgs.map(s => `<button type="button" class="m-mt b" data-mb="${S.indexOf(s)}">${cap(s.organe)}</button>`).join("")}</div></div><figcaption>Touche une plante, puis l'organe que sa forme « signe ». Un jeu d'histoire, pas un conseil de santé.</figcaption>`;
      qa("[data-ma]", fig).forEach(b => b.onclick = () => { if(b.classList.contains("ok")) return; pick = +b.dataset.ma; qa("[data-ma]", fig).forEach(x => x.classList.toggle("sel", x === b)); });
      qa("[data-mb]", fig).forEach(b => b.onclick = () => { if(pick == null || b.classList.contains("ok")) return; const a = q1(`[data-ma="${pick}"]`, fig);
        if(+b.dataset.mb === pick){ a.classList.add("ok"); b.classList.add("ok"); a.classList.remove("sel"); okN++; if(okN === S.length) q1("figcaption", fig).textContent = "Les quatre signatures. La médecine moderne n'en retient aucune : la forme ne dit rien de l'effet."; }
        else { b.classList.add("ko"); setTimeout(() => b.classList.remove("ko"), 600); } pick = null; });
    },
    chaine(fig){
      let cur = "soleil";
      const draw = () => { const p = PL[cur]; const L = [["L'astre", p.nom, p.gl], ["Le jour", cap(p.jour)], ["Le métal", cap(p.metal.split(" (")[0])], ["La pierre", cap(p.pierre)], ["Les plantes", cap(p.plantes)], ["Le parfum", cap(p.parfum)], ["La couleur", cap(p.couleur)]];
        q1(".m-chain", fig).innerHTML = L.map(([k, v, g], i) => `<li style="--pc:${p.hex}"><span class="k">${k}</span><span class="v">${g ? `<span class="ag mg" style="color:${p.hex}">${g}${T}</span> ` : ""}${v}</span></li>`).join("");
        qa("[data-spl]", fig).forEach(b => { b.classList.toggle("on", b.dataset.spl === cur); b.setAttribute("aria-pressed", String(b.dataset.spl === cur)); }); };
      fig.innerHTML = chipsPl(cur) + `<ol class="m-chain"></ol><figcaption>De l'astre à la pierre : une « chaîne » au sens des néoplatoniciens.</figcaption>`;
      qa("[data-spl]", fig).forEach(b => b.onclick = () => { cur = b.dataset.spl; draw(); }); draw();
    },
    heptagramme(fig){
      let hr = 0; const start = "saturne";
      const draw = () => { const day = D.CHALD[(D.CHALD.indexOf(start) + Math.floor(hr/24)*3) % 7], hp = D.CHALD[(D.CHALD.indexOf(start) + hr) % 7];
        const drawn = []; for(let d = 0; d <= Math.floor(hr/24); d++) drawn.push(D.CHALD[(D.CHALD.indexOf(start) + d*3) % 7]);
        q1(".m-hh", fig).innerHTML = heptaSVG({day, hour:hp, drawn, dayNames:true, hourStep:hr, hourFrom:hr ? D.CHALD[(D.CHALD.indexOf(start) + hr - 1) % 7] : hp});
        q1(".m-hh-t", fig).innerHTML = `Heure <b>${hr % 24 + 1}</b> du <b>${PL[day].jour}</b> : heure ${PL[hp].nom === "Lune" ? "de la Lune" : "de " + PL[hp].nom}.${hr % 24 === 0 && hr ? ` <em>Un nouveau jour commence : trois rangs plus loin.</em>` : ""}`; };
      fig.innerHTML = `<div class="m-hh"></div><p class="m-hh-t"></p><div class="m-acts"><button type="button" class="btn ghost small" data-hh="1">+1 heure</button><button type="button" class="btn small" data-hh="24">+1 jour</button><button type="button" class="btn ghost small" data-hh="0">Recommencer</button></div><figcaption>Le trait doré suit les jours : samedi, dimanche, lundi… jusqu'à refermer l'étoile en sept jours.</figcaption>`;
      qa("[data-hh]", fig).forEach(b => b.onclick = () => { const v = +b.dataset.hh; hr = v ? Math.min(hr + v, 24*7) : 0; draw(); }); draw();
    },
    heures(fig){
      const now = new Date(), H = hoursOf(now);
      if(!H){ fig.innerHTML = `<p class="help">Les heures n'ont pas pu être calculées.</p>`; return; }
      fig.innerHTML = `<div class="m-hbar">${H.hours.map(x => `<span class="${x.jour ? "j" : "n"}${x.i === H.cur ? " on" : ""}" style="--pc:${PL[x.pl].hex};flex:${(x.end - x.start)/36e5}" title="${fmt(x.start, HM)} · ${PL[x.pl].nom}"><span class="ag mg">${PL[x.pl].gl}${T}</span></span>`).join("")}</div>
        <div class="m-hbar-l"><span>Lever ${fmt(H.rise, HM)}</span><span>Coucher ${fmt(H.set, HM)}</span><span>Lever ${fmt(H.next, HM)}</span></div>
        <figcaption>Les 24 heures d'aujourd'hui pour ${h(lieu().nom)} : remarque comme les heures de jour et de nuit n'ont pas la même longueur.</figcaption>`;
    },
    caracteres(fig){
      let cur = "venus";
      fig.innerHTML = `<div class="m-cars">${D.PLANETES.map(p => `<button type="button" class="m-car" data-car="${p.id}" style="--pc:${p.hex}"><span class="ag mg">${p.gl}${T}</span><b>${p.verbe}</b></button>`).join("")}</div><div class="m-car-d"></div><figcaption>Chaque planète en un verbe. Touche pour lire ce qu'elle gouverne, et son ombre.</figcaption>`;
      const set = id => { cur = id; const p = PL[id]; q1(".m-car-d", fig).innerHTML = `<h4>${pg(id)} ${p.nom} · ${p.mot}</h4><p>${cap(p.domaines)}.</p><p class="help m-left">Son ombre : ${p.ombre}.</p>`; qa("[data-car]", fig).forEach(b => b.classList.toggle("on", b.dataset.car === id)); };
      qa("[data-car]", fig).forEach(b => b.onclick = () => set(b.dataset.car)); set(cur);
    },
    kamea(fig){
      let cur = "saturne", sel = null;
      const draw = () => { const M = D.KAMEAS[cur], n = M.length, sum = n*(n*n + 1)/2;
        const hl = sel == null ? null : sel.t === "r" ? (i, j) => i === sel.k : sel.t === "c" ? (i, j) => j === sel.k : sel.t === "d" ? (i, j) => i === j : (i, j) => i + j === n - 1;
        q1(".m-kh", fig).innerHTML = kameaSVG(cur, {hl});
        const vals = sel == null ? null : sel.t === "r" ? M[sel.k] : sel.t === "c" ? M.map(r => r[sel.k]) : sel.t === "d" ? M.map((r, i) => r[i]) : M.map((r, i) => r[n - 1 - i]);
        q1(".m-ks", fig).innerHTML = vals ? `${vals.join(" + ")} = <b>${sum}</b>` : `Carré ${PL[cur].nom === "Lune" ? "de la Lune" : "de " + PL[cur].nom} : ${n} × ${n} cases, <b>${sum}</b> par ligne, <b>${n*n*(n*n + 1)/2}</b> au total. Touche une case pour voir sa ligne.`;
        qa("[data-spl]", fig).forEach(b => { b.classList.toggle("on", b.dataset.spl === cur); b.setAttribute("aria-pressed", String(b.dataset.spl === cur)); });
        qa("[data-kc]", fig).forEach(r => r.onclick = () => { const [i, j] = r.dataset.kc.split(",").map(Number); sel = sel && sel.t === "r" && sel.k === i ? {t:"c", k:j} : {t:"r", k:i}; draw(); }); };
      fig.innerHTML = chipsPl(cur) + `<div class="m-kh"></div><p class="m-ks"></p><div class="m-acts"><button type="button" class="btn ghost small" data-kd="d">Diagonale</button><button type="button" class="btn ghost small" data-kd="a">Autre diagonale</button></div><figcaption>Les carrés d'Agrippa, livre II, chapitre 22. Toutes les lignes, colonnes et diagonales donnent la même somme.</figcaption>`;
      qa("[data-spl]", fig).forEach(b => b.onclick = () => { cur = b.dataset.spl; sel = null; draw(); });
      qa("[data-kd]", fig).forEach(b => b.onclick = () => { sel = {t:b.dataset.kd}; draw(); }); draw();
    },
    sceau(fig, o = {}){
      let cur = o.pl && PL[o.pl] ? o.pl : "venus", mot = "harmonie";
      fig.innerHTML = `<div class="m-form inline"><label>Un mot<input type="text" maxlength="24" value="${mot}" data-smot></label></div>${chipsPl(cur)}<div class="m-kh big"></div><p class="m-ks"></p>${o.full ? `<div class="m-acts"><button type="button" class="btn small" data-ssave>Garder ce sceau dans le carnet</button></div>` : ""}<figcaption>Adaptation moderne : A = 1, B = 2… Z = 26 ; au-delà de la plus grande case, on additionne les chiffres. Un cercle au départ, une barre à l'arrivée.</figcaption>`;
      const draw = () => { const n = D.KAMEAS[cur].length, nums = sceauNums(mot, n);
        q1(".m-kh", fig).innerHTML = nums.length ? kameaSVG(cur, {path:nums, anim:true}) : kameaSVG(cur);
        q1(".m-ks", fig).innerHTML = nums.length ? nums.map(x => `<span class="m-kv"><b>${x.c}</b>${x.v}</span>`).join("") : "Écris un mot.";
        qa("[data-spl]", fig).forEach(b => { b.classList.toggle("on", b.dataset.spl === cur); b.setAttribute("aria-pressed", String(b.dataset.spl === cur)); }); };
      q1("[data-smot]", fig).oninput = e => { mot = e.target.value; draw(); };
      qa("[data-spl]", fig).forEach(b => b.onclick = () => { cur = b.dataset.spl; draw(); });
      const sv = q1("[data-ssave]", fig); if(sv) sv.onclick = () => { if(!norm(mot).replace(/[^A-Z]/g, "")) return; st.sceaux.unshift({id:uid(), t:Date.now(), kind:"kamea", pl:cur, mot:mot.trim()}); save(); sv.textContent = "Gardé dans le carnet ✓"; sv.disabled = true; };
      draw();
    },
    election(fig, o = {}){
      let cur = o.pl && PL[o.pl] ? o.pl : "jupiter";
      fig.innerHTML = chipsPl(cur) + `<div class="m-el"></div><figcaption>Règles retenues : l'heure de la planète, une Lune croissante, la planète dans un signe où elle est forte (domicile ou exaltation) et pas rétrograde. Elles viennent du Picatrix et de la tradition des élections ; elles sont simplifiées.</figcaption>`;
      const run = () => { qa("[data-spl]", fig).forEach(b => { b.classList.toggle("on", b.dataset.spl === cur); b.setAttribute("aria-pressed", String(b.dataset.spl === cur)); });
        const host = q1(".m-el", fig); host.innerHTML = `<p class="help">Calcul des trente prochains jours…</p>`;
        setTimeout(() => { host.innerHTML = electionHTML(cur, o.full ? 6 : 3); bindLinks(host); }, 30); };
      qa("[data-spl]", fig).forEach(b => b.onclick = () => { cur = b.dataset.spl; run(); }); run();
    },
    frise(fig){
      const F = [["juive","IIe–VIe s.","Sefer Yetsirah","Le Livre de la formation : 10 sephiroth et 22 lettres."],["juive","vers 1280","Le Zohar","Composé en Castille, en grande partie par Moïse de León."],
        ["chret","1486","Pic de la Mirandole","900 thèses, dont des thèses magiques et kabbalistiques."],["chret","1517","Reuchlin","De arte cabalistica."],["chret","1652","Kircher","L'Arbre de vie dans l'Œdipe égyptien, avec la disposition reprise ensuite."],
        ["herm","1856","Éliphas Lévi","Relie les 22 atouts du tarot aux 22 lettres."],["herm","1888","Golden Dawn","Un système de correspondances universel."],["herm","1935","Dion Fortune","La Kabbale mystique."]];
      fig.innerHTML = `<div class="m-frise">${F.map(([k, d, t, x], i) => `<button type="button" class="m-fr ${k}" data-fr="${i}"><span class="d">${d}</span><b>${t}</b></button>`).join("")}</div><div class="m-fr-l"><span class="juive">Kabbale juive</span><span class="chret">Kabbale chrétienne</span><span class="herm">Kabbale hermétique</span></div><p class="m-fr-d"></p>`;
      const set = i => { q1(".m-fr-d", fig).innerHTML = `<b>${F[i][2]}, ${F[i][1].replace(/\.$/, "")}.</b> ${F[i][3]}`; qa("[data-fr]", fig).forEach(b => b.classList.toggle("on", +b.dataset.fr === i)); };
      qa("[data-fr]", fig).forEach(b => b.onclick = () => set(+b.dataset.fr)); set(0);
    },
    arbre(fig, o = {}){
      const K = window.MAGIE_KAB; let mode = o.mode || "lettres", lect = o.lect || "";
      fig.innerHTML = `<div class="sc-seg m-seg" role="group" aria-label="Affichage des sentiers"><button type="button" data-tm="lettres">Lettres</button><button type="button" data-tm="lames">Lames</button><button type="button" data-tm="nums">Numéros</button></div>
        ${K ? `<div class="m-lectbar" role="group" aria-label="Façons de lire l'Arbre"><span class="eyebrow">Lire l'Arbre</span>${K.LECTURES.map(l => `<button type="button" class="chip" data-lect="${l.id}">${l.t}</button>`).join("")}</div>` : ""}
        <div class="m-treewrap"><div class="m-treehost"></div><div class="m-lectp" aria-live="polite"></div></div>
        <figcaption>Disposition et attributions de la Golden Dawn. Touche une sphère, un sentier ou Daath. Les traits épais sont les lettres mères, les moyens les doubles, les fins les simples.</figcaption>
        ${o.full && K ? `<div class="m-lettres-in"></div>` : ""}`;
      const draw = () => { q1(".m-treehost", fig).innerHTML = treeSVG({mode, lect}); qa("[data-tm]", fig).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tm === mode)));
        qa("[data-lect]", fig).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lect === lect)));
        const L = K && K.LECTURES.find(x => x.id === lect), pn = q1(".m-lectp", fig);
        pn.innerHTML = L ? `<h3>${L.t}</h3><p>${L.txt}</p><p class="m-lectr">${L.regle}</p>${lect === "eclair" ? `<div class="m-acts"><button type="button" class="btn small" data-flash>Relancer l'Éclair</button></div>` : ""}` : (K ? `<p class="help m-left">Choisis une façon de lire l'Arbre : piliers, triades, mondes, descente, remontée ou voiles.</p>` : `<div class="m-acts"><button type="button" class="btn small" data-flash>L'Éclair</button></div>`);
        const fb = q1("[data-flash]", fig); if(fb) fb.onclick = () => { const t = q1(".m-tree", fig); t.classList.remove("flash"); void t.getBoundingClientRect(); t.classList.add("flash"); };
        bindLinks(q1(".m-treewrap", fig)); };
      qa("[data-tm]", fig).forEach(b => b.onclick = () => { mode = b.dataset.tm; draw(); });
      qa("[data-lect]", fig).forEach(b => b.onclick = () => { lect = lect === b.dataset.lect ? "" : b.dataset.lect; draw(); });
      draw();
      const li = q1(".m-lettres-in", fig); if(li){ li.innerHTML = `<h3 class="m-subh">Les vingt-deux lettres</h3><figure class="m-schema in"></figure>`; schemas.lettres(q1("figure", li)); }
    },
    arbrelect(fig){ schemas.arbre(fig, {lect:"piliers"}); },
    lettres(fig){
      const K = window.MAGIE_KAB; if(!K){ fig.innerHTML = ""; return; }
      const cl = t => t === "mère" ? "m" : t === "double" ? "d" : "s";
      const P = D.PATHS.slice().sort((a, b) => a.n - b.n);
      fig.innerHTML = `<div class="m-lgridk" dir="rtl">${P.map(p => `<button type="button" class="m-lk f-${cl(p.type)}" data-mpath="${p.n}" aria-label="${p.lettre}, ${K.GEM.std(p.heb)}, ${h(K.LETTRES[p.heb].sens)}"><b lang="he">${p.heb}</b><span>${p.lettre}</span><small>${K.GEM.std(p.heb)}</small></button>`).join("")}</div>
        <ul class="m-lkleg"><li class="f-m"><b>3 mères</b> les éléments</li><li class="f-d"><b>7 doubles</b> les planètes</li><li class="f-s"><b>12 simples</b> les signes</li></ul>
        <figcaption>De droite à gauche, comme on lit l'hébreu. Touche une lettre : le sens de son nom, sa valeur, ce que la tradition en dit, son sentier et sa lame.</figcaption>`;
      bindLinks(fig);
    },
    rencontres(fig){
      const K = window.MAGIE_KAB; if(!K){ fig.innerHTML = ""; return; } const G = K.GEM;
      fig.innerHTML = `<div class="m-renc">${K.RENCONTRES.map(r => `<article class="m-renc-i"><header><span class="m-renc-n">${G.std(r.w[0])}</span><h3>${r.t}</h3>${badge(r.st)}</header>
          <div class="m-renc-w">${r.w.map(w => `<p><b lang="he" dir="rtl">${w}</b><span>${[...w].filter(c => c !== " ").map(c => G.std(c)).join(" + ")} = <strong>${G.std(w)}</strong></span></p>`).join("")}</div><p>${r.txt}</p></article>`).join("")}</div>
        <h3 class="m-subh">Le Nom, rempli de quatre façons</h3>
        <div class="m-renc-w nom">${K.NOM.pleins.map(x => `<p><b lang="he" dir="rtl">${x[0]}</b><span>${x[0].split(" ").map(w => G.std(w)).join(" + ")} = <strong>${G.std(x[0])}</strong></span></p>`).join("")}</div>
        <p class="help m-left">Selon qu'on écrit le nom des lettres Hé et Vav avec un Yod, un Aleph ou un Hé, la « valeur pleine » du Nom change. L'école d'Isaac Louria attache ces quatre nombres aux quatre mondes. Et le Nom écrit en triangle, Yod, Yod-Hé, Yod-Hé-Vav, Yod-Hé-Vav-Hé, donne ${K.NOM.triangle.map(w => G.std(w)).join(" + ")} = ${K.NOM.triangle.reduce((a, w) => a + G.std(w), 0)}.</p>
        <h3 class="m-subh">La même idée ailleurs</h3>
        <ul class="m-ailleurs">${K.AILLEURS.map(a => `<li><b>${a[0]}</b><span>${a[1]}</span><strong>${a[2]}</strong><p>${a[3]}</p></li>`).join("")}</ul>
        <figcaption>Toutes les sommes sont recalculées par l'application. Refais-les à la main : c'est le but.</figcaption>`;
    },
    sentiers(fig){ schemas.arbre(fig, {mode:"lames"}); q1("figcaption", fig).textContent = "Chaque numéro est un atout du tarot, dans la numérotation de la Golden Dawn (la Force en VIII, la Justice en XI). Touche un sentier pour voir sa lame."; },
    corresp(fig, o = {}){
      let cur = o.pl && PL[o.pl] ? "p:" + o.pl : "p:soleil";
      fig.innerHTML = `<div class="m-corr-pick">${chipsPl(cur.slice(2))}<div class="m-elchips">${D.ELEMENTS.map(e => `<button type="button" class="m-elc" data-sel="${e.id}" style="--pc:${e.hex}">${e.nom}</button>`).join("")}</div></div><div class="m-corr-out"></div>`;
      const draw = () => { const [t, id] = cur.split(":");
        qa("[data-spl]", fig).forEach(b => { b.classList.toggle("on", t === "p" && b.dataset.spl === id); b.setAttribute("aria-pressed", String(t === "p" && b.dataset.spl === id)); });
        qa("[data-sel]", fig).forEach(b => b.classList.toggle("on", t === "e" && b.dataset.sel === id));
        const out = q1(".m-corr-out", fig);
        if(t === "p"){ const p = PL[id]; out.innerHTML = `<article class="m-card m-cc" style="--pc:${p.hex}"><div class="m-cc-h"><span class="ag mg huge" style="color:${p.hex}">${p.gl}${T}</span><div><p class="eyebrow">${cap(p.jour)}</p><h2>${p.nom}</h2><p class="m-verbe">${p.mot} Son verbe : <b>${p.verbe}</b>.</p></div><div class="m-cc-k">${kameaSVG(id, {cls:"mini"})}</div></div>
            <p>${cap(p.domaines)}.</p>${corrTable(id)}<div class="m-acts start"><button type="button" class="btn small" data-mgo="atelier:election:${id}">Choisir un moment</button><button type="button" class="btn ghost small" data-mgo="atelier:sceau:${id}">Tracer sur son carré</button><button type="button" class="btn ghost small" data-msep="${p.sephira}">Sa sephira</button></div></article>`; }
        else { const e = D.ELEMENTS.find(x => x.id === id); out.innerHTML = `<article class="m-card m-cc" style="--pc:${e.hex}"><div class="m-cc-h"><span class="m-heb huge" style="color:${e.hex}">${e.lettre}</span><div><p class="eyebrow">Élément · ${e.dir}</p><h2>${e.nom}</h2><p class="m-verbe">${cap(e.sens)}.</p></div></div>
            <dl class="m-corr"><div><dt>Point cardinal</dt><dd>${e.dir}</dd></div><div><dt>Archange</dt><dd>${e.archange}</dd></div><div><dt>Outil</dt><dd>${cap(e.outil)}</dd></div><div><dt>Suite du tarot</dt><dd>${cap(e.suite)}</dd></div>
            <div><dt>Signes</dt><dd>${e.signes}</dd></div><div><dt>Qualités</dt><dd>${cap(e.qual)}</dd></div><div><dt>Humeur</dt><dd>${cap(e.humeur)}</dd></div><div><dt>Lettre</dt><dd><span class="m-heb">${e.lettre}</span> ${e.lettreNom}</dd></div><div class="w"><dt>Couleur</dt><dd><i class="m-sw" style="background:${e.hex}"></i>${cap(e.couleur)}</dd></div></dl>
            <p class="help m-left">Attributions de la Golden Dawn ; les qualités et les humeurs viennent de la médecine antique (Galien).</p></article>`; }
        bindLinks(out); };
      qa("[data-spl]", fig).forEach(b => b.onclick = () => { cur = "p:" + b.dataset.spl; draw(); });
      qa("[data-sel]", fig).forEach(b => b.onclick = () => { cur = "e:" + b.dataset.sel; draw(); });
      draw();
    },
    boussole(fig){
      let cur = "air";
      fig.innerHTML = `<div class="m-bh"></div><div class="m-b-d"></div><figcaption>Vue de dessus, l'est en haut : c'est vers lui qu'on se tourne pour commencer.</figcaption>`;
      const draw = () => { q1(".m-bh", fig).innerHTML = boussoleSVG(cur); const e = D.ELEMENTS.find(x => x.id === cur);
        q1(".m-b-d", fig).innerHTML = `<h4 style="color:${e.hex}">${e.dir} · ${e.nom}</h4><p><b>${e.archange}</b> · ${e.outil} · ${e.suite} · ${e.signes}</p><p class="help m-left">${cap(e.sens)}.</p>`;
        qa("[data-mel]", fig).forEach(g => g.onclick = () => { cur = g.dataset.mel; draw(); }); };
      draw();
    },
    pentagramme(fig){
      let k = "bannir";
      fig.innerHTML = `<div class="sc-seg m-seg" role="group"><button type="button" data-pk="bannir">Bannir</button><button type="button" data-pk="invoquer">Invoquer</button></div><div class="m-ph"></div><figcaption></figcaption>`;
      const draw = () => { q1(".m-ph", fig).innerHTML = pentaSVG(k, {cls:"anim"}); qa("[data-pk]", fig).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.pk === k)));
        q1("figcaption", fig).textContent = k === "bannir" ? "Le pentagramme de bannissement de la Terre : on part de la pointe en bas à gauche, on monte au sommet. C'est celui du Pentagramme mineur." : "Le pentagramme d'invocation de la Terre : on part du sommet vers la pointe en bas à gauche. Même figure, sens inverse."; };
      qa("[data-pk]", fig).forEach(b => b.onclick = () => { k = b.dataset.pk; draw(); }); draw();
    },
    pilier(fig){
      let k = -1, tm = null;
      fig.innerHTML = `<div class="m-pil"><div class="m-pil-c"></div><ol class="m-pil-l">${PILIER.map((c, i) => `<li data-pi="${i}"><b>${c.nom}</b> <span>${c.lieu}</span><i>${c.dit}</i></li>`).join("")}</ol></div><div class="m-acts"><button type="button" class="btn small" data-pgo>Allumer le pilier</button></div><figcaption>Les cinq centres du Pilier du milieu, d'après Regardie (1938).</figcaption>`;
      const draw = () => { q1(".m-pil-c", fig).innerHTML = corpsSVG(k); qa("[data-pi]", fig).forEach(li => li.classList.toggle("on", +li.dataset.pi <= k)); };
      q1("[data-pgo]", fig).onclick = () => { clearInterval(tm); k = -1; draw(); tm = setInterval(() => { k++; draw(); if(k >= 5){ clearInterval(tm); } }, 900); };
      draw();
    },
    spareetapes(fig){
      const ph = "Je trouve le calme", R = spareLetters(ph, true); let s = 0;
      const steps = [
        () => `<p class="m-sp-ph">« ${ph} »</p><p class="help">1. Une phrase, au présent, à l'affirmatif.</p>`,
        () => `<p class="m-sp-ph">${R.marks.map(m => `<span class="${m.drop ? "x" : ""}">${m.c}</span>`).join("")}</p><p class="help">2. On barre les lettres en double, et ici aussi les voyelles.</p>`,
        () => `<p class="m-sp-ph keep">${R.keep.map(c => `<span>${c}</span>`).join("")}</p><p class="help">3. Il reste ${R.keep.length} lettres.</p>`,
        () => `<div class="m-sp-g">${sigilSVG(R.keep, 0, {anim:true})}</div><p class="help">4. On les superpose et on simplifie : le sens a disparu.</p>`];
      fig.innerHTML = `<div class="m-sp"></div><div class="m-acts"><button type="button" class="btn ghost small" data-sp="-1">← Étape</button><button type="button" class="btn small" data-sp="1">Étape suivante →</button></div>`;
      const draw = () => { q1(".m-sp", fig).innerHTML = steps[s](); };
      qa("[data-sp]", fig).forEach(b => b.onclick = () => { s = Math.max(0, Math.min(steps.length - 1, s + +b.dataset.sp)); draw(); }); draw();
    },
    gnose(fig){
      fig.innerHTML = `<div class="m-two"><article class="m-card"><p class="eyebrow">Gnose calme</p><h4>Le vide</h4><p>Méditation, immobilité, respiration lente, fixation d'un point ou d'un sigil jusqu'à ce que la pensée s'arrête un instant.</p><p class="help m-left">C'est celle de ce cours.</p></article>
        <article class="m-card dim"><p class="eyebrow">Gnose excitée</p><h4>Le trop-plein</h4><p>Danse, chant, rythme, épuisement : on sature les sens jusqu'à ce que la pensée lâche.</p><p class="help m-left">Décrite par Carroll ; on ne la pratique pas ici.</p></article></div>
        <figcaption>Les deux voies de la gnose selon Peter Carroll, Liber Null, 1978.</figcaption>`;
    },
    spare(fig, o = {}){
      if(window.MagieSigil) return window.MagieSigil.editor(fig, o);
      let ph = "Je suis calme et confiant", sv = true, v = 0;
      fig.innerHTML = `<div class="m-form inline"><label>Ta phrase<input type="text" maxlength="80" value="${h(ph)}" data-sph></label><label class="m-check"><input type="checkbox" data-ssv checked> Retirer aussi les voyelles</label></div>
        <p class="m-sp-ph small"></p><div class="m-sp-g big"></div><div class="m-acts"><button type="button" class="btn ghost small" data-sv>Une autre forme</button>${o.full ? `<button type="button" class="btn small" data-ssave>Garder dans le carnet</button>` : ""}</div>
        <figcaption>Chaque forme est un arrangement possible des mêmes lettres. Choisis celle qui te parle, puis oublie la phrase.</figcaption>`;
      const draw = () => { const R = spareLetters(ph, sv);
        q1(".m-sp-ph", fig).innerHTML = R.marks.length ? R.marks.map(m => `<span class="${m.drop ? "x" : ""}">${m.c}</span>`).join("") : "Écris une phrase.";
        q1(".m-sp-g", fig).innerHTML = R.keep.length ? sigilSVG(R.keep, v, {anim:true}) : ""; };
      q1("[data-sph]", fig).oninput = e => { ph = e.target.value; draw(); };
      q1("[data-ssv]", fig).onchange = e => { sv = e.target.checked; draw(); };
      q1("[data-sv]", fig).onclick = () => { v++; draw(); };
      const s2 = q1("[data-ssave]", fig); if(s2) s2.onclick = () => { if(!spareLetters(ph, sv).keep.length) return; st.sceaux.unshift({id:uid(), t:Date.now(), kind:"sigil", mot:ph.trim(), sv, v}); save(); s2.textContent = "Gardé dans le carnet ✓"; s2.disabled = true; };
      draw();
    },
    carnetmodele(fig){
      fig.innerHTML = `<article class="m-card m-sample"><p class="m-e-d">Mercredi 12 novembre · 7 h 42 · heure de Mercure · premier quartier</p><h4>Pentagramme du matin</h4>
        <p><b>Intention :</b> commencer la journée concentré.</p><p><b>Déroulé :</b> j'ai buté sur le pentagramme du nord, trop vite. Mains froides. Le calme est venu après la seconde Croix.</p><p><b>État après :</b> calme.</p></article>
        <figcaption>Une entrée type : la date, l'heure planétaire et la Lune sont remplies pour toi ; le reste, c'est toi.</figcaption>`;
    },
    etudes(fig){
      const E = [["Avant de chanter en public","Un petit rituel inventé diminue l'anxiété et améliore la performance.","Brooks et al., 2016"],["Après une perte","Les personnes qui font un rituel ressentent moins de chagrin.","Norton et Gino, 2014"],["Le piège","On se croit plus d'influence sur le hasard qu'on n'en a.","Langer, 1975"],["L'autre piège","Une description vague semble écrite pour soi.","Forer, 1949"]];
      fig.innerHTML = `<div class="m-studies">${E.map(([t, d, r], i) => `<article class="m-study${i > 1 ? " warn" : ""}"><b>${t}</b><p>${d}</p><small>${r}</small></article>`).join("")}</div><figcaption>Deux effets mesurés, deux biais connus.</figcaption>`;
    },
    signaux(fig){
      fig.innerHTML = `<ul class="m-sig">${K.SIGNAUX.map((s, i) => `<li><label><input type="checkbox" data-sg="${i}"> <span>${s}</span></label></li>`).join("")}</ul><p class="m-sig-r" aria-live="polite"></p>`;
      const upd = () => { const n = qa("[data-sg]:checked", fig).length; q1(".m-sig-r", fig).innerHTML = n === 0 ? "Aucun signal coché." : n === 1 ? "Un signal : garde-le à l'œil, et note-le dans ton carnet." : `<b>${n} signaux.</b> Mets la pratique de côté quelques jours et parles-en à quelqu'un de confiance, ou à un professionnel de santé.`; };
      qa("[data-sg]", fig).forEach(c => c.onchange = upd); upd();
    }
  };

  /* l'élection : les bonnes fenêtres d'une planète sur trente jours */
  function electionHTML(pid, nShow){
    if(!AC || !window.Astronomy) return `<p class="help">Le calcul n'est pas disponible.</p>`;
    const now = new Date(), out = []; let t = now;
    const diurnes = ["soleil","jupiter","saturne"], nocturnes = ["lune","venus","mars"];
    for(let d = 0; d < 30; d++){
      const H = hoursOf(t); if(!H) break;
      H.hours.forEach(x => { if(x.pl !== pid || x.end < now) return;
        const mid = new Date((x.start.getTime() + x.end.getTime())/2), m = AC.moonInfo(mid), e = etat(pid, mid, x.jour);
        let sc = 0; const why = [], warn = [];
        if(m.phase < 180){ sc += 2; why.push("Lune croissante"); } else warn.push("Lune décroissante");
        if(e.fort){ sc += 2; why.push(`${PL[pid].nom} ${e.dg.includes("domicile") ? "chez elle" : "exaltée"} en ${e.signe.nom}`); }
        if(e.faible){ sc -= 2; warn.push(`${PL[pid].nom} ${e.dg.includes("exil") ? "en exil" : "en chute"} en ${e.signe.nom}`); }
        if(e.retro){ sc -= 2; warn.push("rétrograde"); }
        if((diurnes.includes(pid) && x.jour) || (nocturnes.includes(pid) && !x.jour)){ sc += 1; why.push(x.jour ? "une heure de jour, sa secte" : "une heure de nuit, sa secte"); }
        out.push({x, sc, why, warn, signe:e.signe}); });
      t = new Date(H.next.getTime() + 60000);
    }
    if(!out.length) return `<p class="help">Aucune heure trouvée.</p>`;
    const best = [...out].sort((a, b) => b.sc - a.sc || a.x.start - b.x.start).slice(0, nShow).sort((a, b) => a.x.start - b.x.start);
    const nextAny = out[0];
    return `<p class="m-el-next">Prochaine heure ${PL[pid].nom === "Lune" ? "de la Lune" : "de " + PL[pid].nom} : <b>${cap(fmt(nextAny.x.start, {weekday:"long", day:"numeric", month:"long"}))}, ${fmt(nextAny.x.start, HM)} – ${fmt(nextAny.x.end, HM)}</b>.</p>
      <ol class="m-el-l">${best.map(r => `<li class="${r.sc >= 4 ? "top" : r.sc >= 2 ? "ok" : "low"}"><span class="m-el-d"><b>${cap(fmt(r.x.start, {weekday:"short", day:"numeric", month:"short"}))}</b>${fmt(r.x.start, HM)} – ${fmt(r.x.end, HM)}</span>
        <span class="m-el-w">${r.why.map(w => `<i class="y">${w}</i>`).join("")}${r.warn.map(w => `<i class="n">${w}</i>`).join("")}</span><span class="m-el-s" aria-label="score ${r.sc}">${"✦".repeat(Math.max(1, Math.min(5, r.sc)))}</span></li>`).join("")}</ol>
      <p class="help m-left">Les meilleures fenêtres des trente prochains jours, pour ${h(lieu().nom)}.</p>`;
  }

  /* la respiration en carré (animation) */
  /* ---------- la respiration réglable ----------
     Chaque rythme donne les proportions des quatre temps (inspirer, retenir, rester plein → expirer, rester vide).
     Le curseur fixe la durée de l'inspiration en secondes ; les autres temps suivent la proportion.
     « Sur mesure » ouvre quatre curseurs. Le réglage est gardé dans la mémoire de la Magie. */
  const BR_LAB = ["Inspire","Retiens","Expire","Reste vide"];
  const BR_RY = [
    {id:"carre", nom:"Le carré", r:[1,1,1,1], d:"Quatre temps égaux. La base de tout le cours."},
    {id:"triangle", nom:"Le triangle", r:[1,1,1,0], d:"Inspirer, retenir, expirer, sans rester vide. Plus doux que le carré."},
    {id:"coherence", nom:"Cohérence", r:[1,0,1,0], d:"Inspirer et expirer à égalité, sans retenir. À cinq secondes, six souffles par minute."},
    {id:"478", nom:"4-7-8", r:[1,1.75,2,0], d:"Une expiration deux fois plus longue que l'inspiration, pour s'apaiser avant de dormir."},
    {id:"libre", nom:"Sur mesure", r:null, d:"Règle toi-même chaque temps."}];
  const BR_DUR = [2,3,5,10];
  const brGet = () => { const d = {ry:"carre", base:5, lib:[5,5,5,5], min:3, vib:true, son:false}; return Object.assign(d, st.souffle && typeof st.souffle === "object" ? st.souffle : {}); };
  const brPhases = c => { if(c.ry === "libre") return c.lib.map(x => Math.max(0, Math.min(12, +x || 0)));
    const ry = BR_RY.find(r => r.id === c.ry) || BR_RY[0]; return ry.r.map(x => Math.round(x*c.base*2)/2); };
  let brAudio = null;
  const brTone = (f) => { try{ brAudio = brAudio || new (window.AudioContext || window.webkitAudioContext)(); const a = brAudio, o = a.createOscillator(), g = a.createGain();
    o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(.08, a.currentTime + .05); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + .9);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 1); }catch(e){} };
  function brShape(ph){
    /* coins : bas-gauche, haut-gauche, haut-droit, bas-droit ; un temps nul fond deux coins en une pointe */
    const top = ph[1] > 0, bot = ph[3] > 0;
    if(!top && !bot) return {circle:true};
    const BL = bot ? [-50,50] : [0,55], BR = bot ? [50,50] : [0,55], TL = top ? [-50,-50] : [0,-55], TR = top ? [50,-50] : [0,-55];
    return {pts:[BL, TL, TR, BR, BL]};
  }
  function breath(host, o = {}){
    let c = brGet(), raf = null, t0 = 0, last = -1, setOpen = false;
    const draw = () => {
      const ph = brPhases(c), cyc = ph.reduce((a, b) => a + b, 0) || 1, sh = brShape(ph), segs = ph.map((v, i) => v > 0 ? i : -1).filter(i => i >= 0);
      const N = o.cycles && o.compact ? o.cycles : Math.max(1, Math.round(c.min*60/cyc));
      const shapeSVG = sh.circle ? `<circle r="52" class="m-br-sq"/><circle r="52" class="m-br-prog" transform="rotate(90)"/>`
        : `<path d="M${sh.pts.map(p => p.join(" ")).join(" L")} Z" class="m-br-sq"/><path d="M${sh.pts.map(p => p.join(" ")).join(" L")}" class="m-br-prog"/>`;
      const lens = sh.circle ? [52*Math.PI, 0, 52*Math.PI, 0] : sh.pts.slice(1).map((p, i) => Math.hypot(p[0] - sh.pts[i][0], p[1] - sh.pts[i][1])), LT = lens.reduce((a, b) => a + b, 0), cum = lens.map((_x, i) => lens.slice(0, i).reduce((a, b) => a + b, 0));
      const ry = BR_RY.find(r => r.id === c.ry) || BR_RY[0];
      host.innerHTML = `<div class="m-breath${o.compact ? " compact" : ""}"><div class="m-br-fig"><svg viewBox="-70 -70 140 140" aria-hidden="true">${shapeSVG}<circle r="6" class="m-br-dot" cx="${sh.circle ? 0 : sh.pts[0][0]}" cy="${sh.circle ? 52 : sh.pts[0][1]}"/></svg>
        <div class="m-br-t" aria-live="polite"><b>Prêt</b><span>${o.compact ? N + " cycles" : "≈ " + N + " cycles · " + c.min + " min"}</span></div></div>
        <div class="m-acts"><button type="button" class="btn small" data-br>Commencer</button></div>
        <details class="m-br-set"${setOpen ? " open" : ""}><summary><span><b>${ry.nom}</b> · ${ph.filter(Boolean).map(v => v + " s").join(" · ")}${o.compact ? "" : ` · ${c.min} min`}</span><i>Régler</i></summary><div class="m-br-in">
          <div class="m-chips m-br-ry" role="group" aria-label="Le rythme">${BR_RY.map(r => `<button type="button" class="chip small${r.id === c.ry ? " on" : ""}" data-bry="${r.id}" aria-pressed="${r.id === c.ry}">${r.nom}</button>`).join("")}</div>
          <p class="m-br-d">${ry.d}</p>
          ${c.ry === "libre" ? `<div class="m-br-lib">${BR_LAB.map((l, i) => `<label class="m-br-rg"><span>${l}<b>${ph[i]} s</b></span><input type="range" min="${i % 2 ? 0 : 2}" max="12" step="1" value="${ph[i]}" data-brl="${i}"></label>`).join("")}</div>`
            : `<label class="m-br-rg"><span>Inspiration<b>${ph[0]} s</b></span><input type="range" min="3" max="10" step="1" value="${c.base}" data-brb></label>`}
          <p class="m-br-sum">${ph.map((v, i) => v ? `${BR_LAB[i].toLowerCase()} ${v} s` : "").filter(Boolean).join(" · ")} — un souffle complet dure ${Math.round(cyc)} s</p>
          ${o.compact ? "" : `<div class="m-br-dur" role="group" aria-label="La durée"><span>Durée</span>${BR_DUR.map(m => `<button type="button" class="chip small${m === c.min ? " on" : ""}" data-brm="${m}">${m} min</button>`).join("")}</div>`}
          <div class="m-br-opt">${"vibrate" in navigator ? `<label class="m-check"><input type="checkbox" data-brv${c.vib ? " checked" : ""}> Vibrer à chaque temps</label>` : ""}<label class="m-check"><input type="checkbox" data-brs${c.son ? " checked" : ""}> Son doux</label></div>
          <p class="help m-br-safe">Si la tête tourne, reviens à un rythme plus court. On ne force jamais une rétention.</p>
        </div></details></div>`;
      const dot = q1(".m-br-dot", host), prog = q1(".m-br-prog", host); prog.style.strokeDasharray = f1(LT); prog.style.strokeDashoffset = f1(LT); const lb = q1(".m-br-t b", host), sub = q1(".m-br-t span", host), btn = q1("[data-br]", host);
      const pos = (i, f) => { if(sh.circle){ const a = (90 + (i === 0 ? f : 1 + f)*180)*rad; return [52*Math.cos(a), 52*Math.sin(a)]; }
        const a = sh.pts[i], b = sh.pts[i + 1]; return [a[0] + (b[0] - a[0])*f, a[1] + (b[1] - a[1])*f]; };
      const stop = () => { cancelAnimationFrame(raf); raf = null; btn.textContent = "Recommencer"; host.classList.remove("on"); };
      const tick = ts => { if(!host.isConnected){ cancelAnimationFrame(raf); return; }
        const el = (ts - t0)/1000, tot = cyc*N;
        if(el >= tot){ lb.textContent = "Terminé"; sub.textContent = `${N} cycles`; stop(); last = -1; if(o.onEnd) o.onEnd(); return; }
        const k = Math.floor(el/cyc), inC = el - k*cyc; let i = 0, acc = 0; while(i < 3 && inC >= acc + ph[i]){ acc += ph[i]; i++; }
        const f = ph[i] ? (inC - acc)/ph[i] : 1, [x, y] = pos(sh.circle ? (i === 0 ? 0 : 1) : i, f);
        dot.setAttribute("cx", f1(x)); dot.setAttribute("cy", f1(y));
        prog.style.strokeDashoffset = f1(LT - (cum[i] + f*lens[i]));
        if(i !== last){ last = i; if(c.vib && navigator.vibrate) try{ navigator.vibrate(i === 0 ? 60 : 30); }catch(e){} if(c.son) brTone([392, 523, 330, 262][i]); host.dataset.ph = i; }
        lb.textContent = BR_LAB[i]; sub.textContent = `${Math.ceil(ph[i] - (inC - acc))} · cycle ${k + 1} sur ${N}`;
        raf = requestAnimationFrame(tick); };
      btn.onclick = () => { if(raf){ stop(); lb.textContent = "En pause"; return; } t0 = performance.now(); last = -1; btn.textContent = "Arrêter"; host.classList.add("on"); raf = requestAnimationFrame(tick); };
      const det = q1(".m-br-set", host); det.ontoggle = () => { setOpen = det.open; };
      const keep = () => { st.souffle = c; save(); if(raf){ cancelAnimationFrame(raf); raf = null; } setOpen = true; draw(); };
      qa("[data-bry]", host).forEach(b => b.onclick = () => { c.ry = b.dataset.bry; if(c.ry === "libre" && !st.souffle?.lib) c.lib = brPhases(Object.assign({}, c, {ry:"carre"})); keep(); });
      qa("[data-brm]", host).forEach(b => b.onclick = () => { c.min = +b.dataset.brm; keep(); });
      const bb = q1("[data-brb]", host); if(bb){ bb.oninput = () => { c.base = +bb.value; const p = brPhases(c); bb.previousElementSibling.querySelector("b").textContent = p[0] + " s"; }; bb.onchange = keep; }
      qa("[data-brl]", host).forEach(r => { r.oninput = () => { r.previousElementSibling.querySelector("b").textContent = r.value + " s"; }; r.onchange = () => { c.lib[+r.dataset.brl] = +r.value; keep(); }; });
      const v = q1("[data-brv]", host); if(v) v.onchange = () => { c.vib = v.checked; st.souffle = c; save(); };
      q1("[data-brs]", host).onchange = e => { c.son = e.target.checked; st.souffle = c; save(); if(c.son) brTone(392); };
    };
    draw();
  }

  /* ================================================================
     LE RITUEL GUIDÉ (plein écran)
     ================================================================ */
  let rite = null;
  function openRite(key, arg){
    const R = D.RITUELS[key]; if(!R) return;
    close();
    let ov = q1("#m-rite"); if(!ov){ ov = document.createElement("div"); ov.id = "m-rite"; ov.className = "m-rite"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); document.body.appendChild(ov); }
    const H = hoursOf(new Date()), pl = arg && PL[arg] ? arg : (H && H.cur >= 0 ? H.hours[H.cur].pl : "soleil");
    let steps = R.etapes, sous = "";
    if(R.build){ const b = R.build(pl, arg); steps = b.steps || b; sous = b.sous || ""; }
    else if(R.planet){ const p = PL[pl]; steps = [
      {t:"S'installer", txt:`Assieds-toi confortablement. Devant toi, imagine — ou pose — quelque chose de la couleur ${p.nom === "Lune" ? "de la Lune" : "de " + p.nom} : ${p.couleur}.`, vis:"glyph", d:40},
      {t:"Respirer la couleur", txt:`À chaque inspiration, laisse cette couleur emplir ta poitrine. À chaque expiration, laisse-la s'étendre autour de toi.`, vis:"glyph", d:60},
      {t:"Le signe", txt:`Regarde le glyphe ${p.nom === "Lune" ? "de la Lune" : "de " + p.nom}, sans effort, comme on regarde une flamme. ${p.contemple}`, vis:"glyph", d:90},
      {t:"Le verbe", txt:`Répète intérieurement, lentement : « ${cap(p.verbe)} ». Laisse venir les images, sans les retenir.`, dire:cap(p.verbe), vis:"glyph", d:60},
      {t:"Revenir", txt:"Laisse la couleur pâlir. Bouge les mains, ouvre les yeux. Note dans ton carnet ce qui est venu.", vis:"glyph", d:30}]; }
    rite = {key, R, steps, i:R.souffle ? 0 : -1, auto:false, t0:0, pl, tm:null, sous, arg};
    ov.style.setProperty("--pc", PL[pl].hex);
    ov.hidden = false; document.body.classList.add("locked", "m-riting");
    drawRite();
  }
  function riteVis(v, pl){
    if(!v) return "";
    const [k, a] = v.split(":"), n = a != null ? +a : null;
    if(k === "croix") return croixSVG(n);
    if(k === "pose") return croixSVG(-1);
    if(k === "penta") return cercleRitSVG(n, "penta");
    if(k === "cercle" || k === "anges" || k === "etoile") return cercleRitSVG(3, k);
    if(k === "corps") return corpsSVG(n, {labels:true});
    if(k === "glyph") return `<div class="m-rite-glyph" style="color:${PL[pl].hex}"><span class="ag mg">${PL[pl].gl}${T}</span></div>`;
    if(EXT.vis[k]) return EXT.vis[k](n, pl, a);
    return "";
  }
  function drawRite(){
    const ov = q1("#m-rite"), r = rite; if(!ov || !r) return;
    clearTimeout(r.tm);
    if(r.R.souffle){
      ov.innerHTML = `<div class="m-rite-in"><header><p class="eyebrow">${r.R.statut} · ${r.R.duree}</p><h2>${r.R.nom}</h2><button type="button" class="m-rite-x" data-rx aria-label="Fermer">×</button></header>
        <div class="m-rite-body"><p class="m-rite-intro">${r.R.intro}</p><div class="m-rite-br"></div></div>
        <footer><button type="button" class="btn ghost small" data-rnote>Noter dans le carnet</button></footer></div>`;
      breath(q1(".m-rite-br", ov), {cycles:r.R.cycles, onEnd:() => { if(EXT.afterRite) try{ EXT.afterRite(r.key, r); }catch(e){} }});
    } else if(r.i < 0){
      ov.innerHTML = `<div class="m-rite-in"><header><p class="eyebrow">${r.R.statut} · ${r.R.duree}</p><h2>${r.R.nom}${r.R.planet ? ` · ${PL[r.pl].nom}` : ""}${r.sous ? ` · ${r.sous}` : ""}</h2><button type="button" class="m-rite-x" data-rx aria-label="Fermer">×</button></header>
        <div class="m-rite-body"><div class="m-rite-vis">${riteVis(r.steps[0].vis, r.pl)}</div><p class="m-rite-intro">${r.R.intro}</p><p class="help">${r.steps.length} étapes. Tu peux avancer toi-même, ou laisser le minuteur passer d'une étape à l'autre.</p>
          ${r.R.planet ? `<div class="m-rite-pl">${chipsPl(r.pl, "data-rpl")}</div>` : ""}</div>
        <footer><label class="m-check"><input type="checkbox" data-rauto${r.auto ? " checked" : ""}> Minuteur</label><button type="button" class="btn" data-rgo="0">Commencer</button></footer></div>`;
    } else {
      const s = r.steps[r.i], last = r.i === r.steps.length - 1;
      ov.innerHTML = `<div class="m-rite-in"><header><p class="eyebrow">${r.R.nom} · ${r.i + 1} / ${r.steps.length}</p><h2>${s.t}</h2><button type="button" class="m-rite-x" data-rx aria-label="Fermer">×</button></header>
        <div class="m-rite-dots">${r.steps.map((_, k) => `<i class="${k < r.i ? "d" : k === r.i ? "c" : ""}"></i>`).join("")}</div>
        <div class="m-rite-body"><div class="m-rite-vis">${riteVis(s.vis, r.pl)}</div><p class="m-rite-txt">${s.txt}</p>${s.dire ? `<p class="m-rite-dire">${s.dire}</p>` : ""}${s.trad ? `<p class="m-rite-trad">${s.trad}</p>` : ""}</div>
        ${r.auto && s.d ? `<div class="m-rite-time"><i style="animation-duration:${s.d}s"></i></div>` : ""}
        <footer><button type="button" class="btn ghost small" data-rgo="${r.i - 1}"${r.i === 0 ? " disabled" : ""}>←</button><label class="m-check"><input type="checkbox" data-rauto${r.auto ? " checked" : ""}> Minuteur</label>
          ${last ? `<button type="button" class="btn" data-rnote>Terminer et noter</button>` : `<button type="button" class="btn" data-rgo="${r.i + 1}">Suivant</button>`}</footer></div>`;
      if(r.auto && s.d && !last) r.tm = setTimeout(() => { if(rite === r && r.i === r.steps.indexOf(s)){ r.i++; drawRite(); } }, s.d*1000);
    }
    if(r.R.onStep) try{ r.R.onStep(r, ov); }catch(e){}
    q1("[data-rx]", ov).onclick = closeRite;
    qa("[data-rgo]", ov).forEach(b => b.onclick = () => { r.i = Math.max(0, +b.dataset.rgo); drawRite(); });
    qa("[data-rauto]", ov).forEach(c => c.onchange = () => { r.auto = c.checked; drawRite(); });
    qa("[data-rpl]", ov).forEach(b => b.onclick = () => { const k = r.key; openRite(k, b.dataset.rpl); });
    qa("[data-rnote]", ov).forEach(b => b.onclick = () => { const nom = r.R.nom + (r.R.planet ? " · " + PL[r.pl].nom : "") + (r.sous ? " · " + r.sous : "");
      if(r.R.onEnd) try{ r.R.onEnd(r); }catch(e){}
      if(EXT.afterRite) try{ EXT.afterRite(r.key, r); }catch(e){}
      closeRite(); cn = {edit:"new", prefill:"", ref:null, tab:"entrees", titre:nom}; mView("carnet"); const t = q1('#v-m-carnet input[name="titre"]'); if(t){ t.value = nom; } const ty = q1('#v-m-carnet select[name="type"]'); if(ty) ty.value = r.R.planet ? "contemplation" : "rituel"; });
  }
  function closeRite(){ const ov = q1("#m-rite"); if(rite){ clearTimeout(rite.tm); if(rite.R.onClose) try{ rite.R.onClose(rite); }catch(e){} } rite = null; if(ov){ ov.hidden = true; ov.innerHTML = ""; } document.body.classList.remove("locked", "m-riting"); }
  document.addEventListener("keydown", e => { if(e.key === "Escape" && rite) closeRite(); });

  /* ================================================================
     LES LIENS COMMUNS
     ================================================================ */
  function bindLinks(root){
    qa("[data-mpl]", root).forEach(b => { const f = () => planetSheet(b.dataset.mpl); b.onclick = f; b.onkeydown = e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); f(); } }; });
    qa("[data-mdaath]", root).forEach(b => { b.onclick = daathSheet; b.onkeydown = e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); daathSheet(); } }; });
    qa("[data-msep]", root).forEach(b => { const f = () => sepSheet(+b.dataset.msep); b.onclick = f; b.onkeydown = e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); f(); } }; });
    qa("[data-mpath]", root).forEach(b => { if(b.getAttribute("pointer-events") === "none") return; const f = () => pathSheet(+b.dataset.mpath); b.onclick = f; b.onkeydown = e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); f(); } }; });
    qa("[data-mrite]", root).forEach(b => b.onclick = () => { const [k, a] = b.dataset.mrite.split(":"); openRite(k, a); });
    qa("[data-mtool]", root).forEach(b => b.onclick = () => { at = {tool:b.dataset.mtool || null, arg:null}; renderAtelier(); window.scrollTo({top:0}); });
    qa("[data-mgo]", root).forEach(b => b.onclick = () => go(b.dataset.mgo));
    qa("[data-mmod]", root).forEach(b => b.onclick = () => { ev = {mod:b.dataset.mmod || null, lec:null, quiz:false}; renderEcole(); window.scrollTo({top:0}); });
    qa("[data-mlec]", root).forEach(b => b.onclick = () => { const [m, i] = b.dataset.mlec.split(":"); ev = {mod:m, lec:+i, quiz:false}; renderEcole(); window.scrollTo({top:0}); });
    qa("[data-mquiz]", root).forEach(b => b.onclick = () => { ev = {mod:b.dataset.mquiz, lec:null, quiz:true}; qz = null; renderEcole(); window.scrollTo({top:0}); });
    qa("[data-mread]", root).forEach(b => b.onclick = () => { const id = b.dataset.mread, g0 = grade().g; if(!st.done.includes(id)){ st.done.push(id); save(); }
      const g1 = grade().g; if(g1 !== g0 && EXT.onGrade) setTimeout(() => EXT.onGrade(g1, g0), 350);
      const nx = b.dataset.mnext; if(nx.startsWith("quiz:")){ ev = {mod:nx.slice(5), lec:null, quiz:true}; qz = null; } else { const [m, i] = nx.split(":"); ev = {mod:m, lec:+i, quiz:false}; } renderEcole(); window.scrollTo({top:0}); });
    qa("[data-mnote]", root).forEach(b => b.onclick = () => { const l = K.MODULES.flatMap(m => m.lecons).find(x => x.id === b.dataset.mnote); cn = {edit:"new", prefill:l ? l.carnet + "\n" : "", ref:l ? l.t : null, tab:"entrees"}; mView("carnet"); });
    qa("[data-mcn]", root).forEach(b => b.onclick = () => { cn = {edit:b.dataset.mcn || null, prefill:null, ref:null, tab:cn.tab || "entrees"}; renderCarnet(); window.scrollTo({top:0}); });
    qa("[data-mdel]", root).forEach(b => b.onclick = () => { if(b.dataset.armed !== "1"){ b.dataset.armed = "1"; b.textContent = "Toucher encore pour supprimer"; return; } st.carnet = st.carnet.filter(x => x.id !== b.dataset.mdel); save(); cn = {edit:null, tab:"entrees"}; renderCarnet(); });
    qa("[data-mwipe]", root).forEach(b => b.onclick = () => { if(b.dataset.armed !== "1"){ b.dataset.armed = "1"; b.textContent = "Toucher encore : tout sera effacé"; return; } const v = st.vue; st = DEF(); st.vue = v; save(); renderCarnet(); });
    qa("[data-mastro]", root).forEach(b => b.onclick = () => { close(); if(window.ArcanesAstro) window.ArcanesAstro.switchTo("astro", b.dataset.mastro); });
    qa("[data-mtarot]", root).forEach(b => b.onclick = () => { close(); if(window.ArcanesAstro) window.ArcanesAstro.switchTo("tarot", b.dataset.mtarot); });
  }
  function go(s){
    const [v, a, b] = s.split(":"); close();
    if(EXT.go[v]) return EXT.go[v](a, b);
    if(v === "atelier"){ at = {tool:a || null, arg:b || null}; mView("atelier"); }
    else if(v === "carnet"){ cn = a === "new" ? {edit:"new", prefill:null, ref:null, tab:"entrees"} : {edit:null, tab:a || "entrees"}; mView("carnet"); }
    else mView(v);
  }

  /* ================================================================
     L'UNIVERS : entrer, sortir, naviguer
     ================================================================ */
  const redraw = () => { if(typeof drawBackground === "function") try{ drawBackground(); }catch(e){} };
  function mView(v){
    if(!VIEWS.includes(v)) v = "moment";
    if(!on) return enter(v);
    st.vue = v; save();
    const rite_ = v === "moment", was = document.documentElement.classList.contains("u-rite");
    document.documentElement.classList.toggle("u-rite", rite_); document.body.classList.toggle("u-rite", rite_);
    if(rite_ !== was) redraw();
    qa(".view").forEach(s => s.hidden = s.id !== "v-m-" + v);
    qa("button", mNav).forEach(b => b.setAttribute("aria-current", b.dataset.mview === v ? "page" : "false"));
    try{ history.replaceState(null, "", "#magie-" + v); }catch(e){}
    if(v !== "moment") clearTimeout(momTimer);
    if(v === "moment") renderMoment(); if(v === "atelier") renderAtelier(); if(v === "ecole") renderEcole(); if(v === "histoire") renderHistoire(); if(v === "carnet") renderCarnet();
    if(EXT.onView) try{ EXT.onView(v); }catch(e){}
    window.scrollTo({top:0});
  }
  function init(){
    if(inited) return true;
    const tNav = q1(".top .nav"); if(!tNav) return false;
    mNav = document.createElement("nav"); mNav.className = "nav mnav"; mNav.setAttribute("aria-label", "Sections de la magie"); mNav.hidden = true;
    mNav.innerHTML = VIEWS.map(v => `<button type="button" data-mview="${v}">${ICO[v]}<span class="l-long">${LAB[v][0]}</span><span class="l-short">${LAB[v][1]}</span></button>`).join("");
    const last = q1(".top .anav") || tNav; last.after(mNav);
    qa("button", mNav).forEach(b => b.onclick = () => { const v = b.dataset.mview;
      if(v === "atelier" && st.vue === "atelier") at = {tool:null, arg:null};
      if(v === "ecole" && st.vue === "ecole"){ ev = {mod:null, lec:null, quiz:false}; if(EXT.ecoleReset) EXT.ecoleReset(); }
      if(v === "carnet") cn = {edit:null, tab:cn.tab || "entrees"};
      mView(v); });
    const main = q1("main");
    VIEWS.forEach(v => { const s = document.createElement("section"); s.className = "view m-view"; s.id = "v-m-" + v; s.hidden = true; main.appendChild(s); });
    document.addEventListener("visibilitychange", () => { if(!document.hidden && on && st.vue === "moment") renderMoment(); });
    inited = true; return true;
  }
  function enter(v){
    if(!init()) return;
    const foot = q1(".foot");
    if(!on && foot){ otherFoot = foot.innerHTML; foot.innerHTML = FOOT; }
    on = true;
    qa(".top .nav").forEach(n => n.hidden = n !== mNav);
    document.documentElement.classList.add("u-magie"); document.body.classList.add("u-magie");
    document.documentElement.classList.remove("u-astro", "u-night"); document.body.classList.remove("u-astro", "u-night");
    loadImgs();
    mView(v || (VIEWS.includes(st.vue) ? st.vue : "moment"));
  }
  /* quitter la magie : l'autre univers reprend la main (il remet lui-même sa navigation et son pied de page) */
  function leave(){
    if(!on) return;
    on = false; clearTimeout(momTimer); closeRite();
    if(mNav) mNav.hidden = true;
    document.documentElement.classList.remove("u-magie", "u-rite"); document.body.classList.remove("u-magie", "u-rite");
    const foot = q1(".foot"); if(foot && otherFoot) foot.innerHTML = otherFoot;
  }
  window.magieBackdrop = (x, w, h2, v) => {
    const wide = w > 900, dark = document.documentElement.classList.contains("u-rite"), A = (wide ? .2 : .13)*(dark ? 1 : .7);
    if(dark) return; // Le moment a déjà son horloge en heptagramme : le fond reste un ciel nu
    x.strokeStyle = v("--tree") || "#8a2a1b"; x.fillStyle = v("--tree") || "#8a2a1b"; x.lineWidth = 1; x.globalAlpha = A;
    const R = Math.min(h2*.42, 400, w*.46), cx = wide ? w - R - Math.max(36, w*.05) : w/2, cy = wide ? h2*.52 : h2*.44;
    const ring = r => { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI*2); x.stroke(); };
    ring(R); ring(R*.97); ring(R*.72); ring(R*.7);
    for(let d = 0; d < 360; d += 360/28){ const a = d*rad; x.beginPath(); x.moveTo(cx + Math.cos(a)*R*.97, cy + Math.sin(a)*R*.97); x.lineTo(cx + Math.cos(a)*R*.9, cy + Math.sin(a)*R*.9); x.stroke(); }
    const P = i => { const a = (-90 + i*360/7)*rad; return [cx + Math.cos(a)*R*.7, cy + Math.sin(a)*R*.7]; };
    const o = [0, 3, 6, 2, 5, 1, 4]; x.beginPath(); o.forEach((i, k) => { const [px, py] = P(i); if(k) x.lineTo(px, py); else x.moveTo(px, py); }); x.closePath(); x.stroke();
    x.beginPath(); for(let i = 0; i < 7; i++){ const [px, py] = P(i); if(i) x.lineTo(px, py); else x.moveTo(px, py); } x.closePath(); x.stroke();
    x.font = `${Math.round(R/9)}px "Arcanes Symboles","Segoe UI Symbol",serif`; x.textAlign = "center"; x.textBaseline = "middle";
    D.CHALD.forEach((id, i) => { const a = (-90 + i*360/7)*rad; x.fillText(PL[id].gl + T, cx + Math.cos(a)*R*.835, cy + Math.sin(a)*R*.835); });
    x.font = `${Math.round(R/16)}px "Frank Ruhl Libre",serif`;
    "אבגדהוזחטיכלמנסעפצקרשת".split("").forEach((c, i) => { const a = (-90 + (i + .5)*360/22)*rad; x.globalAlpha = A*.8; x.fillText(c, cx + Math.cos(a)*R*1.07, cy + Math.sin(a)*R*1.07); });
    x.globalAlpha = A; x.beginPath(); x.arc(cx, cy, 3, 0, Math.PI*2); x.fill();
    x.globalAlpha = 1;
  };
  const S0 = () => st;
  window.ArcanesMagie = {enter, leave, active, view:mView, state:S0, openRite, hoursOf,
    _:{EXT, D, K, PL, T, h, cap, nb, f1, gl, pg, badge, img, IMG, CRED, sheet, close, bindLinks, moon, etat, lieu, fmt, HM, uid,
       heptaSVG, kameaSVG, treeSVG, sigilSVG, spareLetters, corpsSVG, schemas, breath, chipsPl, grade, save, st:() => st,
       go, mView, renderAtelier, renderEcole, renderCarnet, renderHistoire, renderMoment, setAt:(t, a) => { at = {tool:t, arg:a}; },
       setEv:(o) => { ev = Object.assign({mod:null, lec:null, quiz:false}, o); }, setCn:(o) => { cn = Object.assign({edit:null, prefill:null, ref:null, tab:"entrees"}, o); },
       setHv:(v) => { hv = v; }, SEP, sepSheet, pathSheet, planetSheet, active}};
  /* l'entrée directe par l'adresse (#magie-…) est gérée par astro.js, qui tient la pilule des trois arts */
})();
