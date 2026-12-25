/* Le marais gris : la salle d'essai du combat. Des blocs, aucune texture, tout est jouable. */
export default K => ({
  title: "Le marais gris", bg: 0x1a1e24, dens: .026, fog: '#20262e', R: 30, spawn: [0, 25, 0], torche: 1.15, danger: true,
  intro: ["Salle d'essai. Huit ombres se sont perdues ici.", "On ne les tue pas. On les attire, on les arrête, on les libère."],
  build(D) {
    K.lieu("Salle d'essai"); const { THREE, mesh, lam, COARSE } = K, S = D.scene; let sd = 5; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    S.add(new THREE.HemisphereLight(0x8a98ac, 0x1c1e22, .95)); const dl = new THREE.DirectionalLight(0x9ab0d0, .5); dl.position.set(-20, 30, -30); S.add(dl);
    const damier = K.pxCanvas(32, 32, g => { g.fillStyle = '#6c7076'; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 90; i++) { g.fillStyle = rn() < .5 ? '#666a70' : '#73777d'; g.fillRect(rn() * 32 | 0, rn() * 32 | 0, 2, 1) } g.fillStyle = '#4e5258'; g.fillRect(0, 0, 32, 1); g.fillRect(0, 0, 1, 32) }); damier.wrapS = damier.wrapT = THREE.RepeatWrapping; damier.repeat.set(34, 34);
    const sol = mesh(new THREE.PlaneGeometry(68, 68), K.lamUV2(damier), S); sol.rotation.x = -Math.PI / 2;
    const G1 = lam(0x7c8188), G2 = lam(0x565b62), G3 = lam(0x3c4046), BOUE = lam(0x23272c);
    const boite = (w, h, d, m, x, y, z, ry = 0) => { const o = mesh(new THREE.BoxGeometry(w, h, d), m, S, x, y, z); o.rotation.y = ry; return o };
    for (const [x, z, r] of [[0, 4, 5], [-13, -4, 5.5], [12, -7, 6], [-5, -17, 5], [8, 10, 3.4]]) { const b = mesh(new THREE.CircleGeometry(r, 14), BOUE, S, x, .02, z); b.rotation.x = -Math.PI / 2 }
    D.col = []; for (const [x, z, h] of [[-7, 9, 4], [7, 1, 6], [-9, -10, 7], [5, -13, 3], [15, 6, 5], [-17, 6, 3.5], [-3, -9, 1.2], [18, -14, 6], [-18, -14, 5]]) { boite(1.6, h, 1.6, rn() < .5 ? G1 : G2, x, h / 2, z, rn()); boite(2.2, .5, 2.2, G2, x, .25, z, rn()); D.col.push([x, z, 1.55]) }
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, h = 4 + rn() * 9; if (Math.abs(a - 4.712) < .17) continue; boite(6 + rn() * 2, h, 2.5, rn() < .5 ? G2 : G3, Math.cos(a) * 33, h / 2 - .2, Math.sin(a) * 33, -a + Math.PI / 2 + (rn() - .5) * .2) }
    for (const [x, z, h] of [[-46, -40, 60], [52, -30, 46], [10, -74, 80]]) boite(16, h, 16, G3, x, h / 2, z, .4);      // les colosses, au fond de la brume
    /* la porte */
    const PZ = -29; for (const s of [-1, 1]) boite(1.2, 7, 1.4, G1, s * 2.6, 3.5, PZ); boite(7, 1.2, 1.6, G1, 0, 7.4, PZ);
    const lum = mesh(new THREE.PlaneGeometry(4, 6.8), new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }), S, 0, 3.4, PZ), pL = new THREE.PointLight(0xffd890, 0, 26, 1.2); pL.position.set(0, 4, PZ + 2); S.add(pL);
    /* la vasque, pour remplir la coupe */
    const V = [9, 21]; mesh(new THREE.CylinderGeometry(1, .7, 1, 10), G1, S, V[0], .5, V[1]); const eau = mesh(new THREE.CircleGeometry(.85, 12), new THREE.MeshBasicMaterial({ color: 0x6ac8c0, fog: false }), S, V[0], 1.02, V[1]); eau.rotation.x = -Math.PI / 2; D.col.push([V[0], V[1], 1.4]);
    D.ints.push({ x: V[0], z: V[1], r: 2.8, label: () => K.PL.cups < 3 ? 'Remplir la coupe' : null, act: () => { K.PL.cups = 3; K.HUD.hp(); K.sfx.pick() } });

    const b = (k, long) => COARSE ? `le bouton ${{ fire: 'main', cup: 'coupe', sword: 'dague', coin: 'scarabée' }[k]}` : `la touche ${{ fire: 1, cup: 2, sword: 3, coin: 4 }[k]}`;
    D.debut = 0; D.etape = 0;
    const compte = () => K.obj(`Ombres libérées : ${D.ombres.libres} sur 8.`);
    const O = K.ombres(D, {
      total: 8,
      surArret(e, st) { if (D.etape < 3) { D.etape = 3; K.obj(`Approche-la et touche ${b('coin')} : donne l'obole.`) } },
      surLibere(n, t) {
        if (n === 1) { K.obj('Elle avait un visage.'); setTimeout(() => { O.reveille(3); compte(); K.toast(`Quand ses yeux blanchissent, elle va bondir. Un coup bref de dague à ce moment-là l'étourdit.`, 7000) }, 2600) }
        else if (n === 4) { compte(); O.reveille(4); K.toast(`Trop nombreuses ? Lance le scarabée loin de toi : elles iront vers lui.`, 6000) }
        else if (n === t) { D.duree = K.T0 - D.debut; K.obj('La porte est ouverte.'); K.toast('Le marais est calme.', 3000); D.ouvre = 1 } else compte()
      },
      surPlein() { if (!D.plein) { D.plein = 1; K.toast(`Le cercle n'en retient que deux. Les autres passent.`, 4500) } },
      surMort() { K.toast('Tu te relèves. Celles que tu as libérées ne reviendront pas.', 3500); compte() }
    });
    O.ajoute(0, 3); for (const [x, z] of [[-13, -3], [12, -6], [-5, -17], [9, 9], [-2, -4], [16, 0], [-15, 8]]) O.ajoute(x, z, { dort: 1 });
    D.ints.push({ x: 0, z: PZ + 1.5, r: 4.5, label: () => D.ouvre ? 'Franchir la porte' : null, act: async () => {
      const m = Math.floor(D.duree / 60), s = Math.round(D.duree % 60), n = D.morts || 0; K.sfx.bell(); await K.finir('marais', { duree: Math.round(D.duree) });
      const r = await K.page({ k: "Salle d'essai", t: 'Toutes sont parties', html: `<p>En ${m ? m + ' min ' : ''}${s} s, ${n ? `en tombant ${n} fois` : 'sans tomber'}.</p><p>Trois questions pour la suite : est-ce que c'est <b>amusant</b> d'attirer, d'arrêter puis de libérer ? Est-ce trop <b>facile</b> ou trop dur ? Est-ce qu'un des quatre pouvoirs te paraît <b>inutile</b> ?</p>`, boutons: ['Retour au chemin', 'Rejouer'] });
      if (r === 1) { const u = new URL(location.href); u.searchParams.set('niveau', 'marais'); location.href = u.href } else { const u = new URL(location.href); u.searchParams.delete('niveau'); location.href = u.href }
    } });
    D.tick = (D, t, dt) => {
      if (!D.debut) D.debut = t; if (D.ouvre) { D.o = Math.min(1, (D.o || 0) + dt * .5); lum.material.opacity = D.o * (.7 + .1 * Math.sin(t * 3)); pL.intensity = 26 * D.o }
      if (K.busy) return; const e = O.E[0], d = Math.hypot(e.f.position.x - K.P.x, e.f.position.z - K.P.z);
      if (D.etape === 0) { D.etape = 1; K.obj(`Une ombre. Ta flamme l'attire : laisse-la venir.`) }
      if (D.etape === 1 && d < 6.5 && !O.libres) { D.etape = 2; K.obj(`Garde ${b('sword')} appuyé pour tracer un cercle.`) }
      if (D.etape === 3 && !O.libres && !['arretee', 'etourdie'].includes(e.st) && e.st !== 'liberee') { D.etape = 2; K.obj(`Encore. Garde ${b('sword')} appuyé.`) }
      if (D.etape === 1 && !K.FLAME.on && !D.dit) { D.dit = 1; K.toast(`Sans flamme, elles ne te voient plus. Touche ${b('fire')} pour la rallumer.`, 5000) }
    };
  }
});
