"""Découpe les planches de personnages (fond transparent), aligne les pieds, réduit et limite les couleurs.
   python3 sources/eleusis/personnages.py <dossier des originaux>     écrit sources/eleusis/final/*.webp
   Les originaux (Higgsfield, 1k) ne sont pas dans le dépôt : trop lourds."""
import sys, pathlib, json
import numpy as np
from PIL import Image, ImageEnhance
SRC = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(__file__).parent / 'final'; META = {}
def morceaux(nom, n):
    a = np.asarray(Image.open(SRC / f'{nom}.png').convert('RGBA')).copy(); al = a[..., 3] > 110; c = al.sum(0)
    # colonnes vides entre les figures ; au besoin on relève le seuil jusqu'à trouver n morceaux
    for seuil in range(2, 60, 2):
        p, d = [], None
        for x, v in enumerate(list(c > seuil) + [False]):
            if v and d is None: d = x
            if not v and d is not None:
                if x - d > a.shape[1] / n * .2: p.append([d, x])
                d = None
        if len(p) == n: break
    assert len(p) == n, (nom, len(p)); b = [0] + [(p[i][1] + p[i + 1][0]) // 2 for i in range(n - 1)] + [a.shape[1]]; r = []
    for i in range(n):
        q = a[:, b[i]:b[i + 1]]; m = q[..., 3] > 110; ys = np.where(m.sum(1) > 2)[0]; xs = np.where(m.sum(0) > 1)[0]; r.append(q[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1])
    return r
def couleur(im, sat, froid, lum):
    al = im.getchannel('A'); v = np.asarray(ImageEnhance.Color(im.convert('RGB')).enhance(sat), float); g = v.mean(2, keepdims=True); v = v * (1 - froid) + g * np.array([.82, .95, 1.24]) * froid; r = Image.fromarray(np.clip(v * lum, 0, 255).astype('uint8')).convert('RGBA'); r.putalpha(al); return r
def finir(W, nom, n, coul):
    al = np.asarray(W.getchannel('A')) > 120; q = W.convert('RGB').quantize(coul, Image.MEDIANCUT, dither=Image.NONE).convert('RGB'); v = np.dstack([np.asarray(q), al * 255]).astype('uint8'); v[~al] = 0; Image.fromarray(v, 'RGBA').save(OUT / f'{nom}.webp', lossless=True, exact=True, method=6); return v
def planche(nom, n, H, sat=.75, froid=.2, lum=1, coul=28, torche=None, marche=0, meme=True):
    P = morceaux(nom, n); hm = max(p.shape[0] for p in P); k = H / hm; L = []
    for i, p in enumerate(P):
        im = Image.fromarray(p, 'RGBA'); im = im.resize((max(1, round(p.shape[1] * k)), max(1, round(p.shape[0] * k))), Image.LANCZOS); a = np.asarray(im.getchannel('A')) > 120; bas = a[int(a.shape[0] * .45):int(a.shape[0] * .8)]; xs = np.where(bas.any(0))[0]; L.append([couleur(im, sat, froid, lum), (xs[0] + xs[-1]) / 2])
    dem = int(max(max(c, i.width - c) for i, c in L)) + 2; w = dem * 2; W = Image.new('RGBA', (w * n, H)); bouts = []
    for i, (im, c) in enumerate(L):
        if marche:  # les quatre poses reçues sont identiques : on resserre les jambes une image sur deux
            v = np.asarray(im).copy(); o = v.copy(); h, l = v.shape[:2]; f = [1, .5, .92, .42][i]
            for y in range(int(h * .6), h): u = 1 - (1 - f) * min(1, (y / h - .6) / .3); xs = np.round(c + (np.arange(l) - c) / u).astype(int); ok = (xs >= 0) & (xs < l); v[y] = 0; v[y, ok] = o[y, xs[ok]]
            im = Image.fromarray(v, 'RGBA')
        x0 = round(i * w + dem - c); W.paste(im, (x0, H - im.height), im); a = np.asarray(im.getchannel('A')) > 120
        if torche: z = a[:, int(im.width * .74):] if torche == 'd' else a[:, :int(im.width * .26)]; ys, xs = np.where(z); y = ys.min(); x = xs[ys < y + 4].mean() + (int(im.width * .74) if torche == 'd' else 0); bouts.append([round(float((x - c) / H), 3), round(float((im.height - y) / H), 3)])
    finir(W, nom, n, coul); META[nom] = {'n': n, 'w': w, 'h': H, **({'torche': bouts} if torche else {})}
planche('dos', 4, 112, .8, .15, .95, 24, 'd'); planche('profil', 4, 112, .8, .15, .95, 24, 'd', marche=7); planche('face', 2, 112, .8, .15, .95, 24, 'g')
planche('hiero', 3, 132, .85, .12, 1, 32, 'g'); planche('moqueurs', 6, 100, .72, .16, 1.02, 40); planche('chorege', 4, 140, .72, .18, 1.1, 32); planche('visages', 8, 108, .72, .16, 1, 48)
# l'ombre de boue : le moteur pose les yeux à 2,1 m sur un plan de 1,75 x 2,62 m. Le creux du visage doit tomber là.
for (p, nom, h, y0) in zip(morceaux('boueux', 3), ['b_ombre', 'b_elan', 'b_visage'], [2.42, 2.5, 2.12], [0, .12, 0]):
    U = 120 / 2.62; im = Image.fromarray(p, 'RGBA'); k = h * U / im.height; im = im.resize((round(im.width * k), round(h * U)), Image.LANCZOS)
    a = np.asarray(im.getchannel('A')) > 120; t = a[int(a.shape[0] * (.1 if nom != 'b_elan' else .24)):int(a.shape[0] * (.17 if nom != 'b_elan' else .33))]; xs = np.where(t.any(0))[0]
    if nom == 'b_elan': xs = xs[(xs > im.width * .3) & (xs < im.width * .7)]
    c = (xs[0] + xs[-1]) / 2; W = Image.new('RGBA', (80, 120)); W.paste(im, (round(40 - c), round(120 - y0 * U) - im.height), im)
    if nom != 'b_visage':
        v = np.asarray(couleur(W, .7, .45, 1.55)).copy(); a = v[..., 3] > 120; g = np.roll(a, 1, 1); hh = np.roll(a, 1, 0); bord = a & (~g | ~hh); v[bord, :3] = (np.array([74, 94, 126]) * .8 + v[bord, :3] * .2).astype('uint8'); W = Image.fromarray(v, 'RGBA')
    else: W = couleur(W, .7, .2, 1.05)
    finir(W, nom, 1, 22)
print(json.dumps(META))
