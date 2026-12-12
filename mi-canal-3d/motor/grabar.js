// GRABAR: convierte una escena en video MP4 vertical, cuadro a cuadro (30 cuadros/s).
// Uso: node mi-canal-3d/motor/grabar.js escenas/demo_motor.html salida.mp4 [segundos] [--hoja hoja.png]
// La escena debe definir window.duracion, window.pintar(t) y window.listo = true.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const { servir } = require('./servidor.js');

(async () => {
  const [escena, salida, segArg] = process.argv.slice(2);
  const hojaIdx = process.argv.indexOf('--hoja'); const hoja = hojaIdx > 0 ? process.argv[hojaIdx + 1] : null;
  const fps = 30;
  const srv = await servir();
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 540, height: 960 } });
  p.on('pageerror', (e) => { console.error('ERROR en la escena:', e.message); process.exit(1); });
  p.on('console', (m) => m.type() === 'error' && console.error(m.text()));
  await p.goto(`http://localhost:${srv.address().port}/mi-canal-3d/${escena}`);
  await p.waitForFunction('window.listo', null, { timeout: 120000 });
  const dur = Number(segArg) || await p.evaluate(() => window.duracion);
  const n = Math.round(dur * fps);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', path.resolve(salida)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const muestras = [];
  for (let i = 0; i < n; i++) {
    const data = await p.evaluate((t) => { window.pintar(t); return document.querySelector('canvas').toDataURL('image/jpeg', 0.92); }, i / fps);
    const buf = Buffer.from(data.split(',')[1], 'base64');
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (hoja && i % fps === 0) muestras.push(buf);
    if (i % 30 === 0) process.stdout.write(`\r${i}/${n} cuadros`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  console.log(`\rListo: ${salida} (${dur} s, ${n} cuadros)`);
  if (hoja) { // hoja con 1 cuadro por segundo, para revisar rápido
    const html = `<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;width:${8 * 180}px">${muestras.map((m, i) => `<div style="position:relative"><img src="data:image/jpeg;base64,${m.toString('base64')}" style="width:180px;display:block"><span style="position:absolute;top:4px;left:6px;color:#fff;font:bold 18px Arial;text-shadow:0 0 3px #000">${i}s</span></div>`).join('')}</body>`;
    await p.setViewportSize({ width: 8 * 180, height: 400 }); await p.setContent(html);
    await p.screenshot({ path: path.resolve(hoja), fullPage: true });
  }
  await b.close(); srv.close();
})();
