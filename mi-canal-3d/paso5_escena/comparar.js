// Hoja de comparación: referencia vs antes vs después (+ tabla de medidas).
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const aqui = __dirname, tmp = fs.mkdtempSync('/tmp/claude-0/s/251705669924/scratchpad/cmp-');
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
// Referencia: recortes de investigacion/imagenes/inicios_finales.png (celdas de 120x213)
const ref = path.resolve(aqui, '../../investigacion/imagenes/inicios_finales.png');
const celdas = [[0, 0, 'mina 0 s'], [0, 4, 'mina'], [0, 12, 'mina'], [2, 0, 'nave 0 s'], [2, 9, 'nave'], [4, 0, 'ciudad 0 s'], [4, 5, 'ciudad'], [5, 1, 'ciudad final'], [1, 6, 'mina final'], [3, 8, 'nave final']];
const refImgs = celdas.map(([f, c, n], i) => { const o = `${tmp}/r${i}.png`; execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', ref, '-vf', `crop=120:213:${c * 120}:${Math.round(f * 213.3)}`, o]); return [n, b64(o)]; });
const tiempos = [0.4, 1.8, 3.0, 4.2, 5.6, 7.0, 8.2, 9.6, 12.8, 15.1];
const sacar = (v) => tiempos.map((t, i) => { const o = `${tmp}/${path.basename(v)}${i}.png`; execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(Math.min(t, 15.2)), '-i', path.join(aqui, v), '-frames:v', '1', '-vf', 'scale=120:213', o]); return [`${t.toFixed(1)} s`, b64(o)]; });
const fila = (titulo, imgs, color) => `<div style="margin:6px 0"><div style="font:900 22px Arial;color:${color};margin:4px 0">${titulo}</div><div style="display:flex;gap:4px">${imgs.map(([n, s]) => `<div style="position:relative"><img src="${s}" style="width:120px;height:213px;display:block;border-radius:6px"><span style="position:absolute;bottom:3px;left:5px;color:#fff;font:bold 12px Arial;text-shadow:0 0 3px #000">${n}</span></div>`).join('')}</div></div>`;
const T = [
  ['', 'Referencia (3 videos)', 'Antes', 'Después'],
  ['Toma mediana', '1,4 – 2,1 s', '2,0 s', '1,2 s'],
  ['Toma más larga', 'larga, pero con vuelos', '4,6 s (sin novedad)', '2,2 s'],
  ['Cámara quieta', '11 – 17 %', '70 %', '6 %'],
  ['Transiciones volando', 'sí, varias', '0', '2 (fachada, puerta)'],
  ['Cambios de letra por s', '2,4 – 3,1', '0,4', '2,4'],
  ['Letra a 2/3 de altura', '100 % del tiempo', '21 % (frase entera, abajo)', '100 %'],
  ['Silencios > 0,25 s', '0', '1 + pausas cortas', '0'],
  ['Volumen', '−14 LUFS', '−15,3 LUFS', '−14,2 LUFS'],
  ['Música debajo', 'probable', 'no', 'sí, bajita'],
];
const tabla = `<table style="border-collapse:collapse;font:16px Arial;margin-top:10px">${T.map((r, i) => `<tr>${r.map((c, j) => `<td style="border:1px solid #444;padding:6px 10px;${i === 0 ? 'font-weight:900;background:#222' : ''};${j === 2 && i ? 'color:#ff8a80' : ''}${j === 3 && i ? 'color:#a5d6a7;font-weight:700' : ''}">${c}</td>`).join('')}</tr>`).join('')}</table>`;
const html = `<body style="margin:0;padding:16px;background:#111;color:#eee;width:1260px;font-family:Arial">
<div style="font:900 32px Arial;margin-bottom:6px">Paso 5 · El piso 13: referencia, antes y después</div>
${fila('REFERENCIA (Ricks Clips, ~1 M de vistas)', refImgs, '#ffd54f')}
${fila('ANTES · mi primer montaje', sacar('piso13_antes.mp4'), '#ff8a80')}
${fila('DESPUÉS · corregido con la hoja de reglas', sacar('piso13_despues.mp4'), '#a5d6a7')}
${tabla}</body>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1292, height: 900 } });
  await p.setContent(html); await p.screenshot({ path: path.join(aqui, 'comparacion.png'), fullPage: true }); await b.close();
})();
