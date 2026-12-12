"""MÚSICA: fondo de misterio original, hecho con matemáticas (sin derechos de autor).
Pulso grave tipo latido + acorde suave en menor + tic-tac de reloj. Pensado para ir bajito debajo de la voz.
Uso: python3 -I musica.py salida.wav segundos [bpm]
"""
import sys, wave
import numpy as np

def main(salida, seg, bpm=96):
    sr = 44100; seg = float(seg); bpm = float(bpm)
    t = np.arange(int(sr * seg)) / sr
    beat = 60 / bpm
    out = np.zeros_like(t)
    # Acorde suave (La menor con 9ª), con trémolo lento
    for f, a in [(110, .16), (164.81, .1), (220, .09), (261.63, .07), (246.94, .04)]:
        out += a * np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * 0.25 * t)) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.2 * t))
    # Latido grave: dos golpes por compás
    for k in np.arange(0, seg, beat * 2):
        for d, amp in [(0, 1.0), (beat * 0.42, 0.6)]:
            st = k + d; idx = (t >= st) & (t < st + 0.35)
            tt = t[idx] - st
            out[idx] += amp * 0.55 * np.sin(2 * np.pi * (55 + 30 * np.exp(-tt * 18)) * tt) * np.exp(-tt * 9)
    # Tic-tac
    rng = np.random.default_rng(13)
    for i, k in enumerate(np.arange(0, seg, beat / 2)):
        idx = (t >= k) & (t < k + 0.03); tt = t[idx] - k
        out[idx] += (0.12 if i % 2 else 0.08) * rng.standard_normal(idx.sum()) * np.exp(-tt * 220) * (1 + np.sin(2 * np.pi * (2400 if i % 2 else 1900) * tt))
    # Entrada y salida suaves (muy cortas: la historia empieza en el cuadro 1)
    env = np.minimum(1, np.minimum(t / 0.05, (seg - t) / 0.3))
    out = out * env
    out = out / np.abs(out).max() * 0.8
    with wave.open(salida, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out * 32767).astype(np.int16).tobytes())
    print(f"{salida}: {seg} s, {bpm} bpm")

if __name__ == '__main__':
    main(*sys.argv[1:4])
