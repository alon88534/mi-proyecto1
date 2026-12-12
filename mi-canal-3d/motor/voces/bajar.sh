#!/bin/bash
# Baja las voces de Piper que usa el motor.
cd "$(dirname "$0")"
base=https://huggingface.co/rhasspy/piper-voices/resolve/main/es
for v in es_ES/davefx/medium/es_ES-davefx-medium es_MX/ald/medium/es_MX-ald-medium; do
  for ext in onnx onnx.json; do f=$(basename $v).$ext; [ -f "$f" ] || curl -sSfL -o "$f" "$base/$v.$ext"; done
done
echo "Voces listas."
