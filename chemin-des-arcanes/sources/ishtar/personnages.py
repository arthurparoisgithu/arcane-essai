"""Réduit les personnages détourés : découpe, hauteur en pixels du jeu, alpha net, palette commune, webp sans perte.
   python3 sources/ishtar/personnages.py <dossier des originaux>   (écrit dans sources/ishtar/final/)"""
import pathlib, sys
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance
src = pathlib.Path(sys.argv[1]); out = pathlib.Path(__file__).parent / 'final'; out.mkdir(exist_ok=True)
H = dict(mort=132, visage=132, elan=124, mort2=96, soif=104, marche=132, portier=140, portier_main=140, namtar=140, reine=230, reine_yeux=230)
def coupe(im):
    a = np.asarray(im)[..., 3] > 110; ys, xs = np.where(a); return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
boite = None
for n, h in H.items():
    f = src / f'p_{n}.png'
    if not f.exists(): print('absent', n); continue
    im = Image.open(f).convert('RGBA'); im = coupe(im)
    w = max(1, round(im.width * h / im.height)); p = np.asarray(im, float); a = p[..., 3:] / 255; pm = Image.fromarray(np.uint8(p[..., :3] * a)); al = Image.fromarray(np.uint8(p[..., 3]))
    pm = np.asarray(pm.resize((w, h), Image.BOX), float); al = np.asarray(al.resize((w, h), Image.BOX), float); rgb = np.clip(pm / np.maximum(al[..., None] / 255, .02), 0, 255)
    r = Image.fromarray(np.uint8(rgb)).filter(ImageFilter.UnsharpMask(.8, 110, 2)); r = ImageEnhance.Contrast(r).enhance(1.12); q = r.quantize(28, Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    res = np.dstack([np.asarray(q), np.where(al > 120, 255, 0).astype('uint8')]); res[..., :3][res[..., 3] == 0] = 0; Image.fromarray(res, 'RGBA').save(out / f'{n}.webp', lossless=True, exact=True); print(n, w, h, (out / f'{n}.webp').stat().st_size)
