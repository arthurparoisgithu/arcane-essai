# Fabrique galerie-data.js : la liste de toutes les images de l'app, avec leur légende quand elle existe dans le code.
import re,os,json
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
rd=lambda f:open(f,encoding='utf-8').read()
app=rd('app.js');cap={}
S=r'"((?:[^"\\]|\\.)*)"'
const=dict(re.findall(r'const ([A-Z0-9_]+) = '+S+';',app))
for k,c,rest in re.findall(r'"([a-z]+/[\w-]+)":\{cap:'+S+r'([^}]*)\}',app):
    m=re.search(r'cr:(?:'+S+r'|([A-Z0-9_]+))',rest);cr=(m.group(1) or const.get(m.group(2),'')) if m else ''
    cap['jeux/'+k]=(c,cr)
import glob
JS=[f for f in glob.glob('*.js')+glob.glob('*/*.js') if '.min' not in f and 'galerie' not in f]
for f in JS:
    t=rd(f);d=f.split('/')[0]
    for p,c in re.findall(r'"((?:astro|magie|alchimie|psyche|globe)/img/[\w-]+)\.webp",\s*'+S,t): cap.setdefault(p,(c,''))
    if d=='alchimie':
        for i,co,s in re.findall(r'\{img:"(\w+)",\s*court:'+S+r',\s*src:'+S,t): cap.setdefault('alchimie/img/'+i,(co,s))
        for an,tt,i in re.findall(r'an:'+S+r',\s*t:'+S+r'[^{}]{0,40}?img:"(\w+)"',t): cap.setdefault('alchimie/img/'+i,(tt,an))
    if d in('psyche','magie'):
        for i,c in re.findall(r'"(\w+)":\s*'+S,t):
            if os.path.exists(f'{d}/img/{i}.webp') and len(c)>25: cap.setdefault(f'{d}/img/{i}',(c,''))
    if d=='globe':
        for i,n in re.findall(r'\bT\("(\w+)",\s*"\w+",\s*'+S,t): cap.setdefault('globe/img/'+i,(n,''))
MAJ=dict(mat="Le Mat",bateleur="Le Bateleur",papesse="La Papesse",imperatrice="L'Impératrice",empereur="L'Empereur",pape="Le Pape",amoureux="L'Amoureux",chariot="Le Chariot",justice="La Justice",hermite="L'Hermite",ermite="L'Hermite",roue="La Roue de Fortune",force="La Force",pendu="Le Pendu",mort="L'Arcane sans nom",arcane13="L'Arcane sans nom",temperance="Tempérance",diable="Le Diable",maison="La Maison Dieu",maisondieu="La Maison Dieu",etoile="L'Étoile",lune="La Lune",soleil="Le Soleil",jugement="Le Jugement",monde="Le Monde")
SU=dict(batons='Bâtons',coupes='Coupes',epees='Épées',deniers='Deniers');NB=['','As','Deux','Trois','Quatre','Cinq','Six','Sept','Huit','Neuf','Dix','Valet','Cavalier','Reine','Roi']
MAJ['sansnom']="L'Arcane sans nom"
ORD=['Le Bateleur','La Papesse','L\'Impératrice','L\'Empereur','Le Pape','L\'Amoureux','Le Chariot','La Justice','L\'Hermite','La Roue de Fortune','La Force','Le Pendu','L\'Arcane sans nom','Tempérance','Le Diable','La Maison Dieu','L\'Étoile','La Lune','Le Soleil','Le Jugement','Le Monde']
WS=dict(mat="Le Fou",bateleur="Le Magicien",papesse="La Grande Prêtresse",pape="Le Hiérophante",maison="La Tour",maisondieu="La Tour",sansnom="La Mort")
def carte(n,d=''):
    # l'Etteilla et le Sola Busca ont leurs propres figures : on ne leur prête pas les noms du Marseille
    if d in('jeux/et','jeux/sb') and n in MAJ:return ''
    if d in('jeux/ws','jeux/rws') and n in WS:return WS[n]
    if d=='lames' and n.isdigit():return list(MAJ.values())[0] if n=='00' else ORD[int(n)-1] if int(n)<22 else ''
    if n in MAJ:return MAJ[n]
    m=re.match(r'(batons|coupes|epees|deniers)(\d+)$',n)
    return f"{NB[int(m[2])]} {'d’' if m[1]=='epees' else 'de '}{SU[m[1]]}" if m and int(m[2])<15 else ''
G=[('Tarot de Marseille, Conver',['lames','jeux/conver']),('Waite-Smith',['jeux/ws','jeux/rws']),('Sola Busca',['jeux/sb','jeux/solabusca']),('Grand Etteilla',['jeux/et','jeux/etteilla']),('Tarot de Wirth',['jeux/wo','jeux/wirth']),('Visconti-Sforza',['jeux/visconti']),('Jacques Viéville',['jeux/vieville']),('Histoire du tarot',['jeux/hist','jeux/nouveau','jeux/sym']),('Astrologie',['astro/img']),('Magie',['magie/img']),('Alchimie',['alchimie/img']),('Psyché',['psyche/img']),('Le globe des traditions',['globe/img'])]
key=lambda n:(0,list(MAJ).index(n),0) if n in MAJ else (1,re.sub(r'\d+$','',n),int((re.search(r'\d+$',n) or [0])[0]))
out=[];sans=0;tot=0
for t,ds in G:
    L=[]
    for d in ds:
        for n in sorted((x[:-5] for x in os.listdir(d) if x.endswith('.webp')),key=key):
            p=f'{d}/{n}';c,cr=cap.get(p,('',''))
            c=c or (carte(n,d) if d.startswith(('jeux','lames')) else '')
            if d=='alchimie/img' and re.match(r'ml\d',n):c,cr=f'Mutus Liber, planche {int(n[2:])}','1677'
            c=re.sub(r'<[^>]+>','',c.replace('\\"','"'));tot+=1;sans+=not c
            L.append([p,c,cr] if cr else [p,c] if c else [p])
    out.append([t,L])
open('galerie-data.js','w',encoding='utf-8').write('/* fabriqué par tools/galerie.py */\nwindow.GALERIE='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print(tot,'images',sans,'sans légende');[print(t,len(L),[x[0] for x in L if len(x)==1][:6]) for t,L in out]
