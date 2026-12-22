"""Découpe les objets d'une planche sur fond magenta uni : bord doux, sans reflet rose.
   python3 scripts/fond_magenta.py planche.png colonnes lignes préfixe taille nom1 nom2 …"""
import cv2, numpy as np, os, sys
from PIL import Image
f, cols, rows, pre, size, names = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], int(sys.argv[5]), sys.argv[6:]
im = cv2.imread(f, 1); b, g, r = [im[..., i].astype(np.int16) for i in range(3)]
rose = np.clip(np.minimum(r, b) - g, 0, 255).astype(np.uint8)          # 255 = le fond, 0 = l'objet
fond = (rose > 215).astype(np.uint8); bord = cv2.dilate(fond, np.ones((9, 9), np.uint8))
a = np.where(bord > 0, 255 - np.clip((rose.astype(np.float32) - 26) * 255 / (222 - 26), 0, 255), 255).astype(np.float32) / 255
c = im.astype(np.float32); k = np.array([255, 0, 255], np.float32)     # on retire la part de fond de chaque point du bord
c = np.where(a[..., None] > 0.03, (c - (1 - a[..., None]) * k) / np.maximum(a[..., None], 0.03), 0); c = np.clip(c, 0, 255)
m = bord > 0; trop = np.maximum(0, np.minimum(c[..., 0], c[..., 2]) - np.maximum(c[..., 1], 0)) * m; tend = np.minimum(trop, 255)
# un reste de rose sur le bord : on ramène le rouge et le bleu vers le vert, sauf sur les objets eux-mêmes roses ou lavande
c[..., 0] -= tend * 0.72; c[..., 2] -= tend * 0.72
A = (a * 255).round().astype(np.uint8); out = np.dstack([c.round().astype(np.uint8), A])
s = 4; q = cv2.dilate((cv2.resize(A, None, fx=1 / s, fy=1 / s, interpolation=cv2.INTER_AREA) > 24).astype(np.uint8), np.ones((3, 3), np.uint8)); n, l, st, _ = cv2.connectedComponentsWithStats(q); H, W = l.shape; cell = {}
for i in range(1, n):
    if st[i, 4] < 24: continue
    cx, cy = st[i, 0] + st[i, 2] / 2, st[i, 1] + st[i, 3] / 2; cell.setdefault((min(rows - 1, int(cy / H * rows)), min(cols - 1, int(cx / W * cols))), []).append(i)
for j, nm in enumerate(names):
    w = np.isin(l, cell[(j // cols, j % cols)]); ys, xs = np.where(w); y0, y1, x0, x1 = ys.min() * s, (ys.max() + 1) * s, xs.min() * s, (xs.max() + 1) * s; M = cv2.resize(w.astype(np.uint8), (W * s, H * s), interpolation=cv2.INTER_NEAREST); p = out[y0:min(y1, M.shape[0]), x0:min(x1, M.shape[1])].copy(); p[M[y0:y0 + p.shape[0], x0:x0 + p.shape[1]] == 0] = 0
    d = round(max(p.shape[:2]) * 1.06); can = np.zeros((d, d, 4), np.uint8); oy, ox = (d - p.shape[0]) // 2, (d - p.shape[1]) // 2; can[oy:oy + p.shape[0], ox:ox + p.shape[1]] = p
    can = can.astype(np.float32); can[..., :3] *= can[..., 3:] / 255; z = cv2.resize(can, (size, size), interpolation=cv2.INTER_AREA); al = np.maximum(z[..., 3:], 1e-3); z[..., :3] = np.clip(z[..., :3] * 255 / al, 0, 255); z = z.round().astype(np.uint8); z[z[..., 3] < 3] = 0
    o = f'public/art/{pre}-{nm}.webp'; Image.fromarray(cv2.cvtColor(z, cv2.COLOR_BGRA2RGBA)).save(o, 'WEBP', quality=88, method=6, alpha_quality=92); print(nm, os.path.getsize(o) // 1024, 'Ko')
