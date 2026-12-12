"""VOZ: convierte un guion en narración (WAV) + tiempos de cada frase y palabra (JSON).

Uso: python3 -I voz.py guion.json salida.wav
Guion (JSON):
{
  "velocidad": 1.0,          # <1 = más rápido
  "pausa": 0.0,              # silencio entre frases (s). Regla 20: sin pausas -> 0
  "frases": [
    {"voz": "En este edificio no existe el piso trece.",   # lo que se dice
     "texto": "En este edificio no existe el piso 13.",    # lo que se lee (subtítulos)
     "quien": "narrador"}                                  # narrador | personaje
  ]
}
Los tiempos de cada palabra se reparten dentro de su frase según lo largo que suena.
"""
import json, sys, wave, os, re, warnings
import numpy as np
warnings.filterwarnings("ignore")
from piper import PiperVoice, SynthesisConfig

AQUI = os.path.dirname(os.path.abspath(__file__))
VOCES = {"narrador": "es_ES-davefx-medium.onnx", "personaje": "es_MX-ald-medium.onnx"}
NUM = {"11": "once", "12": "doce", "13": "trece", "14": "catorce", "10": "diez"}

def peso(palabra):
    limpia = re.sub(r"[^\wáéíóúñü]", "", palabra.lower())
    return max(2, len(NUM.get(limpia, limpia)))

def main(guion_path, salida):
    g = json.load(open(guion_path, encoding="utf-8"))
    cache, sr, audio, t, frases, palabras = {}, 22050, [], 0.0, [], []
    for f in g["frases"]:
        quien = f.get("quien", "narrador")
        if quien not in cache:
            cache[quien] = PiperVoice.load(os.path.join(AQUI, "voces", VOCES[quien]))
        v = cache[quien]
        cfg = SynthesisConfig(length_scale=f.get("velocidad", g.get("velocidad", 1.0)))
        trozos = [c.audio_float_array for c in v.synthesize(f["voz"], syn_config=cfg)]
        a = np.concatenate(trozos)
        # recorta silencios del principio y del final de la frase
        umbral = 0.02 * np.abs(a).max()
        idx = np.where(np.abs(a) > umbral)[0]
        a = a[max(0, idx[0] - 200): idx[-1] + 400]
        dur = len(a) / sr
        texto = f.get("texto", f["voz"])
        ws = texto.split()
        pes = np.array([peso(w) for w in ws], float); pes /= pes.sum()
        acc = t
        for w, p in zip(ws, pes):
            palabras.append({"t0": round(acc, 3), "t1": round(acc + p * dur, 3), "texto": w}); acc += p * dur
        frases.append({"t0": round(t, 3), "t1": round(t + dur, 3), "texto": texto, "quien": quien})
        audio.append(a); t += dur
        pausa = f.get("pausa", g.get("pausa", 0.0))
        if pausa > 0: audio.append(np.zeros(int(pausa * sr), np.float32)); t += pausa
    pcm = np.clip(np.concatenate(audio), -1, 1)
    with wave.open(salida, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((pcm * 32767).astype(np.int16).tobytes())
    json.dump({"duracion": round(t, 3), "frases": frases, "palabras": palabras},
              open(os.path.splitext(salida)[0] + ".json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{salida}: {t:.2f} s, {len(palabras)} palabras, {len(palabras) / t * 60:.0f} palabras/min")

if __name__ == "__main__":
    main(*sys.argv[1:3])
