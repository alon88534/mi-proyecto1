// Saca una foto de cada rincón de un lugar y las junta en una hoja. Uso: node fotos_rincones.js escenas/x.html salida.png
const { chromium } = require('playwright');
const path = require('path');
const { servir } = require('./servidor.js');
(async () => {
  const [escena, salida] = process.argv.slice(2);
  const srv = await servir();
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 540, height: 960 } });
  p.on('pageerror', (e) => { console.error('ERROR', e.message); process.exit(1); });
  p.on('console', (msg) => msg.type() === 'error' && console.error(msg.text()));
  await p.goto(`http://localhost:${srv.address().port}/mi-canal-3d/${escena}`);
  await p.waitForFunction('window.listo', null, { timeout: 120000 });
  const nombres = await p.evaluate(() => window.rincones);
  const fotos = [];
  for (const n of nombres) fotos.push([n, await p.evaluate((n) => { window.irA(n); return document.querySelector('canvas').toDataURL('image/jpeg', 0.85); }, n)]);
  const html = `<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;width:${7 * 220}px">${fotos.map(([n, f]) => `<div style="position:relative"><img src="${f}" style="width:220px;display:block"><span style="position:absolute;top:4px;left:6px;color:#fff;font:bold 15px Arial;text-shadow:0 0 3px #000">${n}</span></div>`).join('')}</body>`;
  await p.setViewportSize({ width: 7 * 220, height: 400 }); await p.setContent(html);
  await p.screenshot({ path: path.resolve(salida), fullPage: true });
  await b.close(); srv.close();
})();
