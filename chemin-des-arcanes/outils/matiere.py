"""Transforme une image en texture du jeu : bords raccords, 96 x 96, palette réduite, et une planche de contrôle.

  python3 outils/matiere.py source.png tex/nom.png [--couleurs 32] [--teinte "#4a4744"] [--force 0.35] [--taille 96]

--teinte tire la matière vers la dominante du lieu, --force dit de combien (0 à 1).
La planche (nom.planche.png) montre la texture répétée 4 x 4 : aucun motif ne doit sauter aux yeux."""
import argparse, pathlib
import numpy as np
from PIL import Image, ImageFilter

p = argparse.ArgumentParser(); p.add_argument('source'); p.add_argument('sortie'); p.add_argument('--couleurs', type=int, default=32); p.add_argument('--teinte'); p.add_argument('--force', type=float, default=.35); p.add_argument('--taille', type=int, default=96)
a = p.parse_args(); im = Image.open(a.source).convert('RGB'); c = min(im.size); x, y = (im.width - c) // 2, (im.height - c) // 2; im = im.crop((x, y, x + c, y + c)).resize((768, 768), Image.LANCZOS)
v = np.asarray(im, float)
# éclairage plat : on retire les grandes taches de lumière, on garde le grain
f = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(120)), float)[..., None]; v = np.clip(v * (f.mean() / np.maximum(f, 8)) ** .8, 0, 255)
# raccord : au bord, on fond l'image avec elle-même décalée d'une demi-largeur
def raccord(v, axe):
    n = v.shape[axe]; b = np.roll(v, n // 2, axe); t = np.abs(np.linspace(-1, 1, n)); m = np.clip((t - .62) / .34, 0, 1); m = m * m * (3 - 2 * m); m = m.reshape([-1 if i == axe else 1 for i in range(3)]); return v * (1 - m) + b * m
v = raccord(raccord(v, 0), 1)
if a.teinte:
    t = np.array([int(a.teinte.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)], float); l = v.mean(2, keepdims=True); v = v * (1 - a.force) + (l / max(l.mean(), 1) * t) * a.force
s = Image.fromarray(np.clip(v, 0, 255).astype('uint8')).resize((a.taille, a.taille), Image.BOX).filter(ImageFilter.UnsharpMask(1, 90, 2))
s = s.quantize(a.couleurs, Image.MEDIANCUT, dither=Image.NONE).convert('RGB'); out = pathlib.Path(a.sortie); out.parent.mkdir(parents=True, exist_ok=True); s.save(out)
r = np.asarray(s, float); bord = (np.abs(r[0] - r[-1]).mean() + np.abs(r[:, 0] - r[:, -1]).mean()) / 2; dedans = (np.abs(np.diff(r, axis=0)).mean() + np.abs(np.diff(r, axis=1)).mean()) / 2
W = Image.new('RGB', (a.taille * 4,) * 2); [W.paste(s, (i * a.taille, j * a.taille)) for i in range(4) for j in range(4)]; W.resize((a.taille * 8,) * 2, Image.NEAREST).save(out.with_suffix('.planche.png'))
print(f"{out} : {a.taille} x {a.taille}, {len(set(map(tuple, r.reshape(-1, 3).tolist())))} couleurs, raccord {bord:.1f} contre {dedans:.1f} à l'intérieur", '(bon)' if bord < dedans * 1.6 else '(COUTURE VISIBLE)')
