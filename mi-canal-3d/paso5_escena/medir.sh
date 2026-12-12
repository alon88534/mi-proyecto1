#!/bin/bash
# Mide un video igual que se midieron los de referencia (investigacion/herramientas). Uso: bash medir.sh video.mp4
v="$1"; base="${v%.mp4}"; H=../../investigacion/herramientas
ffmpeg -loglevel error -y -i "$v" -vf scale=360:640 -c:v libx264 -crf 18 -an "$base.360.mp4"
python3 -I $H/analiza.py "$base.360.mp4" "$base.medidas.json" >/dev/null
python3 -I - "$base.medidas.json" <<'PY'
import json,sys; d=json.load(open(sys.argv[1]))
q=sum(s['dura'] for s in d['tomas'] if s['tipo']=='casi fija')/d['duracion']*100
rgb=[0,0,0]; 
for s in d['tomas']:
  for i in range(3): rgb[i]+=s['color_medio_rgb'][i]*s['dura']/d['duracion']
print(f"tomas={d['n_tomas']}  mediana={d['toma_mediana']}s  max={d['toma_max']}s  camara_quieta={q:.0f}%  color_medio={[round(x) for x in rgb]}")
PY
python3 -I $H/letras.py "$base.360.mp4"
ffmpeg -nostats -i "$v" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | head -1 | sed 's/^ */volumen integrado: /'
echo "silencios >0,25 s: $(ffmpeg -nostats -i "$v" -af silencedetect=noise=-40dB:d=0.25 -f null - 2>&1 | grep -c silence_start)"
rm "$base.360.mp4"
