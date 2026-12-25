/* La Brume, le monde central. Cinq lieux aux pointes d'un pentagramme, le château au milieu, et du brouillard par-dessus.

   Repères : 0° = nord = -z, sens horaire vu du dessus. Un lieu à l'angle a est en x = sin(a)·150, z = -cos(a)·150, tourné vers le centre.
   Essais : ?finis=5 (les cinq premiers lieux finis) ou ?finis=eleusis,prague. Rien n'est alors écrit dans la sauvegarde.
   Sauvegarde : K.brume.monde = {vues: {scène: 1}, porte: [x, z, angle], compte, fin}.

   Sources des signes. Étoile à huit branches : Ishtar, bornes kassites. Épi : Déméter et Éleusis. Barque du soleil : Amdouat. Cadran à cercle
   décentré et chiffres romains : horloge astronomique de Prague. Croissant couché : le dieu Lune Sîn. Dodécaèdre : Platon, Timée 55c.
   Éléments aux cinq pointes (Esprit en haut, Eau, Feu, Terre, Air dans le sens horaire) : rituel du pentagramme de la Golden Dawn. */

const LIEUX = [
  { id: 'ishtar', nom: "La descente d'Ishtar", el: "l'Esprit", porte: 'Descendre', clos: "Le verrou est couvert de poussière." },
  { id: 'eleusis', nom: 'Éleusis', el: "l'Eau", porte: 'Pousser la porte de bronze', clos: "Le bronze est tiède. Quelqu'un chante, de l'autre côté." },
  { id: 'egypte', nom: 'La nuit égyptienne', el: 'le Feu', porte: 'Monter à bord', clos: "Les rameurs attendent la nuit." },
  { id: 'prague', nom: 'Prague', el: 'la Terre', porte: 'Entrer sous l\'horloge', clos: "Des rouages tournent derrière le bois." },
  { id: 'babylone', nom: 'Babylone', el: "l'Air", porte: 'Entrer dans la tour', clos: "Là-haut, quelqu'un regarde le ciel. Il n'a pas le temps." }
];
const PAS = Math.PI * 2 / 5, RL = 150, RMAX = 178;
/* le trajet du joueur, gardé d'une visite à l'autre : [x, z, regard, flamme, instant] */
const PISTE = [];
const SIM = new URLSearchParams(location.search).get('finis'); let memSim = null;

/* ---------- le brouillard : une seule fonction, partagée par le ciel et par toutes les matières ---------- */
const BRUIT = `float bh_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh_(i),bh_(i+vec2(1,0)),f.x),mix(bh_(i+vec2(0,1)),bh_(i+vec2(1,1)),f.x),f.y);}
`;
const BRUME = BRUIT + `uniform float uT,uDens,uFeu,uPerce,uLeve;uniform vec3 uBas,uHaut;uniform vec4 uTrou;
vec3 brumeCol(vec3 d){float e=d.y;vec2 q=d.xz/(abs(e)+.3);float n=bn_(q*1.5+vec2(uT*.03,0.))*.6+bn_(q*3.7-vec2(0.,uT*.05))*.4;
 return mix(uBas,uHaut,smoothstep(-.04,.5,e+(n-.5)*.2*(1.-uLeve*.7)))*(.74+.52*n);}
float brumeF(vec3 w,vec3 c){vec3 d=w-c;float L=length(d),h=w.y;
 float haut=max(smoothstep(12.,70.,h),smoothstep(2.6,9.,c.y)*.8);
 float n=.8+.4*bn_(w.xz*.05+vec2(uT*.09,uT*.05));
 float k=max(0.,L-uFeu*9.)*uDens*mix(n,uPerce,haut);float f=1.-exp(-k*k);
 float sol=h>-.4?(1.-uFeu)*(1.-uLeve)*exp(-max(h,0.)/.55)*(.55+.45*bn_(w.xz*.45+vec2(uT*.22,-uT*.13)))*smoothstep(.6,2.4,L):0.;f=max(f,sol*.94);
 if(uTrou.w>0.){vec3 u=uTrou.xyz-c,e=d/max(L,.01);float r=length(u-e*clamp(dot(e,u),0.,L));f*=1.-.9*uTrou.w*smoothstep(9.,1.,r);}
 return clamp(f,0.,1.);}
`;
const BANDES = `vec3 base_=max(diffuseColor.rgb,vec3(0.02));vec3 lit_=max((reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/base_,0.);float l_=max(max(lit_.r,lit_.g),lit_.b),q_=floor(sqrt(l_)*6.+.5)/6.;lit_*=l_>1e-4?(q_*q_)/l_:0.;vec3 outgoingLight=lit_*base_+totalEmissiveRadiance;`;
const SORTIE = 'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;';

export default K => {
  const { THREE, P, FLAME, FX, SMK, COARSE, mesh, pxCanvas } = K, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
  const mem = SIM === null ? (K.brume.monde || (K.brume.monde = { vues: {} })) : (memSim || (memSim = { vues: {} })), sauve = () => { if (SIM === null) K.sauve() };
  const fini = id => SIM === null ? !!(K.brume.lieux[id] && K.brume.lieux[id].fini) : /^\d+$/.test(SIM) ? LIEUX.findIndex(l => l.id === id) < +SIM && id !== 'chateau' : SIM.split(',').includes(id);
  const nFinis = () => LIEUX.filter(l => fini(l.id)).length;
  const cheminVers = (i) => { const a = i * PAS; return [Math.sin(a) * RL, -Math.cos(a) * RL] };

  /* ---------- matières ---------- */
  const U = { uT: { value: 0 }, uDens: { value: .02 }, uFeu: { value: 1 }, uPerce: { value: .9 }, uLeve: { value: 0 }, uBas: { value: new THREE.Color() }, uHaut: { value: new THREE.Color() }, uTrou: { value: new THREE.Vector4() } };
  /* t : texture, projetée en local (e : taille en mètres). uv : garde les coordonnées de la géométrie. sol : flaques et grandes taches. */
  function mat({ t, e = 4, c = 0xffffff, uv, sol, basic, em, cote, alpha, op, tour }) {
    const m = new (basic ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial)({ color: c, fog: false }); if (uv && t) m.map = t; if (em && !basic) { m.emissive = new THREE.Color(em); if (uv && t) m.emissiveMap = t } if (cote) m.side = THREE.DoubleSide; if (alpha) m.alphaTest = .5; if (op !== undefined) { m.transparent = true; m.opacity = op; m.depthWrite = false }
    const proj = t && !uv; m.customProgramCacheKey = () => ['brume', basic, proj, sol, tour].join();
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U); if (proj) { sh.uniforms.tT = { value: t }; sh.uniforms.uE = { value: e } }
      sh.vertexShader = 'varying vec3 vL_,vN_,vW_;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 l_=vec4(transformed,1.);vec3 n_=normal;
        #ifdef USE_INSTANCING
        l_=instanceMatrix*l_;n_=mat3(instanceMatrix)*n_;
        #endif
        vL_=l_.xyz;vN_=n_;vW_=(modelMatrix*l_).xyz;`);
      let f = sh.fragmentShader; if (!basic) f = f.replace(SORTIE, BANDES);
      if (proj) f = f.replace('#include <map_fragment>', `vec3 a_=abs(vN_);vec2 t_=a_.y>max(a_.x,a_.z)?vL_.xz:(a_.x>a_.z?vL_.zy:vL_.xy);vec3 tx_=texture2D(tT,${tour ? 't_.yx' : 't_'}/uE).rgb;
        ${sol ? `float dq_=distance(vW_,cameraPosition);tx_=mix(tx_,vec3(.15,.143,.135),smoothstep(26.,70.,dq_));
        float ta_=bn_(vW_.xz*.06)*.6+bn_(vW_.xz*.19+7.)*.4;tx_*=.62+.62*ta_;
        float fl_=smoothstep(.66,.7,bn_(vW_.xz*.085+31.)*.7+bn_(vW_.xz*.4+3.)*.3);tx_*=1.-.75*fl_;` : `tx_*=.8+.4*bn_(t_*.11+vL_.y*.02);`}
        diffuseColor.rgb*=tx_;`);
      f = f.replace('#include <fog_fragment>', `${sol ? `{vec3 r_=normalize(vW_-cameraPosition);float fr_=pow(1.-abs(r_.y),3.);r_.y=abs(r_.y)+.04;r_.x+=.03*sin(vW_.z*3.+uT);gl_FragColor.rgb+=fl_*fr_*brumeCol(r_)*1.1;}` : ''}
        gl_FragColor.rgb=mix(gl_FragColor.rgb,brumeCol(normalize(vW_-cameraPosition)),brumeF(vW_,cameraPosition));`);
      sh.fragmentShader = BRUME + 'varying vec3 vL_,vN_,vW_;uniform sampler2D tT;uniform float uE;\n' + f
    };
    return m
  }
  /* les lueurs : visibles à travers la brume quand la flamme est éteinte. a : attribut (phase) pour les fenêtres qui vacillent */
  function lueur(col, { t, vac = 0, cote = 1 } = {}) {
    return new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uI: { value: 1 }, uC: { value: new THREE.Color(col) }, tT: { value: t || null } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: cote ? THREE.DoubleSide : THREE.FrontSide, fog: false,
      vertexShader: `${vac ? 'attribute float aPh;varying float vP;' : ''}varying vec2 vU;void main(){vU=uv;${vac ? 'vP=aPh;' : ''}gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float uT,uI;uniform vec3 uC;uniform sampler2D tT;varying vec2 vU;${vac ? 'varying float vP;' : ''}void main(){vec3 c=uC*uI;${t ? 'vec4 t=texture2D(tT,vU);c*=t.rgb*t.a;' : ''}${vac ? `c*=.55+.45*sin(uT*(.3+fract(vP*7.3)*.9)+vP*40.);c*=step(.12,fract(vP*3.7+floor(uT*.06+vP*9.)*.37));` : ''}gl_FragColor=vec4(c,1.);}` })
  }
  /* un halo pâle, en paliers, pour ne pas tirer vers l'orange */
  const HALO = pxCanvas(48, 48, g => { const I = g.createImageData(48, 48); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 23.5, y - 23.5) / 23.5, v = Math.pow(cl(1 - d), 2.5), k = (y * 48 + x) * 4; I.data[k] = I.data[k + 1] = I.data[k + 2] = 255; I.data[k + 3] = v * 255 } g.putImageData(I, 0, 0) });
  /* lumière qui monte du sol dans une ouverture */
  const DEG = pxCanvas(24, 48, g => { for (let y = 0; y < 48; y++) for (let x = 0; x < 24; x++) { const v = (.12 + .88 * Math.pow(y / 47, 1.7)) * (.55 + .45 * Math.sin((x + .5) / 24 * Math.PI)); g.fillStyle = `rgba(255,255,255,${v.toFixed(3)})`; g.fillRect(x, y, 1, 1) } });
  const halo = (par, x, y, z, s, c = 0xe8d8b4, o = .5, sy) => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: HALO, color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); h.position.set(x, y, z); h.scale.set(s, sy || s, 1); h.userData.o = o; par.add(h); return h };

  /* fondre plusieurs formes en une seule géométrie : un bâtiment = quelques appels de dessin */
  const mm = new THREE.Matrix4(), qq = new THREE.Quaternion(), ee = new THREE.Euler();
  function bloc() {
    const p = [], n = [], u = [], ph = []; const o = {
      pose(g, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
        const q = g.index ? g.toNonIndexed() : g.clone(); q.applyMatrix4(mm.compose(V3(x, y, z), qq.setFromEuler(ee.set(rx, ry, rz, 'YXZ')), V3(sx, sy, sz)));
        for (const v of q.attributes.position.array) p.push(v); for (const v of q.attributes.normal.array) n.push(v); if (q.attributes.uv) for (const v of q.attributes.uv.array) u.push(v); else for (let i = 0; i < q.attributes.position.count; i++) u.push(0, 0); const f = Math.random(); for (let i = 0; i < q.attributes.position.count; i++) ph.push(f); q.dispose(); return o
      },
      boite(w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) { return o.pose(new THREE.BoxGeometry(w, h, d), x, y, z, ry, rx, rz) },          // y : le bas de la boîte
      dalle(w, h, d, x, y, z, ry = 0) { return o.pose(new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, ry) },
      toit(w, d, h, x, y, z, ry = 0) { return o.pose(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1), x, y + h / 2, z, ry, 0, 0, 1, 1, 1, 0) },
      geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('aPh', new THREE.Float32BufferAttribute(ph, 1)); g.computeBoundingSphere(); return g }
    }; return o
  }
  /* pyramide à base carrée (w x d), pointe en haut, faces dans l'axe */
  const pyr = (w, d, h) => { const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.scale(w, h, d); const q = g.toNonIndexed(); q.computeVertexNormals(); return q };
  /* tronc de pyramide */
  const tronc = (w0, d0, w1, d1, h) => { const g = new THREE.BoxGeometry(1, h, 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const k = a.getY(i) > 0; a.setX(i, a.getX(i) * (k ? w1 : w0)); a.setZ(i, a.getZ(i) * (k ? d1 : d0)) } g.computeVertexNormals(); return g };
  /* toit à deux pentes, faîte le long de z */
  const pente = (w, d, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g };

  /* ---------- les cinq bâtiments. +z regarde le centre, la porte est devant. murs : [x0, x1, z0, z1] ---------- */
  const BAT = [
    function ishtar(T) {
      const g = new THREE.Group(), B = bloc(), L = bloc(), F = bloc(), murs = [], w = [100, 86, 73, 61, 50, 40, 31], h = [86, 75, 64.5, 54.5, 45, 36, 28], ouv = k => k < 6 ? w[k + 1] - 1 : 11;
      const redan = (b, x, y, z, s) => { b.dalle(s, s * .5, 3, x, y, z); b.dalle(s * .6, s * .45, 3, x, y + s * .5, z); b.dalle(s * .25, s * .4, 3, x, y + s * .95, z) };
      for (let k = 0; k < 7; k++) {
        const z = 30 - k * 6.4, o = ouv(k), p = (w[k] - o) / 2, hl = k < 6 ? h[k + 1] - 1.2 : 17; for (const s of [-1, 1]) { B.dalle(p, h[k], 6.4, s * (o / 2 + p / 2), 0, z - 3.2); L.dalle(.9, hl, .5, s * (o / 2 + 1.1), 0, z + .16); murs.push(s > 0 ? [o / 2, 52, z - 6.4, z] : [-52, -o / 2, z - 6.4, z]) }
        B.dalle(o, h[k] - hl, 6.4, 0, hl, z - 3.2); L.dalle(o + 2.8, .9, .5, 0, hl + .6, z + .16); if (k < 3) { const n = 11 - k * 2, e = w[k] / n; for (let i = 0; i < n; i++) redan(B, -w[k] / 2 + e * (i + .5), h[k], z - 3.2, e * .72) }
        if (k < 5) for (let i = 0; i < 9 - k; i++) F.pose(new THREE.PlaneGeometry(2.6, 2.6), (i - (8 - k) / 2) * o / (9.4 - k), hl + (h[k] - hl) * .5 + .4, z + .12);
      }
      murs.push([-52, 52, -64, -14.4]); B.dalle(118, 46, 48, 0, 0, -40); B.dalle(92, 70, 40, 0, 0, -44); B.dalle(64, 95, 32, 0, 0, -47); B.dalle(30, 112, 22, 0, 0, -50);
      for (let i = 0; i < 9; i++) redan(B, -52 + i * 13, 46, -17.6, 8); for (let i = 0; i < 5; i++) redan(B, -25 + i * 12.5, 95, -32.6, 7);
      mesh(B.geo(), mat({ t: T.brique, e: 5.5, c: 0xb8b2aa }), g); mesh(L.geo(), mat({ t: T.brique, e: 3, c: 0x4a62a0 }), g);
      const ros = pxCanvas(24, 24, q => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; for (let r = 3; r < 10; r++) { q.fillStyle = r < 8 ? '#d8d0bc' : '#8c8678'; q.fillRect(Math.round(11.5 + Math.cos(a) * r - 1), Math.round(11.5 + Math.sin(a) * r - 1), 3, 3) } } q.fillStyle = '#b89a50'; q.fillRect(10, 10, 4, 4) });
      mesh(F.geo(), mat({ t: ros, uv: 1, alpha: 1, em: 0x1c1a16 }), g);
      /* la lumière vient de la dernière porte et dessine les autres */
      const bord = pxCanvas(12, 4, q => { for (let x = 0; x < 12; x++) { q.fillStyle = `rgba(255,255,255,${Math.pow(1 - x / 12, 2).toFixed(2)})`; q.fillRect(x, 0, 1, 4) } }), f = mesh(new THREE.PlaneGeometry(11, 17), lueur(0xc3c8d4, { t: DEG }), g, 0, 8.5, -14.2), W = bloc(); for (let k = 0; k < 7; k++) { const z = 30 - k * 6.4, o = ouv(k), hl = k < 6 ? h[k + 1] - 1.2 : 17; const e = 5.4 - k * .35; W.pose(new THREE.PlaneGeometry(e, hl), o / 2 + e / 2, hl / 2, z + .42); W.pose(new THREE.PlaneGeometry(e, hl), -o / 2 - e / 2, hl / 2, z + .42, 0, 0, Math.PI); W.pose(new THREE.PlaneGeometry(e, o), 0, hl + e / 2, z + .42, 0, 0, Math.PI / 2) }
      const li = mesh(W.geo(), lueur(0xa6a9b4, { t: bord }), g);
      return { g, murs, porte: [0, -9], devant: 42, haut: 112, lum: [[f, .95], [li, .2]], halos: [halo(g, 0, 11, -8, 46, 0xc0c4d0, .5), halo(g, 0, 34, 20, 130, 0x9a9ca8, .26)], son: [0, 10, 0], vie: t => { const b = t % 1.5; return .55 + .75 * Math.max(Math.exp(-b * 7), .8 * Math.exp(-Math.max(0, b - .32) * 7) * (b > .32 ? 1 : 0)) } }
    },
    function eleusis(T) {
      const g = new THREE.Group(), B = bloc(), murs = [], cx = i => (i - 2.5) * 19, cz = j => 34 - j * 15, H = 62;
      B.dalle(126, 1, 116, 0, -.55, -11); B.dalle(121, .5, 111, 0, .2, -11);
      /* 42 colonnes, 6 par 7, comme au Télestérion */
      const fut = new THREE.CylinderGeometry(3.4, 4.4, H, 14, 5), a = fut.attributes.position; for (let i = 0; i < a.count; i++) { const r = Math.hypot(a.getX(i), a.getZ(i)); if (r > 1) { const y = a.getY(i) / H + .5, k = 1 + .05 * Math.sin(y * Math.PI); a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k) } }
      const C = new THREE.InstancedMesh(fut, mat({ t: null, c: 0xffffff }), 42); const can = pxCanvas(56, 8, q => { for (let x = 0; x < 56; x++) { const v = [150, 136, 112, 126][x % 4]; q.fillStyle = `rgb(${v},${v - 3},${v - 7})`; q.fillRect(x, 0, 1, 8) } for (let i = 0; i < 26; i++) { q.fillStyle = '#69655f'; q.fillRect(Math.random() * 56 | 0, Math.random() * 8 | 0, 1, 1 + Math.random() * 3) } }); can.wrapS = can.wrapT = THREE.RepeatWrapping; can.repeat.set(1, 6); C.material = mat({ t: can, uv: 1, c: 0xd0cbc2 });
      let k = 0; for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const cas = j > 3 && (i * 3 + j) % 5 === 0, hh = cas ? .35 + .1 * i / 5 : 1; C.setMatrixAt(k++, mm.compose(V3(cx(i), .7 + H / 2 * hh, cz(j)), qq.identity(), V3(1, hh, 1))); if (!cas) { B.dalle(11, 2.2, 11, cx(i), H + .7, cz(j)); B.pose(new THREE.CylinderGeometry(5.6, 3.6, 2.4, 14), cx(i), H - .3, cz(j)) } B.dalle(10.4, 1.2, 10.4, cx(i), .4, cz(j)); murs.push([cx(i) - 5, cx(i) + 5, cz(j) - 5, cz(j) + 5]) }
      g.add(C); C.computeBoundingSphere();
      /* entablement et fronton brisé */
      B.dalle(108, 8, 11, 0, H + 2.9, cz(0)); B.dalle(112, 2, 14, 0, H + 10.9, cz(0)); for (const s of [-1, 1]) { B.dalle(11, 8, s < 0 ? 92 : 60, s * 47.5, H + 2.9, s < 0 ? -11 : 5) }
      const fr = new THREE.Shape(); fr.moveTo(-56, 0); fr.lineTo(30, 0); fr.lineTo(26, 5); fr.lineTo(17, 6.5); fr.lineTo(12, 13); fr.lineTo(3, 13.5); fr.lineTo(0, 18.6); fr.closePath(); const fg = new THREE.ExtrudeGeometry(fr, { depth: 10, bevelEnabled: false }); B.pose(fg, 0, H + 12.9, cz(0) - 5);
      B.boite(16, 7, 9, 52, 2.4, 52, .5, .3, .4); B.boite(9, 5, 7, 40, 1.8, 58, 1.1, .1, -.3);
      /* la porte de bronze, seule entre les deux colonnes du milieu */
      const Z = 34; B.dalle(1.6, 24, 3, -5.2, .7, Z); B.dalle(1.6, 24, 3, 5.2, .7, Z); B.dalle(13, 2.6, 3.6, 0, 24.7, Z); mesh(B.geo(), mat({ t: T.pierre, e: 9, c: 0xc6c0b6 }), g); murs.push([-6, 6, Z - 1.6, Z + 1.6]);
      const br = pxCanvas(48, 112, q => { q.fillStyle = '#4c4a3c'; q.fillRect(0, 0, 48, 112); for (let y = 0; y < 4; y++) for (const x of [2, 26]) { q.fillStyle = '#2c2b24'; q.fillRect(x, 3 + y * 27, 20, 25); q.fillStyle = '#6e6b56'; q.fillRect(x + 1, 4 + y * 27, 18, 1); q.fillRect(x + 1, 4 + y * 27, 1, 23); q.fillStyle = '#3c3a30'; q.fillRect(x + 3, 7 + y * 27, 14, 18); for (const [u, v] of [[3, 7], [16, 7], [3, 24], [16, 24]]) { q.fillStyle = '#9a9474'; q.fillRect(x + u, y * 27 + v, 1, 1) } } q.fillStyle = '#17160f'; q.fillRect(23, 0, 2, 112); q.fillStyle = '#a89e78'; q.fillRect(20, 58, 2, 4); q.fillRect(26, 58, 2, 4) });
      mesh(new THREE.PlaneGeometry(8.8, 24), mat({ t: br, uv: 1, c: 0xd8d2c0 }), g, 0, 12.7, Z + .8);
      const jr = bloc(); jr.pose(new THREE.PlaneGeometry(.35, 24), 0, 12.7, Z + .9); jr.pose(new THREE.PlaneGeometry(9, .3), 0, .9, Z + .9); const f = mesh(jr.geo(), lueur(0xffe6b4), g);
      /* la lumière au fond : des voiles entre les colonnes, et le puits du toit */
      const W = bloc(); W.pose(new THREE.PlaneGeometry(150, 56), 0, 28, -64); W.pose(new THREE.PlaneGeometry(76, 50), 0, 25, -34); W.pose(new THREE.PlaneGeometry(116, 62), 0, 31, 27.6); const v = mesh(W.geo(), lueur(0xe0c896, { t: DEG }), g);
      const pu = mesh(new THREE.CylinderGeometry(9, 15, 96, 12, 1, true), lueur(0xf0dcae, { t: pxCanvas(4, 48, q => { for (let y = 0; y < 48; y++) { q.fillStyle = `rgba(255,255,255,${Math.pow(y / 47, 1.4).toFixed(3)})`; q.fillRect(0, y, 4, 1) } }) }), g, 0, 80, -20);
      return { g, murs, porte: [0, Z + 3.4], devant: 52, haut: 92, lum: [[f, 1.4], [v, .3], [pu, .16]], halos: [halo(g, 0, 26, -14, 96, 0xe8d0a0, .5), halo(g, 0, 60, -20, 130, 0xc4b08a, .26)], son: [0, 12, -20], vie: t => .82 + .1 * Math.sin(t * 1.1) + .08 * Math.sin(t * 2.7) }
    },
    function egypte(T) {
      const g = new THREE.Group(), B = bloc(), Q = bloc(), murs = [], N = 40, V = [], I = [];
      /* la coque : une section en U qu'on promène d'une proue à l'autre */
      const pro = u => { const a = Math.abs(u), h = 17 + 50 * Math.pow(a, 3.6), q = 3.4 + 58 * Math.pow(a, 4.2), b = 12.5 * Math.pow(1 - a * a, .62) + 1.1; return [u * 68 * (1 - .06 * a), h, q, b] };
      for (let i = 0; i <= N; i++) { const [x, h, q, b] = pro(i / N * 2 - 1); for (let j = 0; j <= 8; j++) { const s = j / 8 * 2 - 1, y = q + (h - q) * Math.pow(Math.abs(s), 2.3); V.push(x, y, s * b) } } for (let i = 0; i < N; i++) for (let j = 0; j < 8; j++) { const a = i * 9 + j, b = a + 9; I.push(a, a + 1, b, b, a + 1, b + 1) }
      const co = new THREE.BufferGeometry(); co.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); co.setIndex(I); const cg = co.toNonIndexed(); cg.computeVertexNormals(); mesh(cg, mat({ t: T.bois, e: 9, c: 0xbab2a4, cote: 1 }), g);
      for (let i = 1; i < N - 1; i++) { const [x0, h0, , b0] = pro(i / N * 2 - 1), [x1, h1, , b1] = pro((i + 1) / N * 2 - 1); for (const s of [-1, 1]) { const dx = x1 - x0, dy = h1 - h0, l = Math.hypot(dx, dy); Q.boite(l + .6, 1.5, 1.2, (x0 + x1) / 2, (h0 + h1) / 2, s * (b0 + b1) / 2, 0, 0, Math.atan2(dy, dx)) } if (Math.abs(i - N / 2) < 14) Q.boite((x1 - x0) + .1, .6, b0 * 2, (x0 + x1) / 2, 15.6, 0) }
      /* proue et poupe : une ombelle de papyrus recourbée */
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = i / 8 * 1.9, r = 9; Q.pose(new THREE.CylinderGeometry(1.5 - i * .03, 1.6, 2.6, 8), s * (63.4 - r + Math.cos(a) * r), 65 + Math.sin(a) * r, 0, 0, 0, s * (a - .1)); if (i === 8) Q.pose(new THREE.CylinderGeometry(5, 1.5, 5.4, 10), s * (63.4 - r + Math.cos(a + .3) * r), 65 + Math.sin(a + .3) * r - .4, 0, 0, 0, s * (a + .15)) }
      /* le naos, sa corniche à gorge, et le disque */
      const nz = 0; B.pose(tronc(30, 15, 27, 13, 22), 0, 27, nz); B.dalle(28.5, 1.2, 14.6, 0, 37.6, nz); B.pose(tronc(28, 14, 34, 19, 4), 0, 40.6, nz); B.dalle(34.4, 1, 19.4, 0, 42.6, nz); for (const s of [-1, 1]) B.pose(tronc(5, 7, 4.2, 6, 12), s * 26, 22, nz);
      /* les deux pylônes, devant */
      const PZ = 27; for (const s of [-1, 1]) { B.pose(tronc(13, 8, 10.4, 6, 15), s * 11, 7.5, PZ); B.pose(tronc(10.6, 6.2, 12.4, 7.8, 1.5), s * 11, 15.7, PZ); murs.push(s > 0 ? [4.6, 17.5, PZ - 4, PZ + 4] : [-17.5, -4.6, PZ - 4, PZ + 4]) } B.dalle(11, 2, 5, 0, 10.4, PZ); B.pose(tronc(11, 5, 12, 6.4, 1.1), 0, 12.9, PZ);
      for (const s of [-1, 1]) { B.pose(tronc(2.6, 2.6, 1.7, 1.7, 21), s * 28, 10.5, PZ + 9); B.pose(pyr(1.7, 1.7, 2), s * 28, 22, PZ + 9); murs.push([s * 28 - 1.5, s * 28 + 1.5, PZ + 7.5, PZ + 10.5]) }
      for (const x of [-40, -20, 0, 20, 40]) for (const s of [-1, 1]) Q.boite(1.6, 15, 1.6, x, 5.6, s * 10, 0, s * -.5, 0);      // étais : elle est échouée
      Q.boite(4.6, .7, 25, 0, 8.6, 17.4, 0, -.62, 0); murs.push([-70, -3, -13, 13], [3, 70, -13, 13], [-3, 3, -13, 10]);
      mesh(B.geo(), mat({ t: T.pierre, e: 7, c: 0xb4aca0 }), g); mesh(Q.geo(), mat({ t: T.bois, e: 5, c: 0xa49a8a }), g);
      /* les rames, qui battent dans la brume */
      const rg = new THREE.CylinderGeometry(.35, .35, 27, 5), pal = new THREE.BoxGeometry(2, 7, .4), R1 = bloc(); R1.pose(rg, 0, -13.5, 0); R1.pose(pal, 0, -28, 0); const rames = new THREE.InstancedMesh(R1.geo(), mat({ t: T.bois, e: 4, c: 0xaca290 }), 18); rames.frustumCulled = false; g.add(rames);
      const gv = bloc(); for (const s of [-1, 1]) { gv.boite(1, 46, 1, -52, 24, s * 9, 0, s * .1, -.62); gv.boite(5, 15, .8, -66, 5, s * 11, 0, s * .1, -.62) } mesh(gv.geo(), mat({ t: T.bois, e: 5, c: 0xa49a8a }), g);
      const di = mesh(new THREE.CircleGeometry(8.4, 28), lueur(0xffdf9c), g, 0, 53.5, nz), di2 = mesh(new THREE.RingGeometry(8.9, 9.7, 32), lueur(0xffdf9c), g, 0, 53.5, nz), pt = mesh(new THREE.PlaneGeometry(8, 15), lueur(0xffdc9e), g, 0, 24, 7.8), fp = mesh(new THREE.PlaneGeometry(9, 10.4), lueur(0xe8c88c, { t: DEG }), g, 0, 5.2, PZ - 2.2);
      /* le fleuve : de la brume qui coule dessous */
      const eau = pxCanvas(64, 32, q => { for (let i = 0; i < 90; i++) { const x = Math.random() * 64 | 0, y = Math.random() * 32 | 0, l = 5 + Math.random() * 16 | 0; q.fillStyle = `rgba(210,206,198,${(.1 + Math.random() * .3).toFixed(2)})`; for (let k = 0; k < l; k++) q.fillRect((x + k) % 64, y, 1, 1) } }); eau.wrapS = eau.wrapT = THREE.RepeatWrapping; eau.repeat.set(9, 3);
      const fl = mesh(new THREE.PlaneGeometry(330, 44), mat({ t: eau, uv: 1, basic: 1, op: .34, c: 0xb0aaa0 }), g, 0, .5, -4); fl.rotation.x = -Math.PI / 2;
      const LA = bloc(); for (let i = 1; i < N; i++) { const [x, h, , b] = pro(i / N * 2 - 1); if (Math.abs(x) > 17) LA.pose(new THREE.PlaneGeometry(.9, 1.3), x, h + 1.7, b + .3) } const la = mesh(LA.geo(), lueur(0xffe0a4), g);
      const E = new THREE.Euler();
      return { g, murs, porte: [0, 17], devant: 44, haut: 78, lum: [[di, 1], [di2, .8], [pt, .9], [fp, .5], [la, .75]], halos: [halo(g, 0, 53, 2, 62, 0xf0d498, .6), halo(g, 0, 34, 6, 150, 0xb8a47c, .28)], son: [0, 6, 20], vie: t => .85 + .15 * Math.sin(t * .8),
        tick(t) { eau.offset.x = t * .012; for (let i = 0; i < 18; i++) { const s = i < 9 ? 1 : -1, k = i % 9, c = t * 1.18 - k * .05; rames.setMatrixAt(i, mm.compose(V3((k - 4) * 9.5, 16.4, s * 12), qq.setFromEuler(E.set(s * (-.72 + .12 * Math.max(0, Math.sin(c))), 0, Math.cos(c) * .3)), V3(1, 1, 1))) } rames.instanceMatrix.needsUpdate = true } }
    },
    function prague(T) {
      const g = new THREE.Group(), B = bloc(), R = bloc(), W = bloc(), murs = []; let sd = 11; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      const fen = (x, y, z, w = 1.3, h = 2.2, ry = 0) => W.pose(new THREE.PlaneGeometry(w, h), x, y, z, ry);
      const fleche = (x, z, w, h, ht) => { B.dalle(w, h, w, x, 0, z); B.dalle(w + 2, 1.6, w + 2, x, h - 1, z); R.pose(pyr(w * .92, w * .92, ht), x, h + .6 + ht / 2, z); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const q = w / 2 - .4; B.dalle(2.6, 6, 2.6, x + a * q, h + .4, z + b * q); R.pose(pyr(3.3, 3.3, 12), x + a * q, h + 12.4, z + b * q) } for (const s of [-1, 1]) { R.pose(pyr(2.4, 2.4, 10), x + s * w * .22, h + ht * .45, z + w * .22); R.pose(pyr(2.4, 2.4, 10), x + s * w * .22, h + ht * .45, z - w * .22) } B.dalle(.5, 6, .5, x, h + ht - .6, z); for (let k = 0; k < 4; k++) fen(x + (k % 2 ? 2.2 : -2.2), h - 9 - (k >> 1) * 15, z + w / 2 + .08, 1.5, 4.6) };
      /* la tour de l'horloge */
      const TW = 32, TH = 78, Z = 14; for (const s of [-1, 1]) B.dalle(10.5, 22, TW, s * 10.75, 0, Z - TW / 2); B.dalle(TW, TH - 22, TW, 0, 22, Z - TW / 2); const og = new THREE.Shape(); og.moveTo(-5.5, 0); og.lineTo(-5.5, 7); og.quadraticCurveTo(-5.2, 12.5, 0, 16.5); og.quadraticCurveTo(5.2, 12.5, 5.5, 7); og.lineTo(5.5, 0); og.lineTo(6.6, 0); og.lineTo(6.6, 22); og.lineTo(-6.6, 22); og.lineTo(-6.6, 0); og.closePath(); B.pose(new THREE.ExtrudeGeometry(og, { depth: 1.4, bevelEnabled: false }), 0, 0, Z - 1.2);
      B.dalle(TW + 3, 2, TW + 3, 0, TH - 1, Z - TW / 2); B.dalle(TW + 1.4, 1.2, TW + 1.4, 0, 22.4, Z - TW / 2); for (let i = 0; i < 7; i++) B.dalle(2.6, 3, 1.6, -15 + i * 5, TH + 1, Z + .6); R.pose(tronc(TW - 2, TW - 2, 7, 7, 26), 0, TH + 14, Z - TW / 2); R.pose(pyr(9, 9, 22), 0, TH + 38, Z - TW / 2); for (const s of [-1, 1]) for (const u of [0, 1]) { B.dalle(5, 9, 5, s * 14, TH + .6, Z - 2.4 - u * 27); R.pose(pyr(6.4, 6.4, 17), s * 14, TH + 18, Z - 2.4 - u * 27) }
      murs.push([-16, -5.5, -18, Z], [5.5, 16, -18, Z], [-16, 16, -18, 6]);
      fleche(-39, -14, 15, 58, 44); fleche(39, -14, 15, 52, 44); murs.push([-47, -31, -22, -6], [31, 47, -22, -6]);
      /* les maisons, serrées, de travers */
      let x = -78; for (let i = 0; x < 76; i++) { const w = 9 + rn() * 5, h = 13 + rn() * 15, d = 14 + rn() * 5, c = x + w / 2, z = 2 + rn() * 7 - Math.abs(c) * .06; x += w - .3; if (Math.abs(c) < 16 + w / 2) { x = Math.max(x, 16.2); continue } B.dalle(w, h, d, c, 0, z - d / 2); R.pose(pente(w + 1.2, d + 1.4, w * (.8 + rn() * .35)), c, h, z - d / 2); B.pose(pente(w - .1, d - .1, w * .72), c, h - .1, z - d / 2 + .3); B.dalle(1.5, 7, 1.5, c + w * .25, h + 2, z - d * .6); murs.push([c - w / 2, c + w / 2, z - d, z]); for (let k = 0; k < 3; k++) for (let j = 0; j * 4.6 < h - 6; j++) if (rn() < .55) fen(c + (k - 1) * w * .27, 4.4 + j * 4.6, z + .08); if (rn() < .7) fen(c, h + w * .28, z + .5, 1.1, 1.6) }
      x = -70; while (x < 70) { const w = 12 + rn() * 6, h = 24 + rn() * 16, c = x + w / 2; x += w; B.dalle(w, h, 15, c, 0, -30); R.pose(pente(w + 1, 16, w * 1.05), c, h, -30); for (let j = 0; j < 3; j++) if (rn() < .6) fen(c + (rn() - .5) * w * .5, h - 4 - j * 5, -22.4) } murs.push([-72, 72, -40, -22]);
      mesh(B.geo(), mat({ t: T.pierre, e: 7, c: 0x9c978e }), g); mesh(R.geo(), mat({ t: T.tuile, e: 6, c: 0xb0aeaa }), g); const wi = mesh(W.geo(), lueur(0xf2d398, { vac: 1 }), g);
      /* le cadran : heures romaines, cercle du zodiaque décentré, aiguille du Soleil, aiguille de la Lune */
      const S = 192, cad = pxCanvas(S, S, q => { const c = S / 2, cer = (x, y, r, w, col) => { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.arc(x, y, r, 0, TAU); q.stroke() }, dis = (x, y, r, col) => { q.fillStyle = col; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill() };
        dis(c, c, 95, '#8c8268'); dis(c, c, 91, '#1c1b18'); cer(c, c, 74, 2, '#a89868'); dis(c, c, 72, '#3a3e44'); q.save(); q.beginPath(); q.arc(c, c, 72, 0, TAU); q.clip(); dis(c, c + 62, 58, '#24211c'); dis(c, c + 74, 52, '#121110'); q.restore(); dis(c, c, 20, '#565c62'); cer(c, c, 46, 1, '#8a7e58');
        q.fillStyle = '#e6d6a4'; q.font = 'bold 13px Georgia,serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; const RO = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU - Math.PI / 2; q.save(); q.translate(c + Math.cos(a) * 82, c + Math.sin(a) * 82); q.rotate(a + Math.PI / 2); q.fillText(RO[(k + 12) % 12], 0, 0); q.restore() }
        for (let k = 0; k < 96; k++) { const a = k / 96 * TAU; q.fillStyle = '#a89868'; q.fillRect(Math.round(c + Math.cos(a) * 71), Math.round(c + Math.sin(a) * 71), 1, 1) } }), zod = pxCanvas(96, 96, q => { q.strokeStyle = '#d8c078'; for (const [r, w] of [[46, 2], [34, 1.5]]) { q.lineWidth = w; q.beginPath(); q.arc(48, 48, r, 0, TAU); q.stroke() } for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; q.lineWidth = 1.5; q.beginPath(); q.moveTo(48 + Math.cos(a) * 34, 48 + Math.sin(a) * 34); q.lineTo(48 + Math.cos(a) * 46, 48 + Math.sin(a) * 46); q.stroke() } for (let k = 0; k < 36; k++) { const a = k / 36 * TAU; q.fillStyle = '#b09a5c'; q.fillRect(48 + Math.cos(a) * 40 | 0, 48 + Math.sin(a) * 40 | 0, 1, 1) } });
      const CY = 50, RC = 14.6, cg = new THREE.CircleGeometry(RC, 40), cm = mesh(cg, mat({ t: cad, uv: 1, c: 0xb8b0a0 }), g, 0, CY, Z + .3), cl2 = mesh(cg, lueur(0xd8c48c, { t: cad }), g, 0, CY, Z + .36), an = mesh(new THREE.TorusGeometry(RC + .5, .8, 6, 40), mat({ c: 0x6a6456 }), g, 0, CY, Z + .3);
      const zo = new THREE.Group(); zo.position.set(0, CY, Z + .55); g.add(zo); const zd = mesh(new THREE.PlaneGeometry(17, 17), mat({ t: zod, uv: 1, alpha: 1, em: 0x4a4028, c: 0xd8c890 }), zo, 0, 3.4, 0);
      const ai = (l, col, y) => { const a = new THREE.Group(); a.position.set(0, CY, Z + .8 + y); g.add(a); const m = mat({ basic: 1, c: col }); mesh(new THREE.BoxGeometry(.5, l, .1), m, a, 0, l / 2 - 1.5, 0); return a }, aS = ai(12.6, 0xc8a95c, 0), aL = ai(10.4, 0x8f959c, .2); mesh(new THREE.CircleGeometry(1.3, 14), mat({ basic: 1, c: 0xffe2a0 }), aS, 0, 9.6, .1); mesh(new THREE.CircleGeometry(1.2, 14), mat({ basic: 1, c: 0xc8ccd0 }), aL, 0, 7.6, .1); mesh(new THREE.PlaneGeometry(1.2, 2.4), mat({ basic: 1, c: 0x121314 }), aL, .6, 7.6, .14);
      const ph = mesh(new THREE.PlaneGeometry(11, 15), lueur(0xe8c88c, { t: DEG }), g, 0, 7.5, 6.1);
      const vraie = () => { const d = new Date(); return (d.getHours() + d.getMinutes() / 60) / 24 }, moisL = () => ((Date.now() / 864e5 - 10957.76) / 29.530588) % 1;
      return { g, murs, porte: [0, 9], devant: 26, haut: 126, lum: [[cl2, .85], [wi, 1], [ph, .4]], halos: [halo(g, 0, CY, Z + 4, 58, 0xe8d49c, .5), halo(g, 0, 26, 8, 150, 0xb4a688, .24)], son: [0, 60, 0], vie: t => .9 + .1 * Math.sin(t * .5),
        tick(t) { const h = vraie(), c = Math.floor(t * 1) / 1, q = Math.min(1, (t - c) * 7), s = (c + q * q) * .0022; aS.rotation.z = -(h * TAU + Math.PI) - s * 0 + Math.sin(q * Math.PI) * .012; aL.rotation.z = aS.rotation.z + moisL() * TAU; zo.rotation.z = -(h * TAU) - s } }
    },
    function babylone(T) {
      const g = new THREE.Group(), B = bloc(), L = bloc(), V = bloc(), W = bloc(), murs = [], s = [88, 72, 58, 46, 35, 25, 16], h = [31, 17, 14, 13, 12, 11, 12]; let y = 0; const zc = -14;
      s.forEach((c, k) => {
        B.pose(tronc(c, c, c - 3, c - 3, h[k]), 0, y + h[k] / 2, zc); B.dalle(c - 1.6, 1.4, c - 1.6, 0, y + h[k] - .4, zc); const n = Math.round(c / 6.6), e = c / n; for (let i = 0; i < n; i++) for (const [ry, dx, dz] of [[0, 0, 1], [Math.PI / 2, 1, 0], [-Math.PI / 2, -1, 0]]) { const q = -c / 2 + e * (i + .5), x = dx ? dx * (c / 2 - .5) : q, z = dz ? zc + c / 2 - .5 : zc + q; B.pose(new THREE.BoxGeometry(e * .5, h[k] - 1.5, 1.5), x, y + h[k] / 2 - .6, z, ry) }
        if (k && k < 6) { const c0 = s[k - 1], r = (c0 - c) / 2; for (let i = 0; i < c0 / 5; i++) { const q = -c0 / 2 + 3 + i * 5 + (i * 7 % 3), hh = 2 + (i * 5 % 4); if (k < 4 && i % 3 !== 1) { V.pose(new THREE.IcosahedronGeometry(1.9 + (i % 3) * .5, 0), q, y + 2 + hh * .4, zc + c0 / 2 - r * .42, i, 0, 0, 1, 1.3, 1); if (i % 2) V.boite(1.7, 5 + hh, .5, q, y - 2.4 - hh / 2, zc + c0 / 2 + .4, 0, 0, .05) } } }
        if (k === 5) L.dalle(c - .6, 6, c - .6, 0, y + 2, zc); y += h[k]
      });
      const top = y; for (const a of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) L.dalle(2.4, 11, 2.4, a[0] * 5.4, top, zc + a[1] * 5.4); L.dalle(14.4, 2, 14.4, 0, top + 11, zc); for (const a of [-1, 0, 1]) for (const z of [-1, 1]) L.dalle(2.6, 2.2, 2.6, a * 5.6, top + 13, zc + z * 5.6);
      /* trois escaliers se rejoignent à la porte du premier étage, comme les fouilles l'ont montré */
      const F = zc + 44; for (const d of [-1, 1]) for (let i = 0; i < 16; i++) { const u = i / 15, hh = 2 + u * 28; B.dalle(2.8, hh, 7, d * (44 - u * 34), 0, F + 3.5) } for (const d of [-1, 1]) B.dalle(5.6, 31, 9, d * 7.4, 0, F + 3.5); B.dalle(9.4, 16.4, 9, 0, 14.6, F + 3.5); for (const d of [-1, 1]) { B.dalle(5, 38, 12, d * 11, 0, F + 5); L.dalle(5.4, 1.4, 12.4, d * 11, 33, F + 5); B.dalle(3, 2.6, 3, d * 11, 38, F + 9) } murs.push([-46, -4.6, -60, F + 7.2], [4.6, 46, -60, F + 7.2], [-46, 46, -60, F + 1], [-13.6, -4.6, F, F + 11.2], [4.6, 13.6, F, F + 11.2]);
      const ar = new THREE.Shape(); ar.moveTo(-4.6, 0); ar.lineTo(-4.6, 10); ar.absarc(0, 10, 4.6, Math.PI, 0, true); ar.lineTo(4.6, 0); ar.lineTo(8.6, 0); ar.lineTo(8.6, 31); ar.lineTo(-8.6, 31); ar.lineTo(-8.6, 0); ar.closePath(); B.pose(new THREE.ExtrudeGeometry(ar, { depth: 2.2, bevelEnabled: false, curveSegments: 10 }), 0, 0, F + 8);
      mesh(B.geo(), mat({ t: T.brique, e: 6, c: 0xc4b6a6 }), g); mesh(L.geo(), mat({ t: T.brique, e: 3.4, c: 0x8494a4 }), g); mesh(V.geo(), mat({ t: T.cendre, e: 2, c: 0x8a9078 }), g);
      for (let k = 0; k < 5; k++) for (let i = -1; i < 2; i += 2) W.pose(new THREE.PlaneGeometry(1.8, 4), i * (s[k] * .24), [22, 40, 55, 68, 81][k], zc + s[k] / 2 + .9); const wi = mesh(W.geo(), lueur(0xe8c894, { vac: 1 }), g), TE = bloc(); { let y = 0; s.forEach((c, k) => { if (k) for (const ry of [0, Math.PI / 2, -Math.PI / 2]) TE.pose(new THREE.PlaneGeometry(c * 1.02, h[k] * .95), Math.sin(ry) * (c / 2 + .6), y + h[k] * .475, zc + Math.cos(ry) * (c / 2 + .6), ry); y += h[k] }) } const te = mesh(TE.geo(), lueur(0xcabfa4, { t: DEG }), g);
      const pt = mesh(new THREE.PlaneGeometry(9, 13), lueur(0xe8c894, { t: DEG }), g, 0, 6.5, F + 1.4), ob = mesh(new THREE.BoxGeometry(8, 10, 8), lueur(0xf4ecd4), g, 0, top + 5, zc), ra = mesh(new THREE.CylinderGeometry(3.4, 2, 150, 10, 1, true), lueur(0xc8ccd0, { t: DEG }), g, 0, top + 84, zc);
      return { g, murs, porte: [0, F + 8.6], devant: 54, haut: top + 13, lum: [[pt, .55], [wi, .9], [ob, .7], [ra, .16], [te, .13]], halos: [halo(g, 0, top + 6, zc + 6, 50, 0xe0dcc8, .55), halo(g, 0, 44, 22, 150, 0xa8a498, .22)], son: [0, 70, 0], vie: t => .8 + .2 * Math.pow(Math.abs(Math.sin(t * .37)), 8) }
    }
  ];

  /* ---------- les tracés d'or : des étoiles reliées ---------- */
  const TRACES = [
    () => { const s = [], l = []; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = k % 2 ? .4 : 1; s.push([Math.sin(a) * r, Math.cos(a) * r]) } for (let k = 0; k < 16; k++) l.push([k, (k + 1) % 16]); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; s.push([Math.sin(a) * .2, Math.cos(a) * .2]) } for (let k = 0; k < 8; k++) l.push([16 + k, 16 + (k + 1) % 8]); return { s, l, g: 8 } },
    () => { const s = [[0, -1], [.02, -.5], [0, 0], [0, .92]], l = [[0, 1], [1, 2], [2, 3]]; for (let k = 0; k < 6; k++) { const y = -.12 + k * .17, w = .34 - k * .035, b = s.length; s.push([-w * .5, y + .02], [-w, y + .24], [-.03, y + .13], [w * .5, y + .02], [w, y + .24], [.03, y + .13]); l.push([b + 2, b], [b, b + 1], [b + 1, b + 2], [b + 5, b + 3], [b + 3, b + 4], [b + 4, b + 5]) } const b = s.length; s.push([-.4, -.2], [-.62, -.52], [.36, -.36], [.6, -.62]); l.push([1, b], [b, b + 1], [1, b + 2], [b + 2, b + 3]); return { s, l } },
    () => { const s = [[-1, .5], [-.96, .12], [-.72, -.22], [-.3, -.4], [.3, -.4], [.72, -.22], [.96, .12], [1, .5], [.86, .62], [-.86, .62], [-.3, -.16], [-.3, .16], [.3, .16], [.3, -.16], [-.78, .02], [.78, .02]], l = [[9, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [14, 10], [10, 13], [13, 15], [10, 11], [11, 12], [12, 13], [1, 14], [6, 15]], b = s.length; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; s.push([Math.sin(a) * .22, .44 + Math.cos(a) * .22]) } for (let k = 0; k < 10; k++) l.push([b + k, b + (k + 1) % 10]); return { s, l } },
    () => { const s = [], l = [], cer = (x, y, r, n) => { const b = s.length; for (let k = 0; k < n; k++) { const a = k / n * TAU; s.push([x + Math.sin(a) * r, y + Math.cos(a) * r]) } for (let k = 0; k < n; k++) l.push([b + k, b + (k + 1) % n]) }; cer(0, 0, .95, 24); cer(0, .2, .5, 12); const b = s.length; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; s.push([Math.sin(a) * .8, Math.cos(a) * .8]); l.push([k * 2, b + k]) } const c = s.length; s.push([0, 0], [.42, .56], [-.5, .18]); l.push([c, c + 1], [c, c + 2]); return { s, l } },
    () => { const s = [], l = [], n = 13; for (let k = 0; k < n; k++) { const a = -Math.PI / 2 - 1.95 + k / (n - 1) * 3.9; s.push([Math.cos(a) * .95, Math.sin(a) * .95 + .1]) } for (let k = 1; k < n - 1; k++) { const a = -Math.PI / 2 - 1.62 + (k - 1) / (n - 3) * 3.24; s.push([Math.cos(a) * .8, Math.sin(a) * .74 + .38]) } for (let k = 0; k < n - 1; k++) l.push([k, k + 1]); l.push([n - 1, s.length - 1]); for (let k = s.length - 1; k > n; k--) l.push([k, k - 1]); l.push([n, 0]); return { s, l } }
  ];

  /* ---------- le château ---------- */
  function chateau(T) {
    const B = bloc(), R = bloc(), W = bloc(), con = (r, h, n = 10) => new THREE.ConeGeometry(r, h, n), tour = (x, z, r, h, ht) => { B.pose(new THREE.CylinderGeometry(r, r * 1.12, h, 10), x, h / 2, z); B.pose(new THREE.CylinderGeometry(r * 1.24, r, 2.2, 10), x, h - .6, z); R.pose(con(r * 1.36, ht), x, h + .5 + ht / 2, z); const a = Math.atan2(x, z); for (let k = 0; k < 3; k++) W.pose(new THREE.PlaneGeometry(.8, 2), x + Math.sin(a + k * .5 - .5) * (r + .12), h * (.45 + k * .17), z + Math.cos(a + k * .5 - .5) * (r + .12), a + k * .5 - .5) };
    for (let i = 0; i < 5; i++) { const a = i * PAS, b = a + PAS, x = Math.sin(a) * 14, z = -Math.cos(a) * 14, x2 = Math.sin(b) * 14, z2 = -Math.cos(b) * 14; tour(x, z, 2.7, 25 + (i % 2) * 6 + (i ? 0 : 6), 14 + (i % 3) * 3); const mx = (x + x2) / 2, mz = (z + z2) / 2, l = Math.hypot(x2 - x, z2 - z), ry = -Math.atan2(z2 - z, x2 - x); if (i === 2) { for (const s of [-1, 1]) B.dalle(l / 2 - 2.6, 15, 2.6, mx + s * (l / 4 + 1.3), 0, mz); B.dalle(5.2, 6.6, 2.6, mx, 8.4, mz) } else B.dalle(l, 15, 2.6, mx, 0, mz, ry); for (let k = 0; k < 6; k++) B.pose(new THREE.BoxGeometry(1.3, 1.6, 2.7), mix(x, x2, (k + .5) / 6), 15.7, mix(z, z2, (k + .5) / 6), ry); const no = a + PAS / 2, nx = Math.sin(no) * 1.42, nz = -Math.cos(no) * 1.42; for (const u of [.24, .42, .58, .76]) for (const h of [6.4, 11]) if (!(i === 2 && Math.abs(u - .5) < .1 && h < 9) && (u * 50 + h * 3 + i) % 5 > 1) W.pose(new THREE.PlaneGeometry(.9, 2.1), mix(x, x2, u) + nx, h, mix(z, z2, u) + nz, Math.atan2(nx, nz)); for (const h of [5, 9.4]) W.pose(new THREE.PlaneGeometry(.7, 1.7), x + Math.sin(a) * 2.98, h, z - Math.cos(a) * 2.98, Math.PI - a) }
    B.dalle(9.5, 44, 9.5, 0, 0, 0); B.dalle(11, 1.8, 11, 0, 43, 0); R.pose(pyr(10.6, 10.6, 24), 0, 57, 0); for (const [a, b, h] of [[-1, 1, 52], [1, 1, 47], [1, -1, 56], [-1, -1, 49]]) tour(a * 5, b * 5, 1.7, h, 13); B.dalle(13, 27, 8, 0, 0, 7.4); R.pose(pente(9, 14, 10), 0, 27, 7.4, Math.PI / 2);
    for (let k = 0; k < 5; k++) for (let i = -1; i < 2; i++) if ((k * 3 + i + 9) % 4) W.pose(new THREE.PlaneGeometry(1, 2.3), i * 2.7, k < 3 ? 11 + k * 6 : 32 + (k - 3) * 6, k < 3 ? 11.55 : 4.85); 
    const gB = B.geo(), gR = R.geo(), gW = W.geo(), o = { haut: new THREE.Group(), bas: new THREE.Group() };
    o.mB = mat({ t: T.pierre, e: 5, c: 0xc8c0b4 }); o.mR = mat({ t: T.tuile, e: 4, c: 0xb4b0a8 }); o.lW = lueur(0xe4bd78); mesh(gB, o.mB, o.haut); mesh(gR, o.mR, o.haut); o.fen = mesh(gW, o.lW, o.haut); const pg = new THREE.PlaneGeometry(5.2, 8.4).translate(0, 4.2, 12.1); o.lP = lueur(0xe8c488, { t: DEG }); o.lP.uniforms.uI = o.lW.uniforms.uI; mesh(pg, o.lP, o.haut);
    const M2 = new THREE.MeshBasicMaterial({ color: 0x08080a, fog: false }), M3 = new THREE.MeshBasicMaterial({ color: 0x141416, fog: false }); o.lW2 = lueur(0xe0b470); mesh(gB, M2, o.bas); mesh(gR, M3, o.bas); mesh(gW, o.lW2, o.bas); const lP2 = lueur(0xe0b87c, { t: DEG }); lP2.uniforms.uI = o.lW2.uniforms.uI; mesh(pg, lP2, o.bas); o.bas.scale.y = -1;
    const eg = new THREE.EdgesGeometry(gB, 30), er = new THREE.EdgesGeometry(gR, 30), tri = q => { const a = q.attributes.position.array, n = a.length / 6, id = [...Array(n).keys()].sort((i, j) => a[i * 6 + 1] - a[j * 6 + 1]), r = new Float32Array(a.length); id.forEach((i, k) => r.set(a.subarray(i * 6, i * 6 + 6), k * 6)); return r }, tot = new Float32Array(eg.attributes.position.array.length + er.attributes.position.array.length); tot.set(eg.attributes.position.array); tot.set(er.attributes.position.array, eg.attributes.position.array.length); const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tot, 3)); tg.setAttribute('position', new THREE.BufferAttribute(tri(tg), 3)); o.trait = new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: 0xffdf9a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); o.nT = tot.length / 3; o.trait2 = new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: 0x8a7a58, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); o.bas.add(o.trait2); o.haut2 = new THREE.Group(); o.haut2.add(o.trait);
    return o
  }

  return {
    title: 'La Brume', bg: 0x0b0b0b, dens: .02, fog: '#4a4642', R: RMAX, spawn: [-4, 141, .06], torche: .85, danger: false, mix: { air: .05, drone: .12, bell: 0, music: 0 },
    hand: new THREE.Color(.92, .92, .94),
    async prepare(D) { D.tx = await K.pack('brume'); const im = new Image(); await new Promise(r => { im.onload = im.onerror = r; im.src = 'tex/kn_back.webp' }); D.dos = im.width ? K.nearestTex(im) : null },
    build(D) {
      const S = D.scene, T = D.tx, n0 = nFinis(); let sd = 23; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647; D.finis = n0; D.U = U; D.piste = PISTE; K.lieu('Le monde des idées');
      D.leve = mem.fin ? 1 : 0; D.col = []; D.murs = [];
      const hemi = new THREE.HemisphereLight(0xb8b6b2, 0x4a4844, .5); S.add(hemi); const dl = new THREE.DirectionalLight(0xc8c8cc, .55); dl.position.set(-60, 90, 40); S.add(dl); D.hemi = hemi; D.dl = dl;
      /* le ciel : la même brume, et des étoiles derrière */
      const ciel = mesh(new THREE.SphereGeometry(1500, 24, 16), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: BRUME + 'varying vec3 vD;void main(){gl_FragColor=vec4(brumeCol(normalize(vD)),1.);}' }), S); ciel.renderOrder = -20; ciel.frustumCulled = false; D.ciel = ciel;
      { const n = 900, p = new Float32Array(n * 3), a = new Float32Array(n); for (let i = 0; i < n; i++) { const u = .1 + .9 * rn(), t = rn() * TAU, q = Math.sqrt(1 - u * u); p.set([Math.cos(t) * q * 1200, u * 1200, Math.sin(t) * q * 1200], i * 3); a[i] = rn() } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aP', new THREE.BufferAttribute(a, 1)); D.etoiles = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uLeve: U.uLeve, uFeu: U.uFeu }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float aP;uniform float uT,uLeve,uFeu;varying float vI;void main(){float e=normalize(position).y;vI=(.25+.75*fract(aP*31.))*(.7+.3*sin(uT*(.5+aP)+aP*50.))*smoothstep(mix(.42,.05,uLeve),mix(.95,.5,uLeve),e)*mix(.4,.9,max(uLeve,(1.-uFeu)*.5));if(fract(aP*17.)>.2+.8*uLeve)vI=0.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=aP>.93?2.:1.;}', fragmentShader: 'varying float vI;void main(){gl_FragColor=vec4(vec3(.8,.78,.72)*vI,1.);}' })); D.etoiles.renderOrder = -19; D.etoiles.frustumCulled = false; S.add(D.etoiles) }
      /* le sol, percé au centre */
      const sol = mesh(new THREE.RingGeometry(24, 620, 80, 14), mat({ t: T.cendre, e: 5, sol: 1, c: 0xf0ece6 }), S); sol.rotation.x = -Math.PI / 2;
      { const a = sol.geometry.attributes, p = a.position, nn = a.normal; for (let i = 0; i < p.count; i++) { nn.setXYZ(i, 0, 0, 1) } }
      /* projection en local : le sol est tourné, sa face regarde +z local, donc on lit xy. C'est bien ce que fait mat() */

      /* ---------- bâtiments ---------- */
      D.bat = LIEUX.map((l, i) => { const b = BAT[i](T), a = i * PAS, x = Math.sin(a) * RL, z = -Math.cos(a) * RL; b.g.position.set(x, 0, z); b.g.rotation.y = -a; S.add(b.g); b.i = i; b.l = l; b.a = a; b.x = x; b.z = z; b.c = Math.cos(-a); b.s = Math.sin(-a);
        b.mond = (lx, lz) => [x + lx * b.c + lz * b.s, z - lx * b.s + lz * b.c]; b.loc = (wx, wz) => { const dx = wx - x, dz = wz - z; return [dx * b.c - dz * b.s, dx * b.s + dz * b.c] };
        [b.px, b.pz] = b.mond(...b.porte); [b.ax, b.az] = b.mond(0, b.devant); b.fini = fini(l.id); b.eclat = 0;
        D.ints.push({ x: b.px, z: b.pz, r: 6.5, label: () => D.cine ? null : `${l.porte}`, act: () => D.entrer(b) }); return b });
      D.entrer = async b => {
        K.busy = true; let ok = false; try { const r = await fetch(`niveaux/${b.l.id}.js`, { method: 'HEAD' }); ok = r.ok && /script/.test(r.headers.get('content-type') || 'script') } catch (e) { }
        if (ok) { K.busy = false; mem.der = b.l.id; sauve(); K.aller(b.l.id); return }
        K.tone([110, 82.4], 'sine', 1.8, .1, .12); await K.say(b.l.nom, [b.l.clos, "La porte ne s'ouvre pas encore."])
      };

      /* ---------- les tracés dans le ciel ---------- */
      D.traces = LIEUX.map((l, i) => { const t = TRACES[i](), g = new THREE.Group(), a = i * PAS, r = 235; g.position.set(Math.sin(a) * r, 150, -Math.cos(a) * r); g.lookAt(0, 20, 0); S.add(g); const E = 44, lp = new Float32Array(t.l.length * 6), jit = t.s.map(([x, y]) => [-x * E, y * E, 0]); void 0;
        t.l.forEach(([p, q], k) => { lp.set(jit[p], k * 6); lp.set(jit[q], k * 6 + 3) }); const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); const lm = new THREE.LineBasicMaterial({ color: 0xffd68a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), li = new THREE.LineSegments(lg, lm); g.add(li);
        const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(jit.flat()), 3)); pg.setAttribute('aP', new THREE.BufferAttribute(new Float32Array(jit.map(() => rn())), 1)); const pm = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uI: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float aP;uniform float uT;varying float vI;void main(){vI=.65+.35*sin(uT*(1.+aP*2.)+aP*40.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=aP>.7?3.:2.;}', fragmentShader: 'uniform float uI;varying float vI;void main(){gl_FragColor=vec4(vec3(1.,.86,.56)*vI*uI*1.5,1.);}' }), pt = new THREE.Points(pg, pm); g.add(pt); const ha = halo(g, 0, 0, -2, 130, 0xd8b878, .12); li.renderOrder = pt.renderOrder = -5; ha.renderOrder = -6;
        return { g, li, lm, pm, ha, n: t.l.length * 2, k: 0, v: 0, dir: g.position.clone().normalize() } });

      /* ---------- le dodécaèdre ---------- */
      { const g = D.dode = new THREE.Group(); g.position.set(0, 32, 0); S.add(g); const geo = new THREE.DodecahedronGeometry(13), p = geo.attributes.position, nf = []; for (let f = 0; f < 12; f++) { const v = V3(); for (let k = 0; k < 9; k++) v.add(V3().fromBufferAttribute(p, f * 9 + k)); nf.push(v.normalize()) } const paire = Array(12).fill(-1); let q = 0; for (let f = 0; f < 12; f++) if (paire[f] < 0) { let m = 0, mi = f; for (let h = 0; h < 12; h++) { const d = nf[f].dot(nf[h]); if (d < m) { m = d; mi = h } } paire[f] = paire[mi] = q++ }
        const co = new Float32Array(p.count * 3); geo.setAttribute('color', new THREE.BufferAttribute(co, 3)); const fm = mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), g), ar = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.DodecahedronGeometry(13), 5), new THREE.LineBasicMaterial({ color: 0xffdc9c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); g.add(ar); const pe = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.DodecahedronGeometry(5.2), 5), ar.material); g.add(pe); D.dodeH = halo(S, 0, 32, 0, 62, 0xe6d4a8, .3);
        D.face = Array(6).fill(0); D.faceC = k => { for (let f = 0; f < 12; f++) { const v = k[paire[f]] * (.75 + .25 * Math.sin(f * 2.1 + U.uT.value)); for (let j = 0; j < 9; j++) { co[(f * 9 + j) * 3] = .8 * v; co[(f * 9 + j) * 3 + 1] = .66 * v; co[(f * 9 + j) * 3 + 2] = .38 * v } } geo.attributes.color.needsUpdate = true }; D.dodeAr = ar; D.dodePe = pe;
        const r = D.dodeR = g.clone(); r.scale.y = -1; r.position.y = -32; r.children[0].material = r.children[0].material.clone(); S.add(r) }

      /* ---------- l'eau du centre : le reflet d'un château qui n'est pas là ---------- */
      const C = D.chateau = chateau(T); S.add(C.haut, C.bas, C.haut2); C.haut.visible = !!mem.fin; C.haut2.visible = false; C.vu = mem.fin ? 1 : 0;
      { const e = mesh(new THREE.CircleGeometry(24.2, 48), new THREE.MeshBasicMaterial({ color: 0x0a0b0c, transparent: true, opacity: .4, depthWrite: false, fog: false }), S, 0, -.02, 0); e.rotation.x = -Math.PI / 2; e.renderOrder = 1; const fond = mesh(new THREE.SphereGeometry(110, 20, 12, 0, TAU, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x040405, side: THREE.BackSide, fog: false }), S, 0, -.3, 0); fond.renderOrder = -10; D.fond = fond;
        const M = bloc(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + rn() * .05; M.boite(3.6 + rn(), .5 + rn() * .3, 1.5, Math.sin(a) * 24.4, .08, Math.cos(a) * 24.4, a, (rn() - .5) * .16, (rn() - .5) * .1) } mesh(M.geo(), mat({ t: T.pierre, e: 3, c: 0xa8a29a }), S);
        D.ondes = Array.from({ length: 7 }, () => { const o = mesh(new THREE.RingGeometry(.86, 1, 28), new THREE.MeshBasicMaterial({ color: 0xd8d0bc, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), S, 0, .02, 0); o.rotation.x = -Math.PI / 2; o.t = 9; return o }) }

      /* ---------- les anciennes routes : les cinq traits de l'étoile, sous la cendre ---------- */
      const R5 = [[0, 2], [2, 4], [4, 1], [1, 3], [3, 0]], dal = [], droite = (i, j) => { const A = D.bat[i], B = D.bat[j], dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz); return [A.x, A.z, dx / l, dz / l, l] };
      for (const [i, j] of R5) { const [x, z, dx, dz, l] = droite(i, j); for (let s = 40; s < l - 40; s += 2.7) for (const q of [-1, 1]) { if (rn() < .34) continue; dal.push([x + dx * s - dz * q * 1.15 + (rn() - .5) * .5, z + dz * s + dx * q * 1.15 + (rn() - .5) * .5, Math.atan2(dx, dz) + (rn() - .5) * .22, .8 + rn() * .35, rn()]) } }
      const da = new THREE.InstancedMesh(new THREE.BoxGeometry(2, .36, 2.4), mat({ t: T.pierre, e: 6, c: 0x8f8a83 }), dal.length); dal.forEach(([x, z, a, k, h], i) => da.setMatrixAt(i, mm.compose(V3(x, -.12 + h * .12, z), qq.setFromEuler(ee.set((h - .5) * .07, a, (h * 7 % 1 - .5) * .07)), V3(k, 1, k)))); da.frustumCulled = false; S.add(da);
      /* les mêmes traits, en or, pour la fin */
      const penta = new Float32Array(5 * 6), P5 = []; D.route = R5.map(([i, j]) => { const [x, z, dx, dz, l] = droite(i, j), o = mesh(new THREE.PlaneGeometry(1, 1), lueur(0xffd488, { t: pxCanvas(8, 1, q => { [.12, .3, .7, 1, 1, .7, .3, .12].forEach((v, k) => { q.fillStyle = `rgba(255,255,255,${v})`; q.fillRect(k, 0, 1, 1) }) }) }), S); o.rotation.set(-Math.PI / 2, 0, -Math.atan2(dx, dz) + Math.PI, 'YXZ'); o.rotation.set(0, 0, 0); o.visible = false; const g = o.geometry; g.rotateX(-Math.PI / 2); g.translate(0, 0, .5); o.rotation.y = Math.atan2(dx, dz); o.position.set(x, .4, z); return { o, l, k: mem.fin ? 1 : 0 } }); void penta; void P5;

      /* ---------- ce que la brume laisse voir de près : pierres levées, roseaux, tambours de colonnes, perches ---------- */
      const libre = (x, z, m = 5) => { if (Math.hypot(x, z) < 31 || Math.hypot(x, z) > 172 || Math.hypot(x, z - 128) < 16) return false; for (const b of D.bat) { const [lx, lz] = b.loc(x, z); if (Math.abs(lx) < 66 && lz > -70 && lz < 110) { if (Math.abs(lx) < 11 || lz < 52) return false } } for (const [i, j] of R5) { const [ax, az, dx, dz] = droite(i, j); if (Math.abs((x - ax) * dz - (z - az) * dx) < m) return false } return true }; D.libre = libre;
      const seme = (n, m = 5) => { const r = []; for (let k = 0; k < n * 30 && r.length < n; k++) { const a = rn() * TAU, d = 30 + Math.sqrt(rn()) * 142, x = Math.sin(a) * d, z = Math.cos(a) * d; if (libre(x, z, m) && r.every(q => Math.hypot(q[0] - x, q[1] - z) > 7)) r.push([x, z]) } return r };
      const inst = (g, m, L, f) => { const o = new THREE.InstancedMesh(g, m, L.length); L.forEach((q, i) => o.setMatrixAt(i, f(q, i))); o.frustumCulled = false; S.add(o); return o }, MA = (x, y, z, rx, ry, rz, sx, sy, sz) => mm.clone().compose(V3(x, y, z), qq.setFromEuler(ee.set(rx, ry, rz, 'YXZ')), V3(sx, sy, sz));
      const men = seme(COARSE ? 34 : 46), pg = tronc(1.5, .9, 1, .55, 1); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setX(i, p.getX(i) * .8 + .12); pg.computeVertexNormals() }
      inst(pg, mat({ t: T.pierre, e: 7, c: 0x9a958d }), men, ([x, z], i) => { const h = 2.2 + rn() * (i % 7 ? 2.6 : 8), k = 1 + h * .13; D.col.push([x, z, k + .25]); return MA(x, h / 2 - .25, z, (rn() - .5) * .22, rn() * 6, (rn() - .5) * .22, k, h, k) });
      const ros = pxCanvas(32, 40, q => { for (let i = 0; i < 15; i++) { let x = 3 + rn() * 26, v = (rn() - .5) * .5; const h = 14 + rn() * 25, c = rn() < .5 ? '#5e5950' : '#837c70'; for (let y = 39; y > 39 - h; y--) { x += v; v += (rn() - .5) * .12; q.fillStyle = c; q.fillRect(x | 0, y, 1, 1) } if (rn() < .5) { q.fillStyle = '#9a9284'; q.fillRect((x | 0) - 1, 40 - h, 2, 5) } } }), rog = bloc().pose(new THREE.PlaneGeometry(2.2, 2.7), 0, 1.3, 0).pose(new THREE.PlaneGeometry(2.2, 2.7), 0, 1.3, 0, Math.PI / 2).geo(), touf = []; for (const [x, z] of seme(COARSE ? 26 : 40, 3)) for (let k = 0; k < 5; k++) touf.push([x + (rn() - .5) * 6, z + (rn() - .5) * 6]);
      inst(rog, mat({ t: ros, uv: 1, alpha: 1, cote: 1, em: 0x0c0b0a }), touf, ([x, z]) => MA(x, 0, z, 0, rn() * 3, 0, 1, .7 + rn() * .7, 1));
      const tam = seme(16, 6), tg = new THREE.CylinderGeometry(1.5, 1.5, 2.6, 14); inst(tg, mat({ t: T.pierre, e: 5, c: 0x9c968d }), tam, ([x, z], i) => { D.col.push([x, z, 2]); return i % 3 ? MA(x, 1.2, z, Math.PI / 2, rn() * 6, 0, 1, 1, 1) : MA(x, 1.1, z, .05, rn(), .06, 1.1, 1, 1.1) });
      const per = seme(22, 3), hg = bloc().boite(.12, 6, .12, 0, 3, 0).boite(1.3, .1, .1, .5, 5.7, 0).geo(); inst(hg, mat({ t: T.bois, e: 3, c: 0x847c72 }), per, ([x, z]) => MA(x, 0, z, (rn() - .5) * .3, 0, (rn() - .5) * .3, 1, 1, 1));
      const chi = pxCanvas(20, 40, q => { for (let x = 0; x < 20; x++) { const h = 24 + Math.sin(x * .9) * 5 + rn() * 9; for (let y = 0; y < h; y++) { const p = (x + (y >> 3)) % 7; q.fillStyle = p < 1 ? '#3c3936' : p < 4 ? '#6a655f' : '#565250'; if (!(y > 15 && rn() < .04)) q.fillRect(x, y, 1, 1) } } }); D.linges = per.map(([x, z]) => [x, z, rn() * 6]); D.linge = inst(new THREE.PlaneGeometry(1.1, 2.4).translate(0, -1.2, 0), mat({ t: chi, uv: 1, alpha: 1, cote: 1 }), per, ([x, z]) => MA(x + .6, 5.65, z, 0, 0, 0, 1, 1, 1));

      /* ---------- lieux-dits : la corde, l'escalier, la barque de pêcheur, la table ---------- */
      const pol = (d, r) => [Math.sin(d * Math.PI / 180) * r, -Math.cos(d * Math.PI / 180) * r];
      { const [x, z] = pol(186, 82), g = D.corde = new THREE.Group(); g.position.set(x, 0, z); S.add(g); const co = pxCanvas(4, 8, q => { q.fillStyle = '#8c8272'; q.fillRect(0, 0, 4, 8); q.fillStyle = '#5a5347'; for (let y = 0; y < 8; y++) q.fillRect((y >> 1) % 4, y, 1, 1) }); co.wrapS = co.wrapT = THREE.RepeatWrapping; co.repeat.set(1, 120); mesh(new THREE.CylinderGeometry(.06, .06, 70, 6, 1, true), mat({ t: co, uv: 1, c: 0x8e8a84 }), g, 0, 36.2, 0); mesh(new THREE.SphereGeometry(.2, 7, 6), mat({ t: T.bois, e: 1, c: 0x9a907e }), g, 0, 1.15, 0); mesh(new THREE.CylinderGeometry(.16, .3, .5, 7), mat({ t: T.bois, e: 1, c: 0x9a907e }), g, 0, .82, 0); g.t = 9; D.cordeH = halo(g, 0, 1.4, 0, 3, 0xe8d8b0, .35);
        D.ints.push({ x, z, r: 3, label: () => g.t > 5 ? 'Tirer la corde' : null, act: () => { g.t = 0 } }) }
      { const [x, z] = pol(118, 74), g = new THREE.Group(), B = bloc(), a = -Math.PI * .35; g.position.set(x, 0, z); g.rotation.y = a; S.add(g); for (let i = 0; i < 15; i++) B.dalle(3.2, (i + 1) * .48, 1.1, 0, 0, -i * 1.05); B.dalle(3.2, 7.4, 4, 0, 0, -17.6); for (const s of [-1, 1]) B.dalle(.4, 8.4, 4, s * 1.7, 0, -17.6); mesh(B.geo(), mat({ t: T.pierre, e: 3.4, c: 0xaaa49b }), g); const c = Math.cos(a), s = Math.sin(a); D.marche = (wx, wz) => { const dx = wx - x, dz = wz - z, lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) > 1.75 || lz > .8 || lz < -19.6) return 0; return lz < -15.6 ? 7.4 : Math.min(7.4, Math.floor((-lz + .55) / 1.05 + 1) * .48) }; D.escalier = [x, z] }
      { const [x, z] = pol(252, 92), g = new THREE.Group(); g.position.set(x, .5, z); g.rotation.set(.16, .7, .3); S.add(g); const s = new THREE.Shape(); s.moveTo(-3.4, .9); s.quadraticCurveTo(-2.6, -.4, 0, -.5); s.quadraticCurveTo(2.6, -.4, 3.4, .9); s.lineTo(3.1, .9); s.quadraticCurveTo(2.4, -.1, 0, -.2); s.quadraticCurveTo(-2.4, -.1, -3.1, .9); s.closePath(); const B = bloc(); for (let k = 0; k < 7; k++) { const u = k / 6 * 2 - 1, w = 1 - u * u * .55; B.pose(new THREE.ExtrudeGeometry(s, { depth: .34, bevelEnabled: false, curveSegments: 5 }), 0, u * u * .5, u * 1.05 - .17, 0, 0, 0, w, 1, 1) } B.boite(.3, .12, 2, -1, .5, 0); B.boite(.3, .12, 2, 1.1, .5, 0); B.boite(.1, .1, 5, .4, .9, .8, .5, .1, 0); mesh(B.geo(), mat({ t: T.bois, e: 2.4, c: 0xa09788 }), g); D.col.push([x, z, 2.6]); const l = D.lanterne = halo(S, x + 2.4, 1.72, z + 1.7, 2.4, 0xf0dca8, .7); mesh(new THREE.BoxGeometry(.22, .34, .22), mat({ basic: 1, c: 0xffe8b0 }), S, x + 2.4, 1.72, z + 1.7); mesh(new THREE.CylinderGeometry(.04, .06, 1.6, 5), mat({ c: 0x5a544c }), S, x + 2.4, .75, z + 1.7); void l }
      { const [x, z] = pol(38, 88), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = .5; S.add(g); const B = bloc(); B.boite(9, .16, 1.3, 0, .95, 0); for (const s of [-1, 1]) for (const u of [-1, 0, 1]) B.boite(.16, .95, .16, u * 4, .47, s * .5); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const q = -3.8 + i * 1.5, tb = (i * 3 + (s > 0 ? 1 : 0)) % 5 === 0; const h = tb ? .3 : 0; B.boite(.6, .1, .6, q, tb ? .35 : .55, s * 1.2, 0, tb ? s * 1.4 : 0); B.boite(.6, .9, .1, q, tb ? .1 : 1, s * (1.48 + h * 2), 0, tb ? s * 1.4 : 0); if (!tb) for (const c of [-1, 1]) for (const d of [-1, 1]) B.boite(.08, .55, .08, q + c * .25, .27, s * 1.2 + d * .25) } mesh(B.geo(), mat({ t: T.bois, e: 2, c: 0x928a7e }), g); const Q = bloc(); for (let i = 0; i < 9; i++) Q.pose(new THREE.CylinderGeometry(.24, .18, .05, 8), -3.8 + i * .95, 1.06, (i % 2 ? 1 : -1) * .38); mesh(Q.geo(), mat({ c: 0xaaa69e }), g); D.bougies = [-2.2, .4, 2.8].map(q => { mesh(new THREE.CylinderGeometry(.05, .06, .34, 6), mat({ c: 0xd8d0c0 }), g, q, 1.2, 0); const f = K.flame(g, 1.4, .9); f.position.x = q; return f }); D.table = [x, z]; for (let i = -1; i < 2; i++) D.col.push([x + Math.cos(.5) * i * 3.4, z - Math.sin(.5) * i * 3.4, 1.7]) }

      /* ---------- les personnages, dessinés ---------- */
      const perso = D.perso = (t, h, par = S, opt = {}) => { const im = t.image, w = h * im.width / im.height, m = mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), mat({ t, uv: 1, alpha: 1, cote: 1, em: opt.em ?? 0x242322, ...opt }), par); m.regarde = () => { m.rotation.y = Math.atan2(P.x - m.position.x, P.z - m.position.z) }; return m };
      const KX = 1.5, KZ = 129; D.feuC = [KX - 2.6, KZ + .6]; D.chev = perso(T.chevalier, 1.95, S, { em: 0x3a3634 }); D.chev.position.set(KX, 0, KZ); D.col.push([KX, KZ, 1.3], [D.feuC[0], D.feuC[1], .7]);
      { const g = new THREE.Group(); g.position.set(D.feuC[0], 0, D.feuC[1]); S.add(g); mesh(new THREE.CylinderGeometry(.045, .06, 1.7, 6), mat({ t: T.bois, e: 1, c: 0x8a8072 }), g, 0, .85, 0).rotation.z = .09; mesh(new THREE.CylinderGeometry(.11, .07, .3, 7), mat({ c: 0x34302c }), g, -.08, 1.72, 0); const f = K.flame(g, 1.8, 2.3); f.position.x = -.09; D.torche2 = new THREE.PointLight(0xffd8a8, 15, 22, 1.5); D.torche2.position.set(-.09, 2.1, .1); g.add(D.torche2); D.torcheH = halo(g, -.09, 2, 0, 5, 0xf0d4a0, .36); const B = bloc(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; B.boite(.34, .26, .28, Math.cos(a) * .55, .08, Math.sin(a) * .55, a, rn(), rn()) } mesh(B.geo(), mat({ t: T.pierre, e: 1.4, c: 0x9a948c }), g); if (n0 >= 5) D.chev.visible = false }
      if (D.dos) { D.debout = perso(D.dos, 2.5, S, { em: 0x1c1a19, c: 0xd0ccc8 }); D.debout.position.set(KX, 0, KZ - 1.5); D.debout.visible = n0 >= 5 }
      const NB = ['aucun', 'un', 'deux', 'trois', 'quatre', 'cinq'], DITS = [
        ["Assieds-toi, si tu veux. Moi, je ne me lève plus.", "Il y a cinq lieux dans cette brume. Tu ne les verras pas, mais le ciel les dessine. Lève la tête.", "Un conseil. Ta flamme éclaire tes pieds et te cache tout le reste. Souffle-la de temps en temps."],
        ["Tu en es revenu. Bien.", "Moi, je suis allé jusqu'à la porte d'Éleusis. J'entendais chanter derrière.", "J'ai posé la main sur le bronze. Il était tiède. Je n'ai pas osé entrer."],
        ["Aux autres, j'ai dit que la porte était fermée. Je le raconte encore.", "Elle était ouverte."],
        ["Après ça, j'ai marché des années. J'ai trouvé une porte debout, toute seule. Je l'ai passée onze fois.", "Derrière, c'était toujours la même brume. Reviens la voir quand il ne te restera qu'un lieu. Elle change d'avis."],
        ["Quelqu'un est passé tout à l'heure, avec ta flamme et ton pas. Je l'ai salué. Il regardait devant lui.", "Il te reste un lieu. Moi, il m'en restait cinq."],
        ["Tu les as faits tous les cinq.", "Alors c'était donc ça, au milieu. Toutes ces années, j'étais assis devant.", "Passe devant. Je te suis. Cette fois, je me lève."]];
      D.ints.push({ x: KX - .4, z: KZ, r: 4.2, label: () => D.cine ? null : 'Parler au chevalier', act: async () => { const n = nFinis(); await K.say('Le chevalier', DITS[n]); mem.parle = n; sauve(); if (!n) K.obj('Suis un des tracés d\'or.') } });
      D.lumP = new THREE.PointLight(0xf0e0c0, 0, 34, 1.3); S.add(D.lumP); D.lumS = new THREE.PointLight(0xf0dcc0, 0, 20, 1.4); S.add(D.lumS);

      /* ---------- les pas dans la cendre ---------- */
      { const NP = 180, t = pxCanvas(10, 20, q => { q.fillStyle = '#45403a'; q.fillRect(2, 1, 6, 8); q.fillRect(1, 3, 8, 5); q.fillRect(3, 9, 4, 3); q.fillRect(2, 12, 6, 7); q.fillStyle = '#6a645c'; q.fillRect(3, 3, 4, 1); q.fillRect(3, 6, 4, 1); q.fillRect(3, 15, 4, 1) }), nu = pxCanvas(12, 24, q => { q.fillStyle = '#2e2a26'; q.fillRect(3, 6, 7, 7); q.fillRect(4, 12, 5, 4); q.fillRect(3, 16, 6, 7); for (const [x, y, w] of [[2, 3, 3], [5, 2, 2], [7, 2, 2], [9, 3, 1], [10, 5, 1]]) q.fillRect(x, y, w, 3) });
        const g = new THREE.PlaneGeometry(.27, .5).rotateX(-Math.PI / 2), f = (t, n) => { const o = new THREE.InstancedMesh(g, mat({ t, uv: 1, alpha: 1, c: 0xb0aaa2 }), n); o.material.polygonOffset = true; o.material.polygonOffsetFactor = -3; o.material.polygonOffsetUnits = -3; for (let i = 0; i < n; i++) o.setMatrixAt(i, mm.makeScale(0, 0, 0)); o.frustumCulled = false; S.add(o); return o };
        D.pas = f(t, NP); D.pasN = f(nu, 40); let i = 0, j = 0, cote = 1; D.pose = (x, z, yaw, autre) => { if (Math.hypot(x, z) < 24.5) { const o = D.ondes.find(o => o.t > 2.4); if (o) { o.t = 0; o.position.set(x, .02, z) } return } const o = autre ? D.pasN : D.pas, k = autre ? j++ % 40 : i++ % NP; cote = -cote; const cx = Math.cos(yaw) * .16 * cote, cz = -Math.sin(yaw) * .16 * cote; o.setMatrixAt(k, mm.compose(V3(x + cx, .035, z + cz), qq.setFromEuler(ee.set(0, yaw, 0)), V3(autre ? 1.25 * cote : cote, 1, autre ? 1.25 : 1))); o.instanceMatrix.needsUpdate = true; o.material.side = THREE.DoubleSide } }

      /* ---------- cendre en suspension et nappes ---------- */
      { const n = COARSE ? 160 : 260, p = new Float32Array(n * 3), g = new THREE.BufferGeometry(); for (let i = 0; i < n * 3; i++) p[i] = rn(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); D.susp = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uFeu: U.uFeu, uLeve: U.uLeve }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float uT,uFeu,uLeve;varying float vI;void main(){vec3 b=vec3(30.,9.,30.),q=position*b+vec3(uT*.5+sin(uT*.4+position.y*20.)*.6,-uT*(.18+position.x*.3),uT*.22);q=mod(q-cameraPosition+b*.5,b)-b*.5+cameraPosition;float d=distance(q,cameraPosition);vI=(1.-smoothstep(8.,15.,d))*smoothstep(.8,2.,d)*mix(.1,.34,uFeu)*(1.-uLeve*.5);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);gl_PointSize=1.;}', fragmentShader: 'varying float vI;void main(){gl_FragColor=vec4(vec3(1.,.96,.9)*vI,1.);}' })); D.susp.frustumCulled = false; S.add(D.susp);
        const nt = pxCanvas(64, 24, q => { const I = q.createImageData(64, 24); for (let y = 0; y < 24; y++) for (let x = 0; x < 64; x++) { const u = (x - 31.5) / 32, v = (y - 11.5) / 12, b = cl(1 - u * u) * cl(1 - v * v) * (.6 + .4 * Math.sin(x * .33 + y * .2) * Math.cos(y * .5 + x * .11)), k = (y * 64 + x) * 4; I.data[k] = I.data[k + 1] = I.data[k + 2] = 255; I.data[k + 3] = Math.round(b * 9) / 9 * 255 } q.putImageData(I, 0, 0) });
        D.nappes = Array.from({ length: COARSE ? 6 : 10 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: nt, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.u = [rn(), rn(), .5 + rn(), 12 + rn() * 12]; m.scale.set(m.u[3], m.u[3] * .26, 1); S.add(m); return m }) }

      /* ---------- collisions : murs des bâtiments, bâtiment par bâtiment, puis les ronds ---------- */
      D.extra = [];        // murs de passage : la main, la porte. {x, z, c, s, m: [x0, x1, z0, z1]}
      const pousse = (l, m, e = .7) => { if (l[0] > m[0] - e && l[0] < m[1] + e && l[1] > m[2] - e && l[1] < m[3] + e) { const d = [l[0] - m[0] + e, m[1] + e - l[0], l[1] - m[2] + e, m[3] + e - l[1]], k = d.indexOf(Math.min(...d)); if (k === 0) l[0] = m[0] - e; else if (k === 1) l[0] = m[1] + e; else if (k === 2) l[1] = m[2] - e; else l[1] = m[3] + e; return true } return false };
      D.clamp = (x, z) => { const l0 = Math.hypot(x, z); if (l0 > RMAX) { x *= RMAX / l0; z *= RMAX / l0 }
        for (const b of D.bat) { if (Math.hypot(x - b.x, z - b.z) > 96) continue; const l = b.loc(x, z); let t = false; for (const m of b.murs) t = pousse(l, m) || t; if (t) [x, z] = b.mond(l[0], l[1]) }
        for (const e of D.extra) { const dx = x - e.x, dz = z - e.z, l = [dx * e.c - dz * e.s, dx * e.s + dz * e.c]; let t = false; for (const m of e.m) t = pousse(l, m, .5) || t; if (t) { x = e.x + l[0] * e.c + l[1] * e.s; z = e.z - l[0] * e.s + l[1] * e.c } }
        for (const [cx, cz, r] of D.col) { const q = Math.hypot(x - cx, z - cz) || .01; if (q < r) { x = cx + (x - cx) / q * r; z = cz + (z - cz) / q * r } }
        if (D.chateau.vu > .5) { const q = Math.hypot(x, z) || .01; if (q < 17.5) { x = x / q * 17.5; z = z / q * 17.5 } }
        const h1 = D.marche(x, z), h0 = D.marche(P.x, P.z); if (h1 - h0 > .75) { x = P.x; z = P.z } return [x, z] };

      D.ints.push({ x: 0, z: 18.4, r: 4.5, label: () => mem.fin && !D.cine ? 'Pousser la porte du château' : null, act: () => D.entrer({ l: { id: 'chateau', nom: 'Le château du gouffre', clos: "Derrière la porte, il n'y a pas de cour. Il y a du vide." } }) });
      /* la boule de feu creuse la brume */
      D.trou = 0; D.shotHit = s => { const p = s.g.position; U.uTrou.value.set(p.x, p.y, p.z, 1); D.trou = 1; return p.y < .15 };
      const f0 = K.cam.children.find(o => o.isPointLight && Math.abs(o.position.x + .3) < .01); if (f0) { D.torcheJ = f0; D.torcheC = f0.color.getHex(); f0.color.set(0xffc894) } if (window.PPWK) window.PPWK(.35);

      /* l'arrivée : devant le bâtiment d'où l'on vient, sinon près du chevalier */
      const vient = D.bat.find(b => b.l.id === K.vient), ch = K.vient === 'chateau'; if (vient) { const [x, z] = vient.mond(0, vient.devant - 6); D.spawn = [x, z, Math.PI - vient.a] } else if (ch) D.spawn = [0, 34, Math.PI];
      D.face = D.face.map((_, k) => k < (mem.compte ?? n0) ? 1 : 0); if (mem.fin && fini('chateau')) D.face[5] = 1;
      D.dir = [0, -1]; D.dm = 0; D.tm = 0; D.scene_ = null; D.px = D.spawn[0]; D.pz = D.spawn[2] === undefined ? 0 : D.spawn[1]; D.dp = 0; D.sons = D.sons || []; installe(D); objectif(D)
    },
    entree(D) {
      K.musique(.42, 6); const n = nFinis(); D.pret = 1;
      if (mem.compte === undefined) mem.compte = 0; if (n > mem.compte) { D.gain = { t: 0, n0: mem.compte, n }; mem.compte = n; sauve() } else sauve();
      if (n >= 5 && !mem.fin) D.fin = { t: 0 }
    },
    quitte(D) { if (D.arrete) D.arrete(); if (D.torcheJ) D.torcheJ.color.set(D.torcheC); if (window.PPWK) window.PPWK(1); K.gris(0); K.volume(1, .2); if (D.passe) { removeEventListener('keydown', D.passe); removeEventListener('pointerdown', D.passe) } },
    tick(D, t, dt) { tourne(D, t, dt) }
  };

  /* ========== la vie du lieu ========== */
  function objectif(D) { const n = nFinis(); K.obj(n >= 5 ? (mem.fin ? 'Le château est au milieu.' : '') : n ? `Encore ${['', 'un lieu', 'deux lieux', 'trois lieux', 'quatre lieux'][5 - n]} dans la brume.` : mem.parle === undefined ? 'Quelqu\'un veille, près d\'une torche.' : 'Suis un des tracés d\'or.') }

  function tourne(D, t, dt) {
    const S = D.scene, cam = K.cam, f = FLAME.k, nuit = 1 - f, L = D.leve, mix3 = (c, a, b, k) => c.setRGB(mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)); U.uT.value = t;
    /* la brume, selon la flamme */
    U.uFeu.value = f * (1 - L * .6); U.uLeve.value = L; U.uDens.value = mix(mix(.0225, .021, f), .0024, sm(L)); U.uPerce.value = mix(mix(.36, .93, f), .5, L);
    mix3(U.uBas.value, [.064, .0555, .046], [.029, .0248, .0202], f * (1 - L)); mix3(U.uHaut.value, [.0046, .0036, .0026], [.0036, .0028, .002], f); if (L) U.uBas.value.multiplyScalar(1 - .28 * L);
    D.hemi.intensity = mix(mix(1.5, .62, f), 1.5, L); D.dl.intensity = mix(mix(1.5, .5, f), 1.9, L); S.fog.density = U.uDens.value; S.fog.color.copy(U.uBas.value); D.fogCol.copy(U.uBas.value).multiplyScalar(2.2 * (1 - L * .75)); D.ciel.position.copy(cam.position); D.etoiles.position.copy(cam.position);
    if (D.trou > 0) { D.trou -= dt * .28; U.uTrou.value.w = Math.max(0, sm(D.trou)) }
    D.floorY = D.marche(P.x, P.z);

    /* bâtiments, lueurs, porte éclairée */
    let pr = null, pd = 1e9; const flash = D.corde.t < 7 ? Math.sin(cl((D.corde.t - 1.2) / 5) * Math.PI) : 0;
    for (const b of D.bat) { const d = Math.hypot(P.x - b.x, P.z - b.z); if (d < pd) { pd = d; pr = b } b.tick && b.tick(t); const v = b.vie(t), pro = sm(1 - (d - 45) / 60), loin = mix(.1 + .75 * pro, 1, nuit) * mix(1, 1.15, L), k = v * loin * (1 + flash * 1.6); for (const [m, i] of b.lum) m.material.uniforms.uI.value = i * k; b.halos.forEach((h, i) => h.material.opacity = h.userData.o * v * (i ? nuit * mix(1, .35, L) : mix(.12, 1, nuit)) * (1 + flash)) }
    D.pres = pr; D.presD = pd; D.lumP.position.set(...(() => { const [x, z] = pr.mond(pr.porte[0], pr.porte[1] + 3); return [x, 5, z] })()); D.lumP.intensity = 26 * pr.vie(t) * sm(1 - (pd - 70) / 30);

    /* les tracés : ils se dessinent quand on les regarde, le nom vient avec */
    const V = D.v_ || (D.v_ = V3()), W = D.w_ || (D.w_ = V3()); cam.getWorldDirection(V); let vu = null, vd = .955;
    D.traces.forEach((q, i) => { W.copy(q.g.position).sub(cam.position).normalize(); const c = V.dot(W); if (c > vd) { vd = c; vu = i } q.k = Math.min(1, q.k + dt * (D.pret ? (c > .8 ? .4 : .13) : 0)); q.li.geometry.setDrawRange(0, Math.floor(q.k * q.n / 2) * 2); const fi = D.bat[i].fini, base = fi ? 1.15 : .62 + .12 * Math.sin(t * .9 + i * 2), k = base * (vu === i ? 1.35 : 1) * mix(1, .8, f) * (1 + flash * .8) * (D.cine ? .7 : 1); q.lm.opacity = Math.min(1, k * .8); q.lm.color.setRGB(1.5 * k, 1.16 * k, .62 * k); q.pm.uniforms.uI.value = k * sm(q.k * 1.5); q.ha.material.opacity = (fi ? .2 : .1) * sm(q.k) * k });
    if (!D.cine && !K.busy) { if (vu !== null && P.pitch > .18) { D.tv = (D.tv || 0) + dt; if (D.tv > .5 && D.nomme !== vu) { D.nomme = vu; const l = LIEUX[vu]; K.obj(`${l.nom} · ${l.el}${D.bat[vu].fini ? ' · fini' : ''}`) } } else { D.tv = 0; if (D.nomme != null) { D.nomme = null; objectif(D) } } }

    /* le dodécaèdre */
    D.dode.rotation.set(t * .05, t * .11, 0); D.dodeR.rotation.set(-t * .05, t * .11, 0); D.dodePe.rotation.set(t * .2, -t * .31, 0); D.dodeR.position.y = -D.dode.position.y; const ma = D.face.map(v => v); if (D.gain) { const g = D.gain; g.t += dt; for (let k = g.n0; k < g.n; k++) ma[k] = D.face[k] = sm((g.t - 1.2 - (k - g.n0) * .7) / 1.6); if (!g.s && g.t > 1.2) { g.s = 1; K.tone([293.7, 440, 587.3, 880], 'sine', 4, .06, .16); if (!D.fin) K.toast(g.n - g.n0 > 1 ? 'Des faces s\'allument, là-haut.' : 'Deux faces s\'allument, là-haut.', 4200) } if (g.t > 8) D.gain = null } D.faceC(ma.map((v, k) => .035 + v * (.34 + .06 * Math.sin(t * 1.3 + k)))); { const k = mix(.75, 1, nuit) * (1 + flash * .6); D.dodeAr.material.color.setRGB(1.3 * k, 1.04 * k, .62 * k); D.dodeH.material.opacity = (.16 + .05 * nFinis()) * k; D.dodeH.position.y = D.dode.position.y }

    /* l'eau, le reflet, les ondes */
    const dc = Math.hypot(P.x, P.z); D.chateau.bas.visible = D.fond.visible = D.dodeR.visible = dc < 70 && !D.haute; D.chateau.lW2.uniforms.uI.value = (.8 + .12 * Math.sin(t * 1.7)) * mix(.45, 1, nuit); D.chateau.lW.uniforms.uI.value = D.chateau.vu * (1 + .1 * Math.sin(t * 1.3)); for (const o of D.ondes) if (o.t < 2.4) { o.t += dt; const u = o.t / 2.4; o.scale.setScalar(.3 + u * 3.4); o.material.opacity = .3 * (1 - u) }
    if (dc < 20 && !mem.fin && !D.ditEau && !K.busy) { D.ditEau = 1; K.toast('Il y a des fenêtres allumées, sous l\'eau.', 4200) }

    /* torche du chevalier, bougies, linges, corde */
    const vac = .85 + .1 * Math.sin(t * 9) + .1 * Math.random(); D.torche2.intensity = 15 * vac; D.torcheH.material.opacity = .36 * vac * mix(.55, 1, nuit); D.chev.regarde(); D.chev.scale.y = 1 + .006 * Math.sin(t * 1.4); if (D.debout && D.debout.visible) D.debout.rotation.y = Math.atan2(P.x - D.debout.position.x, P.z - D.debout.position.z);
    if ((D.nl = (D.nl || 0) + 1) % 3 === 0) { D.linges.forEach(([x, z, p], i) => D.linge.setMatrixAt(i, mm.compose(V3(x + .6, 5.65, z), qq.setFromEuler(ee.set(.18 * Math.sin(t * 1.1 + p) + .16, .3 * Math.sin(t * .4 + p), .08 * Math.sin(t * 1.7 + p))), V3(1, 1, 1)))); D.linge.instanceMatrix.needsUpdate = true }
    { const c = D.corde; c.t += dt; c.position.y = c.t < 1.6 ? -.5 * Math.sin(cl(c.t / 1.6) * Math.PI) : 0; c.rotation.z = .012 * Math.sin(t * .8) + (c.t < 6 ? .03 * Math.sin(c.t * 5) * Math.exp(-c.t * .5) : 0); if (c.t > .75 && !c.s) { c.s = 1; D.cloche(c.position.x, 46, c.position.z, 82.4, 1.2, 10); K.SHAKE.a = Math.max(K.SHAKE.a, .05); K.toast('Tout répond, un instant.', 3000) } if (c.t < .5) c.s = 0 }
    { const d = Math.hypot(P.x - D.table[0], P.z - D.table[1]); if (d < 5 && !D.soufT) { D.soufT = t; K.sfxNoise(.4, 900, 200, .1) } const e = D.soufT ? t - D.soufT : 0; D.bougies.forEach((b, i) => b.scale.setScalar(D.soufT ? (e > i * .35 ? (d > 16 ? Math.min(1, (b.scale.x || .001) + dt) : .001) : 1) : 1)); if (D.soufT && d > 17) { D.soufA = (D.soufA || 0) + dt; if (D.soufA > 2) D.soufT = D.soufA = 0 } }
    D.nappes.forEach(m => { const B = 60, x = ((m.u[0] * B + t * m.u[2] - P.x) % B + B * 1.5) % B - B / 2, z = ((m.u[1] * B + t * .2 - P.z) % B + B * 1.5) % B - B / 2, d = Math.hypot(x, z); m.position.set(P.x + x, 1 + m.u[0], P.z + z); m.material.opacity = sm((d - 5) / 8) * sm((30 - d) / 8) * mix(.36, .16, f) * (1 - L); m.material.color.copy(U.uBas.value).multiplyScalar(1.7) });

    /* le trajet, les pas, la direction de marche */
    const dx = P.x - D.px, dz = P.z - D.pz, d = Math.hypot(dx, dz); D.px = P.x; D.pz = P.z; if (d > 0 && d < 1.2 && !D.cine) { D.dp += d; D.dm += d; D.tm += dt; const k = Math.min(1, d * .5); D.dir[0] = mix(D.dir[0], dx / d, k); D.dir[1] = mix(D.dir[1], dz / d, k); const l = Math.hypot(...D.dir) || 1; D.dir[0] /= l; D.dir[1] /= l; if (D.dp > .95) { D.dp = 0; if (!D.floorY) D.pose(P.x, P.z, Math.atan2(-D.dir[0], -D.dir[1])); K.sfxNoise(.11, D.floorY ? 700 : 1100, 260, .05, .8) } }
    if (!K.busy && !D.cine && t - (D.tp || 0) > .2) { D.tp = t; PISTE.push([P.x, P.z, P.yaw, FLAME.on ? 1 : 0, performance.now() / 1000]); if (PISTE.length > 4500) PISTE.shift() }

    D.sonne(t, dt); D.metteur(t, dt); if (D.fin) D.final(t, dt)
  }

  /* ---------- les scènes, le son, la fin : tout ce qui se branche sur D ---------- */
  function installe(D) {
    const S = D.scene, T = D.tx, perso = D.perso, cam = K.cam, dist = (x, z) => Math.hypot(P.x - x, P.z - z), devant = (f, s = 0) => [P.x + D.dir[0] * f - D.dir[1] * s, P.z + D.dir[1] * f + D.dir[0] * s];
    const libere = o => { o.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material) q.material.dispose() }); if (o.parent) o.parent.remove(o) };

    /* ===== le son ===== */
    const C = () => K.SND.ctx; let bruitB = null; const bruit = () => { if (!bruitB) { bruitB = C().createBuffer(1, C().sampleRate * 2, C().sampleRate); const d = bruitB.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = (b + .06 * (Math.random() * 2 - 1)) / 1.06; d[i] = b * 4 } } return bruitB };
    const note = (dest, f, t0, dur, v, type = 'sine', f1) => { const o = C().createOscillator(), g = C().createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur * .5); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(g).connect(dest); o.start(t0); o.stop(t0 + dur + .05) };
    const souffle = (dest, t0, dur, f0, f1, v, q = 1) => { const n = C().createBufferSource(), b = C().createBiquadFilter(), g = C().createGain(); n.buffer = bruit(); n.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t0); b.frequency.exponentialRampToValueAtTime(f1, t0 + dur); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + dur * .35); g.gain.linearRampToValueAtTime(0, t0 + dur); n.connect(b).connect(g).connect(dest); n.start(t0, Math.random()); n.stop(t0 + dur + .05) };
    const bronze = (dest, f, v, dur) => { const t0 = C().currentTime; [[.5, .7, 1], [1, 1, .8], [1.19, .55, .6], [1.5, .4, .5], [2, .5, .42], [2.52, .3, .3], [3.01, .18, .2], [4.1, .12, .12]].forEach(([r, a, d]) => note(dest, f * r * (1 + (Math.random() - .5) * .002), t0, dur * d, v * a)) };
    D.cloche = (x, y, z, f, v, dur) => { if (!C()) return; const g = K.son3d({ x, y, z, ref: 30, max: 500 }); g.gain.value = v; bronze(g, f, .3, dur) };
    let N = null; D.sonne = (t, dt) => {
      if (!C() || !D.pret) return; const c = C().currentTime;
      if (!N) {
        N = D.bat.map((b, i) => { const [x, z] = b.mond(b.son[0], b.son[2]), g = K.son3d({ x, y: b.son[1], z, ref: [20, 24, 22, 26, 24][i], max: 500, force: 1.15 }), v = C().createGain(), p = C().createBiquadFilter(); v.gain.value = 0; p.type = 'lowpass'; p.frequency.value = 900; v.connect(p).connect(g); D.sons.push(v); return { v, p, n: c + i * .4 } }); const arr = []; D.arrete = () => arr.forEach(o => { try { o.stop() } catch (e) { } });
        /* le chœur d'Éleusis : cinq voix, deux formants */
        const ch = C().createGain(); ch.gain.value = .5; const F = [[520, 5], [1050, 7]].map(([f, q]) => { const b = C().createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; b.connect(ch); return b }); ch.connect(N[1].v); N[1].voix = [146.8, 220, 293.7, 349.2, 440].map((f, i) => { const o = C().createOscillator(), g = C().createGain(), l = C().createOscillator(), lg = C().createGain(); o.type = 'sawtooth'; o.frequency.value = f * (1 + (i % 2 ? .003 : -.002)); l.frequency.value = 4.6 + i * .23; lg.gain.value = f * .006; l.connect(lg).connect(o.frequency); g.gain.value = 0; o.connect(g); F.forEach(b => g.connect(b)); o.start(); l.start(); arr.push(o, l); return g });
        /* le vent de Babylone */
        const n = C().createBufferSource(), b1 = C().createBiquadFilter(), g1 = C().createGain(); n.buffer = bruit(); n.loop = true; b1.type = 'bandpass'; b1.Q.value = 5; b1.frequency.value = 500; g1.gain.value = 1.6; n.connect(b1).connect(g1).connect(N[4].v); n.start(); arr.push(n); N[4].b = b1; N[4].g = g1;
      }
      if (D.zikN && !D.zikN.cale) { D.zikN.cale = 1; D.zikN.loopStart = .06; D.zikN.loopEnd = 88.06 }
      const f = FLAME.k, tu = D.fin ? .5 : 1; N.forEach((q, i) => { q.v.gain.setTargetAtTime(mix(1.25, .42, f) * tu, c, .4); q.p.frequency.setTargetAtTime(mix(6000, 850, f), c, .4); if (q.n < c - 2) q.n = c });
      if (N[0].n < c + .1) { const n = N[0].n; note(N[0].v, 62, n, .34, 1.5, 'sine', 36); note(N[0].v, 54, n + .32, .3, 1.1, 'sine', 33); N[0].n = n + 1.5 }
      if (N[1].n < c + .1) { const A = [[1, .8, 0, .7, 0], [.8, 0, 1, 0, .5], [1, .7, .6, 0, 0], [.6, 1, 0, .8, .4]][Math.random() * 4 | 0]; N[1].voix.forEach((g, i) => g.gain.setTargetAtTime(A[i] * .34, c, 1.6)); N[1].n += 5.2 }
      if (N[2].n < c + .1) { const n = N[2].n; souffle(N[2].v, n, 1.5, 320, 900, .8, .9); souffle(N[2].v, n + 1.7, .7, 1400, 500, .35, 1.4); note(N[2].v, 118, n + .05, .16, .55, 'triangle', 80); N[2].n = n + 5.32 }
      if (N[3].n < c + .1) { bronze(N[3].v, 130.8, .5, 7); N[3].n += 10.5 } else if (Math.floor(c) !== N[3].tic) { N[3].tic = Math.floor(c); note(N[3].v, N[3].tic % 2 ? 1900 : 1500, c, .05, .1, 'square') }
      N[4].b.frequency.setTargetAtTime(430 + 260 * Math.sin(t * .23) + 160 * Math.sin(t * .71), c, .3); N[4].g.gain.setTargetAtTime(1.2 + .8 * Math.sin(t * .31), c, .5)
    };

    /* ===== les six scènes, une fois par partie ===== */
    const SC = D.scenes = {
      /* 1. La procession traverse le joueur sans le voir. */
      procession: {
        ok: () => Math.hypot(P.x, P.z) < 150, lance() {
          const g = new THREE.Group(); S.add(g); const F = [], n = COARSE ? 11 : 15, s = Math.random() < .5 ? 1 : -1; for (let i = 0; i < n; i++) { const k = i === 0 || i % 5 === 0 ? 0 : 1 + (i * 3) % 4, h = [2.05, 1.72, 2.2, 1.98, 1.5][k], m = perso(T['mort' + k], h * (.96 + (i * 7 % 5) * .02), g, { em: 0x343230 }); m.i = i; m.ph = i * 1.7; F.push(m); if (!k) { m.h = halo(g, 0, 0, 0, 1.9, 0xe8e2d0, .7) } }
          const d = [-D.dir[1] * s, D.dir[0] * s], c = devant(27); return { g, F, d, c, s: 5, n, e: [0, 0] }
        }, tick(o, t, dt) {
          const v = 1.75; o.s += v * dt; /* la file dérive vers le joueur, sans jamais le regarder */ const fx = P.x + D.dir[0] * 2.5 - o.c[0], fz = P.z + D.dir[1] * 2.5 - o.c[1], a = fx * D.dir[0] + fz * D.dir[1]; if (!o.pass) { const vk = Math.abs(a) > 9 ? 3.6 : 1.5, k = cl(a, -dt * vk, dt * vk); o.c[0] += D.dir[0] * k; o.c[1] += D.dir[1] * k }
          let pres = 99; const dr = [Math.cos(P.yaw), -Math.sin(P.yaw)]; for (const m of o.F) { const q = o.s - m.i * 2.5 + (m.i % 3) * .3, w = (m.i % 2 ? .5 : -.4), x = o.c[0] + o.d[0] * q + o.d[1] * w, z = o.c[1] + o.d[1] * q - o.d[0] * w, pas = Math.sin(t * 3.4 + m.ph); m.position.set(x, Math.abs(pas) * .045, z); m.regarde(); m.rotation.z = pas * .02; const sx = o.d[0] * dr[0] + o.d[1] * dr[1] > 0 ? -1 : 1; m.scale.x = sx; if (m.h) { m.h.position.set(x + o.d[0] * .62, 1.05 + pas * .03, z + o.d[1] * .62); m.h.material.opacity = (.6 + .1 * Math.sin(t * 7 + m.i)) * sm((dist(x, z) - .8) / 3.5) } const e = dist(x, z); pres = Math.min(pres, e); m.visible = e > .55 }
          if (pres < 1.6) { if (!o.pass) { o.pass = 1; K.toast('Aucun ne te voit.', 3200) } o.fr = 1; if (t - (o.ts || 0) > .5) { o.ts = t; K.sfxNoise(.7, 1600, 500, .07, 3) } } o.fr = Math.max(0, (o.fr || 0) - dt * .8); K.gris(o.fr * .9); if (t - (o.tb || 0) > 1.7) { o.tb = t; const m = o.F[o.n >> 1]; if (C()) { const g = o.sg || (o.sg = K.son3d({ x: m.position.x, z: m.position.z, ref: 9 })); g.place(m.position.x, 1.5, m.position.z); note(g, 98, C().currentTime, 1.6, .25, 'triangle'); note(g, 146.8, C().currentTime + .1, 1.3, .12, 'sine') } }
          return o.s > 34 + o.n * 2.5 || (pres > 34 && o.s > 20)
        }, fin(o) { K.gris(0); libere(o.g) }
      },
      /* 2. On croit longer un mur. C'est une main. */
      main: {
        ok: () => [devant(58), devant(20)].every(([x, z]) => D.libre(x, z, 0)) && D.col.every(([x, z]) => { const dx = x - P.x, dz = z - P.z, a = dx * D.dir[0] + dz * D.dir[1], l = dz * D.dir[0] - dx * D.dir[1]; return a < 8 || a > 64 || l < -4 || l > 11 }), lance() {
          const g = new THREE.Group(), [x, z] = devant(26, 5.2); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-D.dir[1], D.dir[0]); S.add(g); const M = mat({ t: T.peau, e: 3.4, c: 0xd2cbc0 }), ON = mat({ t: T.peau, e: 9, c: 0xf0e8da });
          /* formes un peu carrées, pour que quatre doigts serrés passent pour quatre assises de pierre */
          const carre = (q, ex, ax) => { const p = q.attributes.position, v = V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const f = c => Math.sign(c) * Math.pow(Math.abs(c), ex); if (ax) { const l = Math.hypot(v.y, v.z); if (l > 1e-4) { const k = l / Math.pow(Math.pow(Math.abs(v.y / l), 3.4) + Math.pow(Math.abs(v.z / l), 3.4), 1 / 3.4) / l; v.y *= k; v.z *= k } } else v.set(f(v.x), f(v.y), f(v.z)); p.setXYZ(i, v.x, v.y, v.z) } q.computeVertexNormals(); return q };
          const cap = (r, l) => { const q = new THREE.CapsuleGeometry(r, l, 5, 14); q.rotateZ(Math.PI / 2); q.translate(l / 2, 0, 0); return carre(q, 1, 1) }, pav = (x, y, z) => { const q = carre(new THREE.SphereGeometry(1, 24, 16), .5); q.scale(x, y, z); q.computeVertexNormals(); return q };
          /* +x : du poignet vers les doigts. La paume regarde -z, du côté du chemin. */
          const co = new THREE.Group(); g.add(co); mesh(pav(9.6, 5.05, 1.9), M, co, 6.6, 4.75, .1); mesh(pav(5.2, 2.6, 1.6), M, co, 2.6, 6.6, -1.1); mesh(pav(6.4, 1.9, 1.5), M, co, 3, 2, -.9); mesh(pav(1.9, 4.6, 1.6), M, co, 13.4, 4.8, -.7); mesh(cap(3.5, 26), M, co, -28, 4.5, .4).scale.set(1, 1.02, .62);
          const D4 = [[1.18, 1.14, 5.4, 3.7, 2.9, 15], [3.52, 1.2, 7, 4.8, 3.3, 15.6], [5.94, 1.24, 7.6, 5.2, 3.5, 15.8], [8.34, 1.2, 6.8, 4.6, 3.2, 15.2]].map(([y, r, a, b, c, x0]) => { const j = []; let p = co, X = x0, Y = y; for (const [l, q] of [[a, r], [b, r * .97], [c, r * .92]]) { const n = new THREE.Group(); n.position.set(X, Y, 0); p.add(n); mesh(cap(q, l), M, n); j.push(n); p = n; X = l; Y = 0 } mesh(pav(1.2, r * .72, .22), ON, p, c * .9, 0, r * .8); return j });
          const po = new THREE.Group(); po.position.set(1.5, 8, -1.6); po.rotation.set(0, .32, .5); co.add(po); mesh(cap(1.55, 6.4), M, po); const p2 = new THREE.Group(); p2.position.x = 6.4; po.add(p2); mesh(cap(1.35, 4.2), M, p2); D4.push([po, p2]);
          const mur = { x, z, c: Math.cos(g.rotation.y), s: Math.sin(g.rotation.y), m: [[-22, 32, -2.2, 2.4]] }; D.extra.push(mur); return { g, co, D4, mur, t: 0, k: 0 }
        }, tick(o, t, dt) {
          const dx = P.x - o.g.position.x, dz = P.z - o.g.position.z, lx = dx * o.mur.c - dz * o.mur.s, lz = dx * o.mur.s + dz * o.mur.c; if (!o.e && lx > 9 && Math.abs(lz) < 16) { o.e = 1; o.t = 0; K.sfxNoise(2.4, 70, 130, .5, .7); K.SHAKE.a = .12; K.toast('Ce n\'était pas un mur.', 3400); o.mur.m = [[-22, 15, -2.2, 2.4]] }
          if (!o.e) { o.D4.forEach((j, i) => j.forEach((n, k) => n.rotation.y = (i < 4 ? .025 : .32 - .3 * (k > 0)) + Math.sin(t * .5 + i) * .006)); return Math.hypot(dx, dz) > 75 }
          o.t += dt; const u = o.t, plie = i => sm((u - i * .35) / 2.6) * (1 - .85 * sm((u - 5.2 - i * .1) / 2)); o.D4.forEach((j, i) => j.forEach((n, k) => { if (i < 4) n.rotation.y = .025 + plie(3 - i) * [.62, .95, .75][k]; else n.rotation.y = .3 + plie(1) * .5 }));
          if (u > .3 && u < 7 && t - (o.tk || 0) > .3) { o.tk = t; K.SHAKE.a = Math.max(K.SHAKE.a, .05); K.sfxNoise(.5, 110, 60, .22, .8) } if (u < 12) for (let k = 0; k < 2; k++) if (Math.random() < .5) { const q = Math.random() * 40 - 10, wx = o.g.position.x + q * o.mur.c, wz = o.g.position.z - q * o.mur.s; SMK.emit(wx + (Math.random() - .5) * 3, 3 + Math.random() * 7 + o.co.position.y, wz + (Math.random() - .5) * 3, 0, -.6, 0, 1.6, 0x3c3936, 0x0c0b0a, 1.5) }
          if (u > 7) { o.mur.m = []; const w = sm((u - 7) / 7); o.co.position.y = w * w * 46; o.co.rotation.z = w * .35 } return u > 14.2
        }, fin(o) { D.extra.splice(D.extra.indexOf(o.mur), 1); libere(o.g) }
      },
      /* 3. Quelqu'un vient avec une flamme : c'est soi, sur son propre trajet enregistré. */
      soi: {
        ok() { return !!this.cherche() }, cherche() {
          const n = PISTE.length, maint = performance.now() / 1000; let b = null; for (let e = n - 1; e > 90; e -= 12) { if (maint - PISTE[e][4] < 35) continue; const s = Math.max(0, e - 105), A = PISTE[s], B = PISTE[e]; if (B[4] - A[4] > 34) continue; const d = Math.hypot(B[0] - A[0], B[1] - A[1]); if (d > 46) { b = [s, e]; break } } return b
        }, lance() {
          const [s, e] = this.cherche(), Q = PISTE.slice(s, e + 1).map(q => [...q]), A = Q[0], B = Q[Q.length - 1], a0 = Math.atan2(B[0] - A[0], B[1] - A[1]), a1 = Math.atan2(-D.dir[0], -D.dir[1]), r = a1 - a0, c = Math.cos(r), sn = Math.sin(r), [x, z] = devant(46, 2.1);
          for (const q of Q) { const dx = q[0] - A[0], dz = q[1] - A[1]; q[5] = x + dx * c + dz * sn; q[6] = z - dx * sn + dz * c; q[7] = q[2] + r }
          const g = new THREE.Group(); S.add(g); const fa = perso(T.soi_face, 1.86, g), do_ = perso(T.soi_dos, 1.86, g), fl = K.flame(g, 0, 2.1), h = halo(g, 0, 0, 0, 5, 0xf0d8a8, .55); return { g, Q, fa, do_, fl, h, u: 0, il: Math.max(1, Math.round((performance.now() / 1000 - B[4]) / 60)), k: Q[0][3] }
        }, tick(o, t, dt) {
          o.u += dt; const T0 = o.Q[0][4] + o.u; while (o.i < o.Q.length - 2 && o.Q[(o.i || 0) + 1][4] < T0) o.i++; o.i = o.i || 0; const a = o.Q[o.i], b = o.Q[Math.min(o.i + 1, o.Q.length - 1)], u = cl((T0 - a[4]) / Math.max(.05, b[4] - a[4])), x = mix(a[5], b[5], u), z = mix(a[6], b[6], u), mv = Math.hypot(b[5] - a[5], b[6] - a[6]) > .05, reg = -Math.sin(a[7]) * (P.x - x) - Math.cos(a[7]) * (P.z - z), face = reg > 0, m = face ? o.fa : o.do_; o.ph = (o.ph || 0) + (mv ? dt * 7.4 : 0);
          o.fa.visible = face; o.do_.visible = !face; for (const q of [o.fa, o.do_]) { q.position.set(x, Math.abs(Math.sin(o.ph)) * .05, z); q.regarde(); q.rotation.z = Math.sin(o.ph) * .018 } o.k += (a[3] - o.k) * Math.min(1, dt * 8); const ry = m.rotation.y, s = face ? .37 : -.37, fx = x + Math.cos(ry) * s + Math.sin(ry) * .1, fz = z - Math.sin(ry) * s + Math.cos(ry) * .1; o.fl.position.set(fx, 1.36 + m.position.y, fz); o.fl.scale.setScalar(Math.max(.001, o.k)); o.h.position.set(fx, 1.5, fz); o.h.material.opacity = .5 * o.k * (.9 + .1 * Math.sin(t * 17)); D.lumS.position.set(fx + Math.sin(ry) * .5, 1.7, fz + Math.cos(ry) * .5); D.lumS.intensity = 9 * o.k;
          const d = dist(x, z); if (mv && (o.ds = (o.ds || 0) + dt) > .42) { o.ds = 0; D.pose(x, z, a[7]); if (d < 14) K.sfxNoise(.11, 1100, 260, .05 * (1 - d / 15)) } if (d < 4.6 && !o.dit) { o.dit = 1; K.tone([196, 293.7, 392], 'sine', 3.4, .05, .4); K.toast(o.il <= 1 ? 'C\'est toi. Il y a une minute.' : `C'est toi. Il y a ${['', '', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'][o.il] || o.il} minutes.`, 4200) } o.min = Math.min(o.min ?? 99, d); return o.i >= o.Q.length - 2 || (o.u > 4 && d > o.min + 15) || d > 95
        }, fin(o) { D.lumS.intensity = 0; o.fl.removeFromParent(); libere(o.g) }
      },
      /* 4. Une porte debout, seule. Elle reste là où on l'a trouvée. */
      porte: {
        ok: () => D.libre(...devant(27, 2.6), 2) && !mem.porte, lance() { const [x, z] = devant(27, 2.6); mem.porte = [+x.toFixed(1), +z.toFixed(1), +Math.atan2(-D.dir[0], -D.dir[1]).toFixed(3)]; sauve(); D.dressePorte(); K.tone([82.4, 123.5], 'sine', 4, .05, .3); return { t: 0 } }, tick(o, t, dt) { o.t += dt; return o.t > 7 }, fin() { }
      },
      /* 5. Le mot « ombre » flotte. De près, il devient la tienne, et te suit. */
      ombre: {
        ok: () => D.libre(...devant(24), 1), lance() {
          const [x, z] = devant(24), W = 96, H = 40, c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#fff'; q.font = '700 33px "IM Fell English",Georgia,serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('ombre', W / 2, H / 2 - 2); const lis = (I, w, h, s) => { const r = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (I[(y * w + x) * 4 + 3] > 120) r.push([(x - w / 2 + .5) * s, (h - y - .5) * s]); return r }, A = lis(q.getImageData(0, 0, W, H).data, W, H, .062); const im = T.soi_dos.image, w2 = Math.round(im.width * .5), h2 = Math.round(im.height * .5); c.width = w2; c.height = h2; q.drawImage(im, 0, 0, w2, h2); const B = lis(q.getImageData(0, 0, w2, h2).data, w2, h2, 1.9 / h2), n = Math.max(A.length, B.length), me = (L) => L.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), a = me(A), b = me(B);
          const g = new THREE.Group(); g.position.set(x, 0, z); S.add(g); const M = new THREE.InstancedMesh(new THREE.PlaneGeometry(.066, .066), new THREE.MeshBasicMaterial({ color: 0x030303, side: THREE.DoubleSide, fog: false }), n); M.frustumCulled = false; g.add(M); const h = halo(g, 0, 1.75, -.4, 7.5, 0xa8a298, .42, 3.6); return { g, M, a, b, n, h, t: 0, k: 0, R: Array.from({ length: n }, () => [Math.random(), Math.random() - .5, Math.random() - .5]) }
        }, tick(o, t, dt) {
          o.t += dt; const d = dist(o.g.position.x, o.g.position.z); o.g.rotation.y = Math.atan2(P.x - o.g.position.x, P.z - o.g.position.z); if (d < 4.6) { const e = (4.6 - d) / (d || 1); o.g.position.x -= (P.x - o.g.position.x) * e; o.g.position.z -= (P.z - o.g.position.z) * e } if (d < 9 && !o.va) { o.va = 1; if (C()) souffle(K.SND.master, C().currentTime, 2.4, 300, 1400, .35, 2) } if (o.va) o.k = Math.min(1, o.k + dt / 2.6); if (!o.va && d > 60) return true; const s = Math.sin(t * 1.1) * .05;
          for (let i = 0; i < o.n; i++) { const p = o.a[i % o.a.length], q = o.b[i % o.b.length], r = o.R[i], u = sm(cl(o.k * 1.7 - r[0] * .7)), e = Math.sin(u * Math.PI), f = 1 - u; mm.makeTranslation(mix(p[0], q[0], u) + e * r[1] * 2.2 + f * Math.sin(t * 1.3 + p[0] * 2) * .03, mix(p[1] + .55 + s, q[1], u) + e * (r[2] * 1.4 - .3), e * r[2] * 1.5); o.M.setMatrixAt(i, mm) } o.M.instanceMatrix.needsUpdate = true; o.h.material.opacity = .42 * (1 - o.k * .6); if (o.k >= 1 && !o.fi) { o.fi = 1; K.toast('Elle a pris ta forme. Elle te suit.', 3600); o.t = 0 } return o.fi && o.t > .5
        }, fin(o) { if (o.fi) D.suit(o.g.position.x, o.g.position.z); libere(o.g) }
      },
      /* 6. Tous les sons s'arrêtent. Un pas, un seul, juste derrière. */
      pas: {
        ok: () => !!C() && K.SND.on, lance() { K.volume(0, .7); return { t: 0 } }, tick(o, t, dt) {
          o.t += dt; if (o.t > 3.1 && !o.p) { o.p = 1; const x = P.x + Math.sin(P.yaw) * 1.5, z = P.z + Math.cos(P.yaw) * 1.5; D.pose(x, z, P.yaw, 1); if (K.SND.on) { const c = C(), p = c.createPanner(), g = c.createGain(), n = c.currentTime; p.panningModel = COARSE ? 'equalpower' : 'HRTF'; p.refDistance = 2; if (p.positionX) { p.positionX.value = x; p.positionY.value = .2; p.positionZ.value = z } else p.setPosition(x, .2, z); g.gain.value = 1.1; g.connect(p).connect(c.destination); note(g, 74, n, .26, .9, 'sine', 40); souffle(g, n, .16, 900, 420, 1.5, .8); souffle(g, n + .13, .22, 1700, 700, .5, 1) } K.SHAKE.a = Math.max(K.SHAKE.a, .02) } if (o.t > 5.6 && !o.r) { o.r = 1; K.volume(1, 3.5) } return o.t > 7
        }, fin() { K.volume(1, 1) }
      }
    };

    /* ===== les petites rencontres, qui reviennent ===== */
    const PETITES = D.petites = {
      /* deux jambes passent au loin */
      colosse: { ok: () => Math.hypot(P.x, P.z) < 140, lance() { const g = new THREE.Group(), M = mat({ t: T.peau, e: 8, c: 0x8a857e }), s = Math.random() < .5 ? 1 : -1, J = [0, 1].map(i => { const j = new THREE.Group(); g.add(j); mesh(new THREE.CylinderGeometry(5.4, 2.7, 34, 10), M, j, 0, 45, 0); mesh(new THREE.CylinderGeometry(2.9, 2.2, 28, 10), M, j, 0, 15, 0); mesh(new THREE.SphereGeometry(3.4, 10, 8), M, j, 0, 28.6, .3); const p = mesh(new THREE.SphereGeometry(1, 10, 7), M, j, 0, 1.1, 2); p.scale.set(2.6, 1.9, 5.2); return j }); S.add(g); const [x, z] = devant(34); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-D.dir[1] * s, D.dir[0] * s); return { g, J, n: -4, t: 0 } },
        tick(o, t, dt) { o.t += dt / 1.9; const pas = Math.floor(o.t), u = o.t - pas; o.J.forEach((j, i) => { const m = pas % 2 === i, base = (pas - 4 + (m ? -1 : 0)) * 9; j.position.set(i ? 3.6 : -3.6, m ? Math.sin(u * Math.PI) * 5 : 0, base + (m ? sm(u) * 18 : 0)); j.rotation.x = m ? -Math.sin(u * Math.PI) * .16 : 0 }); if (pas !== o.p) { o.p = pas; if (pas) { const d = 34; K.sfxNoise(1, 90, 34, .6, .7); if (C()) note(K.SND.master, 46, C().currentTime, 1.1, .5, 'sine', 26); K.SHAKE.a = Math.max(K.SHAKE.a, .09); void d } } return pas > 9 }, fin(o) { libere(o.g) } },
      /* des pas nus s'impriment tout seuls, vers un lieu qu'on n'a pas fait */
      invisible: { ok: () => FLAME.on && D.libre(...devant(8), 0), lance() { const b = D.cible(), [x, z] = devant(7, -1.2); return { x, z, t: 0, n: 0, a: Math.atan2(-(b.ax - x), -(b.az - z)) } }, tick(o, t, dt) { o.t += dt; if (o.t > .46) { o.t = 0; o.n++; o.x -= Math.sin(o.a) * .95; o.z -= Math.cos(o.a) * .95; D.pose(o.x, o.z, o.a, 1); const d = dist(o.x, o.z); K.sfxNoise(.14, 800, 300, .12 * cl(1 - d / 26), .9); for (let k = 0; k < 4; k++) SMK.emit(o.x, .08, o.z, (Math.random() - .5) * .7, .5, (Math.random() - .5) * .7, .7, 0x55504a, 0x0c0b0a, .6) } return o.n > 34 }, fin() { } },
      /* un vol de papillons pâles file vers un lieu qu'on n'a pas fait */
      vol: { ok: () => true, lance() { const b = D.cible(), g = new THREE.Group(); S.add(g); const A = pxCanvas(9, 7, q => { q.fillStyle = '#fff'; [[0, 0, 3, 3], [6, 0, 3, 3], [1, 3, 2, 3], [6, 3, 2, 3], [4, 1, 1, 5], [3, 2, 3, 1]].forEach(v => q.fillRect(...v)) }), M = new THREE.InstancedMesh(new THREE.PlaneGeometry(.3, .23), new THREE.MeshBasicMaterial({ map: A, alphaTest: .5, color: 0xf0dfb4, side: THREE.DoubleSide, fog: false }), 26); M.frustumCulled = false; g.add(M); return { g, M, b, t: 0, L: Array.from({ length: 26 }, () => ({ x: P.x + (Math.random() - .5) * 9 - D.dir[0] * 7, y: 1 + Math.random() * 2.6, z: P.z + (Math.random() - .5) * 9 - D.dir[1] * 7, p: Math.random() * 6, v: 6 + Math.random() * 3.4 })) } }, tick(o, t, dt) { o.t += dt; if (!o.s) { o.s = 1; K.sfxNoise(1.6, 2200, 3600, .06, 3); K.tone([880, 1108.7, 1318.5], 'sine', 2.2, .02, .2) } for (const [i, q] of o.L.entries()) { const dx = o.b.x - q.x, dz = o.b.z - q.z, l = Math.hypot(dx, dz) || 1, e = Math.sin(t * 3 + q.p) * 1.6; q.x += (dx / l * q.v - dz / l * e) * dt; q.z += (dz / l * q.v + dx / l * e) * dt; q.y += (Math.sin(t * 5 + q.p) * 1.1 + .25) * dt; o.M.setMatrixAt(i, mm.compose(V3(q.x, q.y, q.z), qq.setFromEuler(ee.set(-.5, P.yaw, Math.sin(t * 3 + q.p) * .4)), V3(.25 + .75 * Math.abs(Math.sin(t * 13 + q.p * 3)), 1, 1))); if (Math.random() < .25) FX.emit(q.x, q.y, q.z, 0, -.2, 0, .9, 0xe8d8b0, 0x2a2418, .2) } o.M.instanceMatrix.needsUpdate = true; return o.t > 9 }, fin(o) { libere(o.g) } },
      /* une lanterne sans porteur, qui recule quand on avance, puis s'éteint */
      lanterne: { ok: () => D.libre(...devant(20), 0), lance() { const [x, z] = devant(22), g = new THREE.Group(); g.position.set(x, 1.5, z); S.add(g); mesh(new THREE.BoxGeometry(.24, .36, .24), mat({ basic: 1, c: 0xffefc4 }), g); mesh(new THREE.BoxGeometry(.32, .05, .32), mat({ c: 0x2c2926 }), g, 0, .21, 0); mesh(new THREE.BoxGeometry(.32, .05, .32), mat({ c: 0x2c2926 }), g, 0, -.21, 0); const h = halo(g, 0, 0, 0, 6, 0xf0e0b8, .75); return { g, h, t: 0, k: 1, b: D.cible() } }, tick(o, t, dt) { o.t += dt; const p = o.g.position, d = dist(p.x, p.z), dx = o.b.ax - p.x, dz = o.b.az - p.z, l = Math.hypot(dx, dz) || 1, v = d < 16 ? 5.6 : 1.2; p.x += dx / l * v * dt; p.z += dz / l * v * dt; p.y = 1.5 + Math.sin(t * 2.2) * .12; o.g.rotation.z = Math.sin(t * 2.6) * .2; if (o.t > 13 || l < 8) o.k -= dt * 1.4; o.h.material.opacity = .75 * cl(o.k) * (.85 + .15 * Math.sin(t * 11)); D.lumS.position.copy(p); D.lumS.intensity = 7 * cl(o.k); o.g.scale.setScalar(o.k < .3 ? .001 : 1); return o.k <= 0 }, fin(o) { D.lumS.intensity = 0; K.sfxNoise(.3, 900, 200, .06); libere(o.g) } }
    };
    D.cible = () => { const [dx, dz] = D.dir; return D.bat.filter(b => !b.fini).concat(D.bat).map((b, i) => { const x = b.ax - P.x, z = b.az - P.z, l = Math.hypot(x, z) || 1; return [b, (x * dx + z * dz) / l - (b.fini ? 3 : 0)] }).sort((a, b) => b[1] - a[1])[0][0] };

    /* l'ombre qui suit : elle marche où l'on marchait il y a deux secondes et s'arrête quand on la regarde */
    D.suit = (x, z) => { const m = perso(T.soi_dos, 1.9, S, { basic: 1, c: 0x020202 }); m.position.set(x, 0, z); D.suiv = { m, k: 1, ph: 0 } };
    const suite = (t, dt) => { const s = D.suiv; if (!s) return; const c = PISTE[Math.max(0, PISTE.length - 11)], m = s.m, dx = m.position.x - P.x, dz = m.position.z - P.z, d = Math.hypot(dx, dz) || 1, vu = (-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) / d > .55; m.regarde(); if (!vu && c) { const ex = c[0] - m.position.x, ez = c[1] - m.position.z, l = Math.hypot(ex, ez); if (l > .3 && d > 2.2) { const v = Math.min(l * 2, 8) * dt; m.position.x += ex / l * v; m.position.z += ez / l * v; s.ph += dt * 7 } } m.position.y = Math.abs(Math.sin(s.ph)) * .04; const loin = D.presD < 62 || dist(D.feuC[0], D.feuC[1]) < 9 || D.cine; s.k += ((loin ? 0 : 1) - s.k) * Math.min(1, dt * 1.2); m.scale.y = Math.max(.01, s.k); m.scale.x = 1 + (1 - s.k) * .8; m.visible = s.k > .06 };

    /* la porte seule */
    D.dressePorte = () => {
      if (D.porte || !mem.porte) return; const [x, z, a] = mem.porte, g = new THREE.Group(), B = bloc(); g.position.set(x, 0, z); g.rotation.y = a; S.add(g); for (const s of [-1, 1]) B.dalle(.34, 3.3, .42, s * .92, 0, 0); B.dalle(2.5, .36, .5, 0, 3.3, 0); B.dalle(2.7, .14, 1.1, 0, -.02, 0); mesh(B.geo(), mat({ t: T.bois, e: 2.2, c: 0x8f867a }), g); const v = new THREE.Group(); v.position.set(-.75, 0, 0); g.add(v); const Q = bloc(); for (let i = 0; i < 5; i++) Q.dalle(.285, 3.2, .09, .15 + i * .3, .07, 0); Q.dalle(1.5, .2, .14, .75, .6, 0); Q.dalle(1.5, .2, .14, .75, 2.5, 0); mesh(Q.geo(), mat({ t: T.bois, e: 1.6, c: 0xb8ac9a, tour: 1 }), v); mesh(new THREE.TorusGeometry(.09, .025, 5, 10), mat({ c: 0xb8a878 }), v, 1.33, 1.55, .09);
      const l = mesh(new THREE.PlaneGeometry(1.5, 3.24), lueur(0xe8cc94, { t: DEG }), g, 0, 1.66, -.03); l.material.uniforms.uI.value = 0; const nr = mesh(new THREE.PlaneGeometry(1.5, 3.24), new THREE.MeshBasicMaterial({ color: 0x0a0806, side: THREE.DoubleSide, fog: false }), g, 0, 1.66, -.06); nr.visible = false; const fi = mesh(bloc().pose(new THREE.PlaneGeometry(.05, 3.2), .74, 1.66, .06).pose(new THREE.PlaneGeometry(1.5, .05), 0, .1, .06).geo(), lueur(0xffe2a4), g); fi.material.uniforms.uI.value = 0; const h = halo(g, 0, 1.8, .2, 7, 0xf0d8a0, 0), mur = { x, z, c: Math.cos(a), s: Math.sin(a), m: [[-1.2, -.75, -.3, .3], [.75, 1.2, -.3, .3], [-.75, .75, -.12, .12]] }; D.extra.push(mur); D.porte = { nr, g, v, l, fi, h, mur, k: 0, o: 0, x, z };
      D.ints.push({ x, z, r: 3.2, label: () => D.cine || D.porte.o ? null : 'Ouvrir la porte', act: () => { const p = D.porte; p.o = 1; mur.m = mur.m.slice(0, 2); K.sfxNoise(.9, 240, 420, .16, 6); K.sfxNoise(.12, 1500, 600, .2) } })
    };
    const veillePorte = (t, dt) => {
      const p = D.porte; if (!p) return; const n = nFinis(), ouvre = n >= 4; p.k = Math.max(0, Math.min(1, p.k + dt * (p.o ? .8 : -1.2))); p.v.rotation.y = -sm(p.k) * 1.9; p.fi.material.uniforms.uI.value = ouvre ? (1 - p.k) * (1 + .3 * Math.sin(t * 2)) : 0; p.l.material.uniforms.uI.value = ouvre ? sm(p.k) * (1 + .1 * Math.sin(t * 5)) : 0; p.nr.visible = ouvre && p.k > 0; p.h.material.opacity = ouvre ? .3 + .16 * p.k : 0;
      const dx = P.x - p.x, dz = P.z - p.z, lx = dx * p.mur.c - dz * p.mur.s, lz = dx * p.mur.s + dz * p.mur.c; if (p.o && p.k > .4 && Math.abs(lx) < .8 && p.lz !== undefined && Math.sign(p.lz) !== Math.sign(lz) && Math.abs(lz) < 1.5) { if (ouvre) passe(); else if (!p.dit) { p.dit = 1; K.toast('De l\'autre côté, la même brume.', 3600) } } p.lz = lz; if (p.o && Math.hypot(dx, dz) > 9) { p.o = 0; p.mur.m = [[-1.2, -.75, -.3, .3], [.75, 1.2, -.3, .3], [-.75, .75, -.12, .12]]; K.sfxNoise(.3, 300, 120, .12) }
    };
    async function passe() { const b = D.bat.find(b => !b.fini); D.porte.o = 0; D.porte.lz = undefined; K.busy = true; K.fondu(1); K.tone([293.7, 370, 440, 587.3], 'sine', 3, .07, .14); await K.wait(1000); if (b) { const [x, z] = b.mond(0, b.devant - 4); P.x = x; P.z = z; P.yaw = -b.a } else { P.x = 0; P.z = 40; P.yaw = 0 } P.pitch = .2; D.px = P.x; D.pz = P.z; if (D.suiv) D.suiv.m.position.set(P.x, 0, P.z + 4); await K.wait(300); K.fondu(0); await K.wait(700); K.busy = false; K.toast(b ? 'Elle menait ici.' : 'Elle menait au milieu.', 3600) }
    D.dressePorte();

    /* ===== le metteur en scène : jamais plus de vingt secondes de marche sans rien ===== */
    const ORDRE = ['procession', 'ombre', 'main', 'pas', 'soi', 'porte'], PETO = ['colosse', 'invisible', 'vol', 'lanterne']; const rate = {}; let nb = 0, np = Math.random() * 4 | 0; D.journal = [];
    D.lance = nom => { const q = SC[nom] || PETITES[nom]; if (D.enCours) { D.enCours.q.fin(D.enCours.o); D.enCours = null } const o = q.lance(); D.enCours = { nom, q, o }; D.journal.push([nom, +U.uT.value.toFixed(1)]); D.dm = D.tm = 0; if (SC[nom]) { mem.vues[nom] = 1; sauve() } };
    D.metteur = (t, dt) => {
      veillePorte(t, dt); suite(t, dt); if (D.enCours) { const e = D.enCours; if (e.q.tick(e.o, t, dt)) { /* une grande scène que le joueur n'a pas vraiment croisée reviendra plus tard */ const o = e.o; if (SC[e.nom] && !(o.pass || o.dit || o.e || o.fi || o.p || e.nom === 'porte') && (rate[e.nom] = (rate[e.nom] || 0) + 1) < 3) { delete mem.vues[e.nom]; sauve() } e.q.fin(o); D.enCours = null } return }
      if (K.busy || D.cine || D.fin || D.leve > .5 || !D.pret) return; const coup = nb ? (D.tm > 11 || D.dm > 62) : D.dm > 30; if (!coup || t - (D.essaie || 0) < .5) return; D.essaie = t; const face = D.dir[0] * (D.pres.x - P.x) + D.dir[1] * (D.pres.z - P.z) > 0; if (face && D.presD < 60) return; const large = !(face && D.presD < 92); if (Math.hypot(P.x, P.z) > 158) return;
      const reste = ORDRE.filter(n => !mem.vues[n]), forte = large && nFinis() >= 4 && !mem.porte && SC.porte.ok() ? 'porte' : null, belle = large && nb % 2 === 0 ? reste.find(n => SC[n].ok()) : null, nom = forte || belle || (() => { for (let k = 0; k < 4; k++) { const n = PETO[(np + k) % 4]; if (PETITES[n].ok()) { np += k + 1; return n } } })(); if (!nom) return; if (SC[nom] || !reste.length || large) nb++; D.lance(nom)
    };

    /* ===== la fin : la brume se retire en une minute ===== */
    D.final = (t, dt) => {
      const F = D.fin, c = D.chateau; F.t += dt; const u = F.t, A = 9, B = 27, G = 43, Z = 60; D.leve = Math.max(D.leve, sm(u / 58)); if (!F.dit && u > .8) { F.dit = 1; K.toast('La brume s\'en va.', 4200); K.obj('') }
      if (u > A - 1.4 && !D.cine) { if (K.busy) { F.t = A - 1.4; return } D.cine = 1; K.busy = true; F.x = P.x; F.z = P.z; F.yaw = ((P.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; F.pit = P.pitch; FLAME.on = false; K.interface({ objectif: false, pouvoirs: false }); if (D.enCours) { D.enCours.q.fin(D.enCours.o); D.enCours = null } const pas = e => { if (F.t > A + 2 && F.t < Z - 7) { F.saut = 1 } }; D.passe = pas; addEventListener('keydown', pas); addEventListener('pointerdown', pas); setTimeout(() => D.cine && K.toast(COARSE ? 'Toucher pour passer.' : 'Une touche pour passer.', 2200), 5200) }
      if (!D.cine) return; if (F.saut) { F.saut = 0; F.t = Math.max(F.t, Z - 7); D.route.forEach(r => r.k = 1); c.haut.visible = c.haut2.visible = true; F.ch = 1 }
      /* on monte */
      const m = sm((u - A) / (B - A)), Y = 1.7 + Math.pow(m, 1.6) * 342, dsc = sm((u - G - 5) / (Z - G - 6)), H = [0, 342, 8], K1 = [0, 60, 112], K2 = [0, 1.7, 52]; let x = mix(F.x, H[0], m), y = Y, z = mix(F.z, H[2], m), pi = mix(F.pit, -1.545, sm((u - A - .5) / 9)), ya = mix(F.yaw, 0, sm((u - A) / 12)); if (dsc > 0) { const p = dsc, q = (a, b, d) => (1 - p) * (1 - p) * a + 2 * p * (1 - p) * b + p * p * d; x = q(H[0], K1[0], K2[0]); y = q(H[1], K1[1], K2[1]); z = q(H[2], K1[2], K2[2]); pi = mix(-1.545, .2, sm(p * 1.05)) }
      D.haute = y > 60; cam.position.set(x, y, z); cam.rotation.set(pi, ya, 0, 'YXZ'); D.camP = [x, y, z];
      /* les cinq traits, un par un, un son par élément */
      D.route.forEach((r, i) => { const k = sm((u - 26.5 - i * 2.4) / 2.2); if (k > 0 && !r.s) { r.s = 1; K.tone([[587.3, 880], [440, 659.3], [349.2, 523.3], [293.7, 440], [392, 587.3]][i], 'sine', 4.5, .06, .06) } r.k = Math.max(r.k, k) }); if (u > 39 && !F.e) { F.e = 1; K.toast('Cinq lieux, cinq pointes. Tu marchais sur une étoile.', 4600) }
      /* le château se dessine */
      if (u > 41 && !F.ch) { F.ch = 1; c.haut2.visible = true; K.tone([146.8, 220, 293.7, 440, 587.3, 880], 'sine', 7, .06, .3); K.sfxNoise(4, 60, 120, .3, .7) } if (F.ch) { const k = sm((u - 41) / 9), f = sm((u - 47) / 7); D.chateau.bas.visible = false; c.trait.geometry.setDrawRange(0, Math.floor(k * c.nT / 2) * 2); c.trait.material.opacity = .85 * k * (1 - f * .92); if (f > 0) c.haut.visible = true; c.vu = f; c.haut.scale.y = Math.max(.01, f); D.dode.position.y = mix(32, 96, k) }
      if (u > Z) { D.fin = null; D.cine = 0; D.haute = 0; mem.fin = 1; sauve(); c.vu = 1; c.trait.geometry.setDrawRange(0, Infinity); c.haut.scale.y = 1; c.haut2.visible = false; D.leve = 1; P.x = 0; P.z = 52; P.y = 1.7; P.yaw = 0; P.pitch = .2; D.px = P.x; D.pz = P.z; FLAME.on = true; K.interface({ objectif: true, pouvoirs: true }); removeEventListener('keydown', D.passe); removeEventListener('pointerdown', D.passe); D.passe = null; K.busy = false; objectif(D); D.lapage() }
    };
    D.lapage = () => K.page({ k: 'La Brume', t: 'Ce que la brume cachait', html: '<p>Les cinq lieux sont aux pointes d\'un pentagramme. Chaque élément est à sa place, et le château est au milieu.</p>',
      atteste: ['Les éléments autour de l\'étoile, Esprit en haut puis Eau, Feu, Terre et Air, suivent le rituel du pentagramme de la Golden Dawn, vers 1890.', 'Le solide à douze faces associé au Tout vient de Platon, dans le <i>Timée</i>.', 'L\'étoile à huit branches est le signe d\'Ishtar, le croissant couché celui du dieu Lune, Sîn.', 'Le cadran de Prague a bien un cercle du zodiaque décentré. Celui du XVᵉ siècle tourne encore.'],
      invente: ['La brume, le chevalier, le château et tout ce que tu as croisé en route.', 'La taille des bâtiments, et leur place les uns par rapport aux autres.'], boutons: ['Continuer'] });
    if (mem.fin) { D.dode.position.y = 96; D.chateau.haut.visible = true; D.chateau.vu = 1; D.leve = 1 }
    /* les routes d'or restent visibles après la fin */
    const av = D.metteur; D.metteur = (t, dt) => { for (const r of D.route) { r.o.visible = r.k > 0; r.o.material.depthTest = !(D.haute && D.fin && D.fin.t < 48.5); r.o.scale.set(D.haute ? 5.5 : 1.4, 1, Math.max(.001, r.l * r.k)); r.o.material.uniforms.uI.value = (D.haute ? 1.5 : .32) * (.9 + .1 * Math.sin(t * 1.4)) } av(t, dt) }
  }
};
