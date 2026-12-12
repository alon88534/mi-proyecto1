// Renderiza los lugares a PNG (1080x1920). Uso: node render.js [oficina museo faro]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.resolve(__dirname, '../..');
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0);
(async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const l of (process.argv.slice(2).length ? process.argv.slice(2) : ['oficina', 'museo', 'faro'])) {
    const p = await b.newPage({ viewport: { width: 540, height: 960 } });
    p.on('console', (m) => m.type() === 'error' && console.log(l, m.text()));
    p.on('pageerror', (e) => console.log(l, 'ERROR', e.message));
    await p.goto(`http://localhost:${port}/mi-canal-3d/paso2_lugares/lugares.html#${l}`);
    await p.waitForFunction('window.listo', null, { timeout: 120000 });
    const img = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
    fs.writeFileSync(path.join(__dirname, `lugar_${l}.png`), Buffer.from(img.split(',')[1], 'base64'));
    console.log('ok', l); await p.close();
  }
  await b.close(); srv.close();
})();
