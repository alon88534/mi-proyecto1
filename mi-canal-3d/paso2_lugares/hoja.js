// Junta los 3 lugares en una sola hoja con su descripción.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const img = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, f)).toString('base64');
const L = [
  ['A · OFICINA DE NOCHE', 'lugar_oficina.png', 'Azul noche + ámbar', ['Escritorio con lámpara verde', 'Ventana con persianas y ciudad', 'Tablero con fotos e hilos rojos', 'Puerta “LUPO · CASOS RAROS”', 'Archivador']],
  ['B · MUSEO DE LO RARO', 'lugar_museo.png', 'Verde esmeralda + dorado', ['Vitrinas con objetos raros', 'Placas con número y nombre', 'Cuadros extraños', 'Cordón de terciopelo', 'Claraboya con rayo de luz']],
  ['C · FARO EN LA ISLA', 'lugar_faro.png', 'Atardecer rosa-naranja + mar turquesa', ['Torre a rayas con su haz de luz', 'Casita “LUPO · CASOS RAROS”', 'Buzón (llegan los casos)', 'Camino de piedras', 'Mar con barquito']],
];
const html = `<html><body style="margin:0;background:#fafafa;font-family:Arial,sans-serif;width:1800px">
<h1 style="text-align:center;margin:26px 0 18px;font-size:40px">Paso 2 · Tres lugares para Lupo</h1>
<div style="display:flex;gap:24px;padding:0 30px 30px">${L.map(([t, f, pal, r]) => `
<div style="flex:1;background:#fff;border:3px solid #111;border-radius:24px;padding:18px">
<div style="font-size:30px;font-weight:900">${t}</div><div style="font-size:20px;color:#444;margin:4px 0 12px">Paleta: ${pal}</div>
<img src="${img(f)}" style="width:100%;border-radius:14px;border:2px solid #111;display:block">
<div style="font-size:20px;font-weight:700;margin-top:12px">Rincones:</div>
<ul style="font-size:20px;margin:6px 0 0;padding-left:24px;line-height:1.35">${r.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}
</div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1800, height: 1000 } });
  await p.setContent(html); await p.screenshot({ path: path.join(__dirname, 'lugares.png'), fullPage: true }); await b.close();
})();
