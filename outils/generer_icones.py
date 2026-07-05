# Génère les icônes PNG de l'application (fond bleu, coche + « VPS »)
from PIL import Image, ImageDraw, ImageFont
import os

DOSSIER = os.path.join(os.path.dirname(__file__), '..', 'icons')
os.makedirs(DOSSIER, exist_ok=True)

def generer(taille):
    img = Image.new('RGB', (taille, taille), '#185FA5')
    d = ImageDraw.Draw(img)
    u = taille / 512  # unité d'échelle

    # coche blanche
    epaisseur = int(44 * u)
    points = [(120 * u, 260 * u), (215 * u, 350 * u), (392 * u, 150 * u)]
    d.line(points, fill='white', width=epaisseur, joint='curve')
    r = epaisseur // 2
    for x, y in (points[0], points[-1]):
        d.ellipse([x - r, y - r, x + r, y + r], fill='white')

    # texte VPS
    try:
        police = ImageFont.truetype('arialbd.ttf', int(96 * u))
    except OSError:
        police = ImageFont.load_default()
    boite = d.textbbox((0, 0), 'VPS', font=police)
    largeur = boite[2] - boite[0]
    d.text(((taille - largeur) / 2, 380 * u - boite[1]), 'VPS', fill='white', font=police)

    chemin = os.path.join(DOSSIER, f'icone-{taille}.png')
    img.save(chemin)
    print('écrit', chemin)

generer(192)
generer(512)
