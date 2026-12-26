/* ===== Arcanes · Le chamanisme : la porte =====
   Le sixième art ne pèse rien au démarrage : ce fichier le déclare et charge le reste quand on y entre. */
(() => {
  let on = false, loading = null, want = null;
  const one = src => new Promise((ok, ko) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });
  const load = () => loading || (loading = one("chaman/chaman-app.js").then(() => window.CHAM_APP).catch(e => { loading = null; throw e; }));
  const ready = () => window.CHAM_APP || null;
  const cl = v => { document.documentElement.classList.toggle("u-cham", v); document.body.classList.toggle("u-cham", v); };
  function enter(v){
    on = true; want = v || null;
    if(ready()) return ready().enter(v);
    cl(true);
    load().then(A => { if(on && A) A.enter(want || undefined); }).catch(() => { on = false; cl(false); try{ window.ArcanesAstro.switchTo("tarot"); }catch(e){} });
  }
  function leave(){ on = false; if(ready()) ready().leave(); cl(false); }
  const go = t => ready() && on ? ready().go(t) : enter(t);
  window.ArcanesChaman = {enter, leave, go, view:go, load, active:() => on, NB:19};
})();
