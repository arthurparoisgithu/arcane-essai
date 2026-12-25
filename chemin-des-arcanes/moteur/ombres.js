/* Les ombres : attirer, arrêter, libérer. Utilisable dans n'importe quel niveau (niveaux/<id>.js).

   Dans build(D) :   const O = K.ombres(D, {total:6, surLibere:(n,total)=>{…}});
                     O.ajoute(x, z)            une ombre qui erre autour de ce point
                     O.ajoute(x, z, {dort:1})  elle reste sous terre jusqu'à O.reveille()
   Le reste se branche tout seul : flamme, boule de feu, dague (trait et cercle), scarabée (leurre et obole), coupe (vision).

   États : dort, leve, errante, attiree, prepare, elan, recul, arretee, etourdie, liberee.
   Options : reg (réglages ci-dessous), dessin (textures {ombre, elan, visage}), surLibere, surBruit, surArret. */
export const REGLAGES = {
  voit: 24, voitNoir: 3.2, memoire: 2.5,        // distance où la flamme attire, distance dans le noir, secondes avant l'oubli
  marche: 2.6, tourne: 1.5, tient: 3.9,         // vitesse, vitesse autour du joueur, distance où la flamme les tient
  attaquants: 2, attente: [1.2, 2.8], prepare: .8, elan: 8.5, dureeElan: .6, degats: 16, touche: 1.05,
  cercle: 3.2, dureeCercle: 6, rechargeCercle: 11, places: 2,   // le cercle ne retient que deux ombres à la fois
  etourdie: 3, portee: 3.6, obole: 4,
  etourdieFeu: 1.5, rechargeFeu: 4,             // la boule de feu disperse un groupe, mais laisse peu de temps pour l'obole
  leurre: 5, porteeLeurre: 9, rechargeLeurre: 8,
  vision: 8
};
export default K => {
  const { THREE, P, PL, FLAME, FX, SMK, POW, COARSE } = K, cl = x => Math.max(0, Math.min(1, x)), sm = x => x * x * (3 - 2 * x);
  /* ---------- la silhouette par défaut, dessinée en pixels ---------- */
  const corps = (pose) => K.pxCanvas(40, 60, g => {
    const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h) }, vis = pose === 'visage';
    const N = vis ? '#5a6474' : '#0b0d12', M = vis ? '#7c8798' : '#171b23', L = vis ? '#b4bfcc' : '#3b4452';
    let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    // demi-largeur : capuche, cou, épaules tombantes, taille, puis des lambeaux qui s'effilochent
    const F = [[3, .6], [6, 3.6], [10, 4.9], [15, 4.6], [18, 4], [21, 7.6], [25, 9.2], [34, 7.4], [42, 7.8], [50, 9.4], [59, 10.6]];
    const W = y => { for (let i = 1; i < F.length; i++) if (y <= F[i][0]) { const [a, b] = F[i - 1], [c, d] = F[i]; return b + (d - b) * (y - a) / (c - a) } return 10 };
    const bas = []; for (let x = 0; x < 40; x++) bas[x] = 48 + (Math.sin(x * 1.9) + Math.sin(x * .83 + 2)) * 3 + r() * 5;
    for (let y = 3; y < 60; y++) { const w = W(y), cx = 20 + Math.sin(y * .09) * .9;
      for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) { if (y > bas[x]) continue; const e = (x - cx + w) / (2 * w), pli = y > 24 && (x * 3 + (y >> 2)) % 11 < 2;
        px(x, y, 1, 1, e < .09 || (e > .94 && y < 40) ? L : pli ? M : e < .26 && r() < .75 ? M : N) } }
    if (pose === 'elan') for (const d of [-1, 1]) for (let i = 0; i < 13; i++) { px(20 + d * (6 + i) - 1, 22 - Math.round(i * .75), 3, 4, i % 3 ? N : M); if (i > 10) for (let k = 0; k < 3; k++) px(20 + d * (7 + i + k) - 1, 11 + k * 2, 2, 1, L) }
    if (vis) {                                                        // un visage, simple, les yeux clos
      for (let y = 8; y < 18; y++) { const w = y < 11 ? 3 : y < 15 ? 3.6 : 3.6 - (y - 14) * .7; for (let x = Math.round(20 - w); x <= Math.round(20 + w); x++) px(x, y, 1, 1, x < 20 ? '#e6d3b8' : '#c4ab8c') }
      px(17, 12, 2, 1, '#5a4632'); px(21, 12, 2, 1, '#5a4632'); px(19, 15, 3, 1, '#9a6a58'); px(16, 6, 9, 2, '#5a6474');
      px(17, 30, 7, 4, '#e6d3b8'); px(20, 30, 1, 4, '#a88e70');
    } else { px(17, 8, 7, 9, '#020203'); px(18, 7, 5, 1, '#020203'); }
  });
  const TX = {}; const tex = (dessin) => dessin || (TX.t || (TX.t = { ombre: corps(), elan: corps('elan'), visage: corps('visage') }));
  const anneau = K.pxCanvas(96, 96, g => {
    g.fillStyle = '#fff'; const P5 = []; for (let k = 0; k < 5; k++) P5.push([48 + Math.sin(k * 1.2566) * 36, 48 - Math.cos(k * 1.2566) * 36]);
    for (let a = 0; a < 6.283; a += .008) { for (const r of [45, 44, 38]) g.fillRect(48 + Math.cos(a) * r | 0, 48 + Math.sin(a) * r | 0, 1, 1) }
    for (let k = 0; k < 5; k++) { const A = P5[k], B = P5[(k + 2) % 5]; for (let t = 0; t < 1; t += .012) g.fillRect(A[0] + (B[0] - A[0]) * t | 0, A[1] + (B[1] - A[1]) * t | 0, 1, 1) }
  });
  const piece = K.pxCanvas(16, 16, g => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, y - 7.5); if (d < 7) { g.fillStyle = d > 5.6 ? '#8a5a14' : x + y < 13 ? '#ffe69a' : '#e0a838'; g.fillRect(x, y, 1, 1) } } g.fillStyle = '#7a4c10'; for (let a = 0; a < 6.3; a += .2) g.fillRect(7.5 + Math.cos(a) * 3.4 | 0, 7.5 + Math.sin(a) * 3.4 | 0, 1, 1); g.fillRect(7, 7, 2, 2) });
  const voile = K.pxCanvas(64, 16, g => { for (let x = 0; x < 64; x++) for (let y = 0; y < 16; y++) { const a = Math.pow(y / 15, 2.2) * (.35 + .65 * (((x * 7) % 11) / 10)); if (a > .04) { g.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`; g.fillRect(x, y, 1, 1) } } }); voile.wrapS = THREE.RepeatWrapping; voile.repeat.x = 3;
  const bouton = k => document.querySelector(`.pw button[data-k="${k}"]`);
  if (!document.getElementById('css-ombres')) { const s = document.createElement('style'); s.id = 'css-ombres'; s.textContent = '.pw button.pret{box-shadow:0 0 0 3px rgba(255,214,110,.9),0 0 18px 4px rgba(255,190,70,.7);animation:pret .7s steps(3) infinite alternate}@keyframes pret{to{box-shadow:0 0 0 5px rgba(255,214,110,.5),0 0 24px 8px rgba(255,190,70,.5)}}'; document.head.appendChild(s) }

  return function creer(D, o = {}) {
    const S = D.scene, G = { ...REGLAGES, ...(o.reg || {}) }, T = tex(o.dessin), E = [], gy = (x, z) => D.sol ? D.sol(x, z) : D.gy ? D.gy(x, z) : (D.floorY || 0);
    const geo = new THREE.PlaneGeometry(1.75, 2.62); geo.translate(0, 1.31, 0);
    let temps = 0, libres = 0, cercle = null, leurre = null, vision = 0, dernierVu = -9, frappe = 0;
    const V = new THREE.Vector3(), regard = () => { K.cam.getWorldDirection(V); const l = Math.hypot(V.x, V.z) || 1; return [V.x / l, V.z / l] };
    const bruit = (q, f) => { o.surBruit && o.surBruit(q, f) }; if (!D.bruit) D.bruit = bruit;

    /* le cercle au sol */
    const cM = new THREE.MeshBasicMaterial({ map: anneau, color: 0xffcf70, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
    const cO = new THREE.Mesh(new THREE.PlaneGeometry(G.cercle * 2.13, G.cercle * 2.13), cM); cO.rotation.x = -Math.PI / 2; cO.visible = false; S.add(cO);
    const cV = new THREE.Mesh(new THREE.CylinderGeometry(G.cercle, G.cercle, 1.1, 40, 1, true), new THREE.MeshBasicMaterial({ map: voile, color: 0xffc860, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); cV.position.y = .5; cV.visible = false; S.add(cV);
    const cL = new THREE.PointLight(0xffc060, 0, 9, 1.4); S.add(cL);
    /* le leurre */
    const lO = new THREE.Sprite(new THREE.SpriteMaterial({ map: piece, fog: false, depthWrite: false })), lH = new THREE.Sprite(K.addM(K.haloT, 0xffb040, .8)); lO.scale.setScalar(.34); lH.scale.setScalar(1.5); lO.visible = lH.visible = false; S.add(lO, lH);

    function ajoute(x, z, q = {}) {
      const f = new THREE.Group(); f.position.set(x, gy(x, z), z); S.add(f);
      const m = new THREE.MeshBasicMaterial({ map: T.ombre, alphaTest: .5, side: THREE.DoubleSide }), c = new THREE.Mesh(geo, m); f.add(c);
      const au = new THREE.Sprite(K.addM(K.haloT, 0x5a78a8, .3)); au.position.set(0, 1.5, -.45); au.scale.set(2.7, 3.5, 1); au.renderOrder = -1; f.add(au);
      const yM = new THREE.MeshBasicMaterial({ color: 0x9ab4e0, fog: false }), yx = []; for (const d of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(.075, .055), yM); e.position.set(d * .095, 2.1, .02); c.add(e); yx.push(e) }
      const mk = new THREE.Sprite(new THREE.SpriteMaterial({ map: piece, fog: false, depthTest: false })); mk.scale.setScalar(.36); mk.position.y = 3; mk.visible = false; mk.renderOrder = 5; f.add(mk);
      const e = { f, c, m, au, yM, yx, mk, x0: x, z0: z, st: q.dort ? 'dort' : 'errante', t: 0, cd: 1 + Math.random() * 2, ph: Math.random() * 6, vx: 0, vz: 0, nom: q.nom || '', sens: Math.random() < .5 ? 1 : -1, bx: x, bz: z };
      f.visible = !q.dort; E.push(e); return e;
    }
    const pose = (e, st, t = 0) => { e.st = st; e.t = t };
    const immobile = e => e.st === 'arretee' || e.st === 'etourdie', active = e => !['dort', 'leve', 'liberee', 'partie'].includes(e.st);
    const dist = e => Math.hypot(P.x - e.f.position.x, P.z - e.f.position.z);
    function candidat() { const [fx, fz] = regard(); let b = null, bs = 1e9; for (const e of E) { if (!immobile(e)) continue; const p = e.f.position, dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz); if (d > G.obole) continue; const dot = (dx * fx + dz * fz) / (d || 1); if (dot < .25 && d > 1.2) continue; const s = d - dot; if (s < bs) { bs = s; b = e } } return b }
    function arrete(e, st, t) { if (!active(e)) return; const avant = e.st; pose(e, st); e.fin = t; e.vx = e.vz = 0; if (avant !== st) { K.tone(st === 'arretee' ? [220, 330] : [180, 140], 'triangle', .5, .06, .05); o.surArret && o.surArret(e, st) } }
    function libere(e) {
      pose(e, 'liberee'); libres++; e.m.map = T.visage; e.m.needsUpdate = true; e.yx.forEach(y => y.visible = false); e.mk.visible = false; e.m.fog = false; e.m.needsUpdate = true;
      const p = e.f.position; for (let i = 0; i < 40; i++) FX.emit(p.x + (Math.random() - .5) * 1.2, p.y + Math.random() * 2.2, p.z + (Math.random() - .5) * 1.2, (Math.random() - .5) * .8, .8 + Math.random() * 2.4, (Math.random() - .5) * .8, 1.2 + Math.random() * 1.2, 0xffe6a0, 0x805010, -.4);
      K.tone([392, 493.9, 587.3, 784, 987.8], 'sine', 2.6, .07, .11); K.brume.ombres = (K.brume.ombres || 0) + 1; K.sauve(); o.surLibere && o.surLibere(libres, o.total || E.length, e);
    }

    const api = D.ombres = {
      E, G, ajoute, get libres() { return libres }, get restantes() { return E.filter(e => e.st !== 'liberee' && e.st !== 'partie').length }, get cercleActif() { return cercle }, get leurreActif() { return leurre }, get vision() { return vision }, candidat,
      reveille(n = 99) { for (const e of E) if (e.st === 'dort' && n-- > 0) { pose(e, 'leve'); e.f.visible = true; e.f.position.set(e.x0, gy(e.x0, e.z0), e.z0); e.dl = Math.random() * .8; } },
      /* --- branchements appelés par le moteur --- */
      cercle() {                                                       // dague maintenue
        if (POW.st.cd.sword > 0) { K.toast('Le cercle se reforme…', 1200); return false }
        cercle = { x: P.x, z: P.z, t: 0 }; cO.position.set(P.x, gy(P.x, P.z) + .05, P.z); cL.position.set(P.x, gy(P.x, P.z) + .8, P.z); cO.visible = cV.visible = true; cV.position.set(P.x, gy(P.x, P.z) + .55, P.z);
        POW.st.cdM = { ...(POW.st.cdM || {}), sword: G.rechargeCercle }; POW.st.cd.sword = G.rechargeCercle; K.sfxNoise(.5, 700, 3200, .16); K.tone([293.7, 440, 587.3], 'triangle', 1.6, .07, .07); K.SHAKE.a = Math.max(K.SHAKE.a, .03);
        for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; FX.emit(P.x + Math.cos(a) * G.cercle, gy(P.x, P.z) + .1, P.z + Math.sin(a) * G.cercle, 0, .8 + Math.random(), 0, .7, 0xffe090, 0x804010, 1) } return true
      },
      trait() {                                                        // dague, coup bref
        const [fx, fz] = regard(); D.bruit('dague', .6); let any = 0;
        for (const e of E) { if (!active(e)) continue; const p = e.f.position, dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz) || 1; if (d > G.portee || (dx * fx + dz * fz) / d < .35) continue; any = 1;
          for (let i = 0; i < 12; i++) FX.emit(p.x - dx / d * .3, p.y + 1.4, p.z - dz / d * .3, (Math.random() - .5) * 5, Math.random() * 3, (Math.random() - .5) * 5, .3, 0xffffff, 0x6080c0, 4);
          if (e.st === 'prepare' || e.st === 'elan') { arrete(e, 'etourdie', G.etourdie); e.vx = dx / d * 5; e.vz = dz / d * 5; K.tone([880, 1320], 'triangle', .5, .09, .04); K.SHAKE.a = Math.max(K.SHAKE.a, .06) }
          else if (!immobile(e)) { pose(e, 'recul'); e.fin = .7; e.vx = dx / d * 5.5; e.vz = dz / d * 5.5 } }
        if (any) K.sfxNoise(.2, 900, 260, .25, 1)
      },
      scarabee() { if (candidat()) return 'obole'; if (POW.st.cd.coin > 0) { K.toast('Le scarabée se recharge…', 1200); return null } return 'leurre' },
      lance() {
        const e = candidat(); if (e) { const p = e.f.position; for (let i = 0; i < 10; i++) FX.emit(P.x + (p.x - P.x) * i / 10, P.y - .3, P.z + (p.z - P.z) * i / 10, 0, .4, 0, .5, 0xffe08a, 0x805010, 0); libere(e); return }
        const [fx, fz] = regard(); let d = G.porteeLeurre; let x = P.x + fx * d, z = P.z + fz * d; if (D.R < 1e4) { const l = Math.hypot(x, z); if (l > D.R - 1) { x *= (D.R - 1) / l; z *= (D.R - 1) / l } }
        leurre = { x, z, x0: P.x, z0: P.z, t: 0 }; lO.visible = lH.visible = true; POW.st.cdM = { ...(POW.st.cdM || {}), coin: G.rechargeLeurre }; POW.st.cd.coin = G.rechargeLeurre; K.sfxNoise(.25, 1200, 2600, .1)
      },
      coupe() { vision = G.vision; K.tone([440, 554.4, 659.3], 'sine', 2.4, .05, .2) },
      touche(s) { const p = s.g.position; let h = false; for (const e of E) { if (!active(e)) continue; const q = e.f.position; if (Math.hypot(p.x - q.x, p.z - q.z) < .9 + s.size && p.y < q.y + 3 && p.y > q.y - .3) { h = true; break } } if (h) for (const e of E) { if (!active(e)) continue; const q = e.f.position; if (Math.hypot(p.x - q.x, p.z - q.z) < 1.7 + s.size * 2.4) { const d = Math.hypot(q.x - P.x, q.z - P.z) || 1; arrete(e, 'etourdie', G.etourdieFeu + s.size * .8); e.vx = (q.x - P.x) / d * 7; e.vz = (q.z - P.z) / d * 7 } } return h },
      tir() { POW.st.cdM = { ...(POW.st.cdM || {}), fire: G.rechargeFeu }; POW.st.cd.fire = G.rechargeFeu },
      repos() { cercle = leurre = null; cO.visible = cV.visible = lO.visible = lH.visible = false; cL.intensity = 0; vision = 0; for (const e of E) if (active(e) || e.st === 'leve') { e.f.position.set(e.x0, gy(e.x0, e.z0), e.z0); pose(e, 'errante'); e.cd = 3 } },

      tick(dt) {
        temps += dt; const gele = K.busy || PL.dead, luit = FLAME.on && FLAME.k > .4; if (vision > 0) vision -= dt;
        /* cercle */
        if (cercle) { cercle.t += dt; const u = cercle.t / G.dureeCercle, a = cl(cercle.t / .25), z = cl((1 - u) * 5); cM.opacity = a * z * (.75 + .25 * Math.sin(temps * 9)) * (u > .75 && Math.sin(temps * 26) > .2 ? .35 : 1); cO.rotation.z = temps * .25; cO.scale.setScalar(.6 + .4 * sm(a)); cL.intensity = 9 * a * z; cV.material.opacity = cM.opacity * .8; cV.scale.set(1, sm(a), 1); voile.offset.x = temps * .06; if (u >= 1) { cercle = null; cO.visible = cV.visible = false; cL.intensity = 0; K.sfxNoise(.3, 900, 200, .08) } }
        /* leurre */
        if (leurre) { leurre.t += dt; const u = cl(leurre.t / .55), x = leurre.x0 + (leurre.x - leurre.x0) * u, z = leurre.z0 + (leurre.z - leurre.z0) * u, y = gy(x, z) + .35 + Math.sin(u * Math.PI) * 2.2 + (u >= 1 ? Math.sin(temps * 5) * .08 : 0); lO.position.set(x, y, z); lH.position.copy(lO.position); lO.material.rotation = u < 1 ? temps * 14 : 0; lH.material.opacity = .5 + .3 * Math.sin(temps * 8); if (Math.random() < dt * 12) FX.emit(x, y, z, (Math.random() - .5) * .6, .8, (Math.random() - .5) * .6, .8, 0xffd070, 0x603008, -.2); if (leurre.t > G.leurre + .55) { leurre = null; lO.visible = lH.visible = false } }
        const cd = gele ? null : candidat(), b = bouton('coin'); if (b) b.classList.toggle('pret', !!cd);
        frappe = 0; for (const e of E) if (e.st === 'prepare' || e.st === 'elan') frappe++;

        for (const e of E) {
          const f = e.f, p = f.position; if (e.st === 'dort' || e.st === 'partie') continue; e.t += dt; e.ph += dt;
          let dx = P.x - p.x, dz = P.z - p.z, d = Math.hypot(dx, dz) || .01; f.rotation.y = Math.atan2(dx, dz); let sy = 1, sx = 1, dy = 0;
          if (e.st === 'liberee') { const u = e.t; e.c.rotation.x = Math.sin(cl(u / .9) * Math.PI) * .28; dy = u > 1.2 ? (u - 1.2) * (u - 1.2) * .7 : 0; e.au.material.color.set(0xffd890); e.au.material.opacity = .5 * cl(3.2 - u); if (u > 1.4 && !e.tr) { e.tr = 1; e.m.transparent = true; e.m.alphaTest = .02; e.m.needsUpdate = true } if (e.tr) e.m.opacity = cl((3 - u) / 1.5); if (Math.random() < dt * 14) FX.emit(p.x + (Math.random() - .5), p.y + dy + Math.random() * 2, p.z + (Math.random() - .5), 0, 1, 0, .9, 0xffe6a0, 0x604010, -.4); e.c.position.y = dy; if (u > 3) { pose(e, 'partie'); f.visible = false } continue }
          if (e.st === 'leve') { const u = cl((e.t - (e.dl || 0)) / 1.3); sy = Math.max(.01, sm(u)); if (Math.random() < dt * 30 && u < 1) SMK.emit(p.x + (Math.random() - .5), p.y + .1, p.z + (Math.random() - .5), (Math.random() - .5), 1.4, (Math.random() - .5), .9, 0x2a2c30, 0x08090a, 1); if (u >= 1) pose(e, 'errante') }
          else if (!gele) {
            let vx = 0, vz = 0; const vu = luit ? d < G.voit : d < G.voitNoir; if (vu) e.vu = temps; const connait = temps - (e.vu ?? -9) < (luit ? .6 : G.memoire);
            if (leurre && leurre.t > .5 && !immobile(e) && e.st !== 'elan') { const lx = leurre.x - p.x, lz = leurre.z - p.z, l = Math.hypot(lx, lz) || .01; if (l < 18) { if (e.st === 'prepare') pose(e, 'attiree'); if (l > 1.5) { vx = lx / l * G.marche * 1.25; vz = lz / l * G.marche * 1.25 } else { vx = -lz / l * .8 * e.sens; vz = lx / l * .8 * e.sens } e.cd = Math.max(e.cd, 1); e.vu = -9; e.occ = 1 } else e.occ = 0 } else e.occ = 0;
            if (!e.occ) switch (e.st) {
              case 'errante': if (connait) { pose(e, 'attiree'); e.cd = G.attente[0] + Math.random() * (G.attente[1] - G.attente[0]); K.sfxNoise(.5, 160, 90, .1) } else { if (Math.hypot(e.bx - p.x, e.bz - p.z) < .5 || e.t > 6) { const a = Math.random() * 6.28, r = Math.random() * 4; e.bx = e.x0 + Math.cos(a) * r; e.bz = e.z0 + Math.sin(a) * r; e.t = 0 } const l = Math.hypot(e.bx - p.x, e.bz - p.z) || 1; vx = (e.bx - p.x) / l * .8; vz = (e.bz - p.z) / l * .8 } break;
              case 'attiree': if (!connait) { pose(e, 'errante'); e.bx = p.x; e.bz = p.z; break } { const tient = luit ? G.tient : 1.6, w = d > tient + .4 ? 1 : d < tient - .3 ? -.8 : 0; vx = dx / d * G.marche * w; vz = dz / d * G.marche * w; if (d < tient + 2) { vx += -dz / d * G.tourne * e.sens; vz += dx / d * G.tourne * e.sens; e.cd -= dt; if (e.cd <= 0 && frappe < G.attaquants) { pose(e, 'prepare'); frappe++; K.tone([140, 210], 'sawtooth', .5, .04, .12) } } } break;
              case 'prepare': vx = -dx / d * .5; vz = -dz / d * .5; if (e.t > G.prepare) { pose(e, 'elan'); e.vx = dx / d * G.elan; e.vz = dz / d * G.elan; e.tap = 0; K.sfxNoise(.35, 260, 900, .2) } break;
              case 'elan': vx = e.vx; vz = e.vz; if (!e.tap && d < G.touche) { e.tap = 1; K.hurtPlayer(G.degats);} if (e.t > G.dureeElan) { pose(e, 'recul'); e.fin = .9; e.vx = vx * .25; e.vz = vz * .25; e.cd = G.attente[0] + Math.random() * (G.attente[1] - G.attente[0]) } break;
              case 'recul': vx = e.vx; vz = e.vz; e.vx *= Math.pow(.03, dt); e.vz *= Math.pow(.03, dt); if (e.t > e.fin) { pose(e, 'attiree'); e.vu = temps } break;
              case 'arretee': if (!cercle) { pose(e, 'recul'); e.fin = .8; e.vx = -dx / d; e.vz = -dz / d; e.cd = 1.4 } break;
              case 'etourdie': vx = e.vx; vz = e.vz; e.vx *= Math.pow(.01, dt); e.vz *= Math.pow(.01, dt); if (e.t > e.fin) { pose(e, 'attiree'); e.vu = temps; e.cd = 1.2 } break;
            }
            /* le cercle les prend au bord */
            if (cercle && active(e) && e.st !== 'arretee' && E.filter(q => q.st === 'arretee').length >= G.places) { if (!cercle.plein && Math.hypot(p.x - cercle.x, p.z - cercle.z) < G.cercle + 1) { cercle.plein = 1; o.surPlein && o.surPlein() } }
            else if (cercle && active(e) && e.st !== 'arretee') { const ax = p.x - cercle.x, az = p.z - cercle.z, l = Math.hypot(ax, az) || .01, n = Math.hypot(ax + vx * dt, az + vz * dt); if (l < G.cercle + .15 || n < G.cercle) { p.x = cercle.x + ax / l * (G.cercle + .1); p.z = cercle.z + az / l * (G.cercle + .1); vx = vz = 0; arrete(e, 'arretee', 99); for (let i = 0; i < 14; i++) FX.emit(p.x, p.y + Math.random() * 2, p.z, (Math.random() - .5) * 2, 1 + Math.random(), (Math.random() - .5) * 2, .6, 0xffe090, 0x804010, 2) } }
            if (e.st !== 'arretee') { for (const q of E) if (q !== e && active(q)) { const ax = p.x - q.f.position.x, az = p.z - q.f.position.z, l = Math.hypot(ax, az); if (l < 1.3 && l > .01) { vx += ax / l * (1.3 - l) * 3; vz += az / l * (1.3 - l) * 3 } } p.x += vx * dt; p.z += vz * dt;
              if (D.col) for (const [cx, cz, r] of D.col) { const q = Math.hypot(p.x - cx, p.z - cz) || .01; if (q < r) { p.x = cx + (p.x - cx) / q * r; p.z = cz + (p.z - cz) / q * r } } if (D.R < 1e4) { const l = Math.hypot(p.x, p.z); if (l > D.R) { p.x *= D.R / l; p.z *= D.R / l } } p.y = gy(p.x, p.z) }
          }
          /* ce qu'on voit */
          const clair = vision > 0; const mp = clair ? T.visage : (e.st === 'prepare' || e.st === 'elan') ? T.elan : T.ombre; if (e.m.map !== mp) e.m.map = mp; if (e.m.fog === clair) { e.m.fog = !clair; e.m.needsUpdate = true } e.yx.forEach(y => y.visible = !clair && e.st !== 'etourdie');
          const [ec, ac, ao] = e.st === 'prepare' ? [Math.sin(temps * 40) > 0 ? 0xffffff : 0xff6030, 0xff5020, .55 + .3 * cl(e.t / G.prepare)] : e.st === 'elan' ? [0xffffff, 0xff4010, .8] : e.st === 'arretee' ? [0xffd070, 0xffb840, .6] : e.st === 'etourdie' ? [0, 0x70a0ff, .6] : e.st === 'attiree' ? [0xff9048, 0xa04018, .4] : [0x9ab4e0, 0x5a78a8, .28];
          e.yM.color.set(ec); e.au.material.color.set(clair ? 0xb8d0ff : ac); e.au.material.opacity = ao;
          if (e.st === 'prepare') { const u = cl(e.t / G.prepare); sy *= 1 - .12 * Math.sin(u * Math.PI) + .08 * u; sx = 1 + .1 * u } if (e.st === 'elan') { sy *= .94; sx = 1.12 } if (e.st === 'arretee') e.c.position.x = Math.sin(temps * 34) * .02; else e.c.position.x = 0;
          e.c.rotation.z = e.st === 'etourdie' ? Math.sin(temps * 5) * .13 : 0; e.c.position.y = Math.sin(e.ph * 2.2) * .06 + .04; e.c.scale.set(sx, sy, 1); e.mk.visible = e === cd; e.mk.position.y = 3 + Math.sin(temps * 6) * .1;
          if (Math.random() < dt * 3) SMK.emit(p.x + (Math.random() - .5) * .8, p.y + .15, p.z + (Math.random() - .5) * .8, 0, .5, 0, 1, 0x101218, 0x000000, -.2);
        }
      }
    };
    const av = D.shotHit; D.shotHit = s => api.touche(s) || !!(av && av(s));
    /* mourir : on se relève près d'ici, les ombres libérées le restent */
    if (!D.onDie) D.onDie = async () => { PL.dead = true; K.busy = true; K.fondu(1); await K.wait(1100); const r = D.reprise || D.spawn; P.x = r[0]; P.z = r[1]; if (r[2] !== undefined) P.yaw = r[2]; PL.hp = PL.max; PL.shield = 0; PL.cups = Math.max(1, PL.cups); D.morts = (D.morts || 0) + 1; api.repos(); K.HUD.hp(); K.fondu(0); await K.wait(700); K.busy = false; PL.dead = false; o.surMort && o.surMort(D.morts) };
    PL.hp = PL.max; PL.cups = 3; PL.dead = false; POW.st.cd.sword = POW.st.cd.coin = 0; K.HUD.hp();
    return api;
  }
};
