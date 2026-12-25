/* Un robot parcourt la Brume.   node outils/essai-brume.js [--tel] [--fin] [--passage] [dossier]
   Sans option : il parle au chevalier, fait le tour des cinq bâtiments en marchant, essaie chaque porte, et note tout ce qui lui arrive.
   --fin : cinq lieux simulés finis (?finis=5), la brume se lève, puis il va pousser la porte du château.
   --passage : quatre lieux finis, il traverse la porte seule.   --tel : vrai pouce gauche et vrais boutons au lieu du clavier.
   Les temps sont en secondes de jeu : le rendu logiciel est bien plus lent que la vraie vie. */
const C = require('./capture.js'), fs = require('fs'); (async () => {
  const o = n => process.argv.includes('--' + n), tel = o('tel'), fin = o('fin'), pas = o('passage'), dos = process.argv.slice(2).find(a => !a.startsWith('--')) || 'captures'; fs.mkdirSync(dos, { recursive: true });
  const { s, url } = await C.serveur(), b = await C.navigateur(), p = await C.page(b, { tel, ctx: tel ? { viewport: { width: 480, height: 230 } } : { viewport: { width: 320, height: 180 } } }), nom = tel ? 'tel-' : '';
  const va = p.goto.bind(p); p.goto = u => va(u + (fin ? '&finis=5' : pas ? '&finis=4' : '') + '&px=0'); await C.entre(p, url, 'brume');
  /* les lieux pas encore livrés répondent 404 à la vérification d'existence : c'est attendu */
  const attendu = e => /404/.test(e) && (/niveaux\/(ishtar|eleusis|egypte|prague|babylone|chateau)\.js/.test(e) || /Failed to load resource/.test(e));
  await p.evaluate(([tel, fin, pas]) => {
    const g = window.__g; g.K.livres = []; /* toutes les portes restent fermées : le robot visite, il ne part pas (voir essai-trajet.js) */ const R = window.__r = { log: [], fini: '', trou: 0, bloque: 0, visites: 0, portes: [] }, cv = document.querySelector('canvas'); cv.setPointerCapture = () => { };
    const key = (c, t) => dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true })), pe = (t, x, y) => cv.dispatchEvent(new PointerEvent(t, { pointerId: 3, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true })); let m = false;
    const marche = v => { if (v === m) return; m = v; if (tel) { if (v) { pe('pointerdown', 90, 150); pe('pointermove', 90, 104) } else pe('pointerup', 90, 104) } else key('KeyW', v ? 'keydown' : 'keyup') };
    const bouton = k => { const e = document.querySelector(`.pw button[data-k="${k}"]`); if (tel) for (const t of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(t, { pointerId: 9, pointerType: 'touch', bubbles: true, cancelable: true })); else { key('Digit1', 'keydown'); key('Digit1', 'keyup') } };
    const D0 = g.DREAM, B = i => { const b = D0.bat[i]; return { n: b.l.id, x: b.px, z: b.pz, via: b.mond(0, b.devant + 6), r: 4.5, porte: 1 } };
    const L = fin ? [{ n: 'fin', attend: () => !D0.fin && D0.leve === 1 }, { n: 'chateau', x: 0, z: 19, r: 3, porte: 1 }] : pas ? [{ n: 'porte', suit: () => D0.porte || { x: 40, z: 40 }, r: 2.6, porte: 1 }] : [{ n: 'chevalier', x: 1.1, z: 131, r: 1.7, porte: 1 }, B(3), B(4), B(0), B(1), B(2)];
    let i = 0, etat = 'va', via = 0, der = g.K.T0, dn = 0, ox = 0, oz = 0, ot = g.K.T0, dit = '', flamme = g.K.T0, essais = 0; const note = t => { const n = g.K.T0; R.log.push(`${n.toFixed(0)}s ${t}`); R.trou = Math.max(R.trou, n - der); der = n };
    R.h = setInterval(() => {
      const D = g.DREAM, P = g.P, K = g.K; if (!D) return; const dl = document.getElementById('dlg'), ov = document.getElementById('ov'), T = document.getElementById('toast');
      if (D.journal.length > dn) { dn = D.journal.length; note('scène ' + D.journal[dn - 1][0]) } if (!T.hidden && T.textContent !== dit) { dit = T.textContent; note('« ' + dit + ' »') }
      if (!ov.hidden) { marche(false); note('page : ' + (ov.querySelector('h2') || {}).textContent); const q = ov.querySelector('.row .main'); q && q.click(); return }
      if (!dl.hidden) { marche(false); const t = document.getElementById('dT').textContent; if (t !== R.t) { R.t = t; R.n = 0 } else if (++R.n > 12) { if (!R.log.includes(R.d = '      ' + t)) R.log.push(R.d); dl.querySelector('.row button').click() } return }
      if (g.busy) { marche(false); der = Math.max(der, K.T0 - 1); ot = K.T0; return } const c = L[i]; if (!c) { marche(false); R.fini = 'oui'; clearInterval(R.h); return }
      if (c.attend) { if (c.attend()) { note('étape ' + c.n); i++ } return }
      if (K.T0 - flamme > 26) { flamme = K.T0; bouton('fire') } if (K.FLAME.on === false && K.T0 - flamme > 9) { flamme = K.T0; bouton('fire') }
      const cible = c.suit ? c.suit() : c, tx = !cible ? P.x : c.via && !via ? c.via[0] : cible.x, tz = !cible ? P.z - 9 : c.via && !via ? c.via[1] : cible.z, dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz);
      if (c.via && !via && d < 5) { via = 1; return } if (cible && (!c.via || via) && d < c.r) { marche(false); P.yaw = Math.atan2(-dx, -dz); const a = document.getElementById('act'); if (c.porte && !a.hidden) { note('bouton : ' + a.textContent.replace('✋', '')); R.portes.push(c.n); a.click(); R.visites++; i++; via = 0; if (c.n === 'porte') L.push({ n: 'traverse', x: P.x + dx * 4, z: P.z + dz * 4, r: 1.5 }) } else if (!c.porte) { i++; via = 0 } else if (++essais > 300) { R.fini = 'pas de bouton : ' + c.n; clearInterval(R.h) } return } essais = 0;
      /* marche droite, avec un pas de côté si quelque chose bloque */
      let yaw = Math.atan2(-dx, -dz); if (K.T0 - ot > 1.2) { const v = Math.hypot(P.x - ox, P.z - oz); if (v < 1.2 && m) { R.bloque++; R.cote = K.T0 + 1.3; R.sens = R.bloque % 2 ? 1 : -1 } ox = P.x; oz = P.z; ot = K.T0 } if (R.cote > K.T0) yaw += 1.35 * R.sens; P.yaw = yaw; marche(true)
    }, 40)
  }, [tel, fin, pas]);
  const t0 = Date.now(); let n = 0, k = 0; while (Date.now() - t0 < 540000) { await p.waitForTimeout(1000); const q = await p.evaluate(() => [window.__r.log.length, window.__r.fini, window.__g.K.T0]); if (q[0] > n) { const l = await p.evaluate(n => window.__r.log.slice(n), n); l.forEach(x => console.log(x)); n = q[0]; if (k++ % 4 === 0) await p.screenshot({ path: `${dos}/robot-brume-${nom}${k}.png`, timeout: 60000 }) } if (q[1]) break }
  const r = await p.evaluate(() => ({ ...window.__r, log: undefined, h: undefined, t: undefined, d: undefined, n: undefined, cote: undefined, sens: undefined, x: window.__g.P.x, z: window.__g.P.z })), err = p.err.filter(e => !attendu(e)); console.log(JSON.stringify({ ...r, plusLongVide: +r.trou.toFixed(1), erreurs: err, sauvegarde: await p.evaluate(() => localStorage.getItem('arcanes-brume-v1')), chemin: await p.evaluate(() => localStorage.getItem('arcanes-t2')), mes: await C.mesures(p) })); await b.close(); s.close(); process.exit(r.fini === 'oui' && !err.length ? 0 : 1)
})();
