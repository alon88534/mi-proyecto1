// Servidor local mínimo: sirve la carpeta del proyecto para abrir las escenas en el navegador.
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.resolve(__dirname, '../..');
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf', '.wav': 'audio/wav' };
function servir(puerto = 0) {
  return new Promise((ok) => {
    const s = http.createServer((q, r) => {
      const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
      if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    }).listen(puerto, () => ok(s));
  });
}
module.exports = { servir };
if (require.main === module) servir(Number(process.argv[2]) || 8080).then((s) => console.log(`Abre http://localhost:${s.address().port}/mi-canal-3d/escenas/`));
