"""Mide tomas (cortes) y movimiento de cámara de un video.
Uso: python3 -I analiza.py video.mp4 salida.json
"""
import json, subprocess, sys
import numpy as np

W, H = 90, 160
src, out = sys.argv[1], sys.argv[2]

def frames(fmt, w, h, ch):
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={w}:{h}",
                        "-f", "rawvideo", "-pix_fmt", fmt, "-"], capture_output=True, check=True)
    a = np.frombuffer(p.stdout, np.uint8)
    return a.reshape(-1, h, w, ch) if ch > 1 else a.reshape(-1, h, w)

g = frames("gray", W, H, 1).astype(np.float32)
hsv_src = frames("rgb24", 45, 80, 3).astype(np.float32) / 255
n = len(g); fps = 30.0

# --- cortes: diferencia de histograma + diferencia de píxeles
def hist(f):
    h, _ = np.histogram(f, bins=32, range=(0, 256)); return h / h.sum()
hs = np.array([hist(f) for f in g])
hd = np.r_[0, np.abs(np.diff(hs, axis=0)).sum(1)]
pd = np.r_[0, np.abs(np.diff(g, axis=0)).mean((1, 2))]
score = hd * 4 + pd / 20
cuts = [0]
for i in range(1, n):
    lo, hi = max(0, i - 8), min(n, i + 9)
    neigh = np.median(score[lo:hi])
    if score[i] > 0.3 and score[i] > 2.5 * neigh and i - cuts[-1] >= 5:
        cuts.append(i)
cuts.append(n)

# --- movimiento entre cuadros: traslación (correlación de fase) + zoom (búsqueda de escala)
win = np.outer(np.hanning(H), np.hanning(W))
def shift(a, b):
    A = np.fft.fft2((a - a.mean()) * win); B = np.fft.fft2((b - b.mean()) * win)
    R = A * np.conj(B); R /= np.abs(R) + 1e-6
    r = np.abs(np.fft.ifft2(R)); y, x = np.unravel_index(r.argmax(), r.shape)
    if y > H // 2: y -= H
    if x > W // 2: x -= W
    return x, y
def zoom(a, b):
    # compara el centro de b con a escalado; devuelve escala que mejor encaja
    best, bs = 1e9, 1.0
    for s in (0.94, 0.97, 0.985, 1.0, 1.015, 1.03, 1.06):
        cw, ch = int(W * 0.6 / s), int(H * 0.6 / s)
        x0, y0 = (W - cw) // 2, (H - ch) // 2
        crop = a[y0:y0 + ch, x0:x0 + cw]
        yi = (np.arange(int(H * .6)) * ch / int(H * .6)).astype(int)
        xi = (np.arange(int(W * .6)) * cw / int(W * .6)).astype(int)
        ra = crop[yi][:, xi]
        bx0, by0 = (W - int(W * .6)) // 2, (H - int(H * .6)) // 2
        rb = b[by0:by0 + int(H * .6), bx0:bx0 + int(W * .6)]
        e = np.abs(ra - rb).mean()
        if e < best: best, bs = e, s
    return bs

shots = []
for k in range(len(cuts) - 1):
    a, b = cuts[k], cuts[k + 1]
    dxs, dys, zs = [], [], []
    for i in range(a + 1, b, 2):
        x, y = shift(g[i - 2] if i - 2 >= a else g[i - 1], g[i]); dxs.append(x); dys.append(y)
        zs.append(zoom(g[i - 2] if i - 2 >= a else g[i - 1], g[i]))
    dur = (b - a) / fps
    dx = float(np.sum(dxs)) * (360 / W); dy = float(np.sum(dys)) * (640 / H)
    zt = float(np.prod(zs)) if zs else 1.0
    jit = float(np.std(np.diff(dxs))) if len(dxs) > 3 else 0.0
    rgb = hsv_src[a:b].reshape(-1, 3)
    mx, mn = rgb.max(1), rgb.min(1)
    sat = float(np.mean((mx - mn) / (mx + 1e-6)))
    bri = float(np.mean(mx))
    mean_rgb = (rgb.mean(0) * 255).round().astype(int).tolist()
    act = float(pd[a + 1:b].mean()) if b - a > 1 else 0.0
    mov = abs(dx) + abs(dy)
    if zt > 1.06: tipo = "acercamiento (push-in)"
    elif zt < 0.94: tipo = "alejamiento (pull-out)"
    elif mov > 120: tipo = "paneo/travelling fuerte"
    elif mov > 30: tipo = "paneo/travelling suave"
    elif act > 6: tipo = "cámara casi fija, mucha acción"
    else: tipo = "casi fija"
    shots.append(dict(inicio=round(a / fps, 2), dura=round(dur, 2), tipo=tipo,
                      desplaz_px=[round(dx), round(dy)], zoom_total=round(zt, 3),
                      temblor=round(jit, 2), actividad=round(act, 2),
                      brillo=round(bri, 2), saturacion=round(sat, 2), color_medio_rgb=mean_rgb))

d = [s["dura"] for s in shots]
json.dump(dict(video=src.split("/")[-1], duracion=round(n / fps, 2), n_tomas=len(shots),
               toma_media=round(float(np.mean(d)), 2), toma_mediana=round(float(np.median(d)), 2),
               toma_min=min(d), toma_max=max(d), tomas=shots), open(out, "w"), indent=1, ensure_ascii=False)
print(src, "tomas:", len(shots), "media:", round(float(np.mean(d)), 2), "mediana:", round(float(np.median(d)), 2))
