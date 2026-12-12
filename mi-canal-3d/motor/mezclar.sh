#!/bin/bash
# Mezcla voz + música bajita (la música baja aún más mientras habla: "ducking").
# Uso: bash mezclar.sh voz.wav musica.wav salida.wav [volumen_musica=0.35]
v="$1"; mu="$2"; o="$3"; vol="${4:-0.35}"
ffmpeg -loglevel error -y -i "$v" -i "$mu" -filter_complex \
 "[0:a]aresample=48000,asplit=2[voz][llave];[1:a]aresample=48000,volume=$vol[mus];[mus][llave]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[musbaja];[voz][musbaja]amix=inputs=2:duration=longest:normalize=0" \
 -ac 1 "$o" && echo "mezcla: $o"
