"""Range les images finies d'un lieu dans un seul fichier.   python3 outils/empaquette.py <id>
Prend sources/<id>/final/*.png et *.webp, écrit niveaux/<id>.pack.json : {nom: "data:image/…"}.
Le jeu les relit avec K.pack('<id>'). Les originaux restent dans sources/, hors du jeu."""
import base64, json, pathlib, sys
i = sys.argv[1]; d = pathlib.Path('sources') / i / 'final'; o = {}
for f in sorted(d.iterdir()):
    if f.suffix in ('.png', '.webp', '.jpg'): o[f.stem] = f"data:image/{f.suffix[1:].replace('jpg', 'jpeg')};base64," + base64.b64encode(f.read_bytes()).decode()
p = pathlib.Path('niveaux') / f'{i}.pack.json'; p.write_text(json.dumps(o)); print(p, len(o), 'images', p.stat().st_size // 1024, 'Ko')
