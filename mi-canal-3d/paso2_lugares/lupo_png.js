// Saca a Lupo (cuerpo entero) en PNG transparente para usarlo dentro del 3D.
const { chromium } = require('playwright');
const path = require('path');
const { cuerpo, headSVG } = require('../paso1_personajes/dibujar.js');
const cara = process.argv[2] || 'normal';
// Caja: x de -90 a 170, y de -360 a 10  -> 260 x 370
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="740" viewBox="-90 -360 260 370">${cuerpo.lupa(headSVG('lupa', cara))}</svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 520, height: 740 } });
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
  await p.screenshot({ path: path.join(__dirname, `lupo_${cara}.png`), omitBackground: true });
  await b.close();
})();
