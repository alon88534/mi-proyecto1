// Dibuja los 3 personajes candidatos (paso 1) como SVG y los guarda en PNG.
const { chromium } = require('playwright');
const path = require('path');
const K = 'stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';

// ---------- Caras (centro de la cabeza = 0,0; radio 70) ----------
function cara(tipo) {
  switch (tipo) {
    case 'normal': return `
      <circle cx="-22" cy="0" r="7" fill="#111"/><circle cx="22" cy="0" r="7" fill="#111"/>
      <path d="M-14 30 Q0 40 14 30" fill="none" ${K} stroke-width="5"/>`;
    case 'nervioso': return `
      <path d="M-36 -22 L-12 -14 M36 -22 L12 -14" ${K} stroke-width="5"/>
      <circle cx="-22" cy="0" r="5" fill="#111"/><circle cx="22" cy="0" r="5" fill="#111"/>
      <rect x="-26" y="20" width="52" height="22" rx="6" fill="#fff" ${K} stroke-width="4"/>
      <path d="M-26 31 H26 M-13 20 V42 M0 20 V42 M13 20 V42" stroke="#111" stroke-width="3"/>
      <path d="M58 -40 Q50 -24 58 -18 Q66 -24 58 -40 Z" fill="#7cc8ff" stroke="#111" stroke-width="3"/>`;
    case 'sorpresa': return `
      <circle cx="-24" cy="-4" r="17" fill="#fff" ${K} stroke-width="4"/><circle cx="-24" cy="-2" r="6" fill="#111"/>
      <circle cx="24" cy="-4" r="17" fill="#fff" ${K} stroke-width="4"/><circle cx="24" cy="-2" r="6" fill="#111"/>
      <ellipse cx="0" cy="36" rx="11" ry="14" fill="#111"/>`;
    case 'picaro': return `
      <path d="M-34 -2 Q-22 -10 -10 -2" fill="none" ${K} stroke-width="5"/>
      <circle cx="22" cy="0" r="7" fill="#111"/>
      <path d="M-34 18 Q0 58 34 18 Z" fill="#fff" ${K} stroke-width="4"/>
      <path d="M-30 25 H30 M-17 18 V40 M-6 18 V46 M6 18 V46 M17 18 V40" stroke="#111" stroke-width="3"/>`;
  }
}

// ---------- Lo que lleva cada uno en la cabeza ----------
const cabeza = {
  // Fedora de detective
  lupa: {
    atras: '',
    delante: `
      <path d="M-50 -48 C-50 -120 50 -120 50 -48 Z" fill="#6b4a2b" ${K}/>
      <rect x="-50" y="-66" width="100" height="16" fill="#2b1d10" stroke="#111" stroke-width="4"/>
      <ellipse cx="0" cy="-48" rx="98" ry="15" fill="#7d5733" ${K}/>`,
  },
  // Gorro de lana con pompón
  pompon: {
    atras: '',
    delante: `
      <circle cx="0" cy="-112" r="22" fill="#ffd23f" ${K}/>
      <path d="M-70 -36 C-70 -125 70 -125 70 -36 Z" fill="#e63946" ${K}/>
      <rect x="-74" y="-54" width="148" height="26" rx="10" fill="#c1121f" ${K} stroke-width="5"/>
      <path d="M-50 -54 V-28 M-25 -54 V-28 M0 -54 V-28 M25 -54 V-28 M50 -54 V-28" stroke="#111" stroke-width="3"/>`,
  },
  // Gafas de soldar + antena con bombilla
  chispa: {
    atras: `
      <path d="M8 -66 Q20 -100 6 -128" fill="none" ${K} stroke-width="5"/>
      <circle cx="6" cy="-142" r="26" fill="#fff6b0" opacity=".6"/>
      <circle cx="6" cy="-142" r="15" fill="#ffd60a" ${K} stroke-width="5"/>`,
    delante: `
      <path d="M-69 -32 Q0 -46 69 -32" fill="none" stroke="#333" stroke-width="12"/>
      <circle cx="-26" cy="-40" r="20" fill="#2a9d8f" ${K}/><circle cx="-31" cy="-46" r="6" fill="#bff5ee"/>
      <circle cx="26" cy="-40" r="20" fill="#2a9d8f" ${K}/><circle cx="21" cy="-46" r="6" fill="#bff5ee"/>`,
  },
};

function headSVG(id, tipo) {
  return `${cabeza[id].atras}<circle cx="0" cy="0" r="70" fill="#fff" ${K} stroke-width="7"/>${cara(tipo)}${cabeza[id].delante}`;
}

// ---------- Cuerpos (pies en 0,0) ----------
const cuerpo = {
  lupa: (h) => `
    <path d="M-18 -92 L-22 0 M18 -92 L22 0 M-22 0 h-14 M22 0 h14" fill="none" ${K}/>
    <path d="M-40 -170 L-72 -108" ${K}/>
    <rect x="-46" y="-200" width="92" height="120" rx="40" fill="#d8b77a" ${K}/>
    <path d="M-20 -196 L0 -160 L20 -196 M0 -160 V-84" fill="none" stroke="#111" stroke-width="4"/>
    <circle cx="-8" cy="-138" r="4" fill="#111"/><circle cx="-8" cy="-112" r="4" fill="#111"/>
    <path d="M40 -170 L80 -128" ${K}/>
    <!-- LO ÚNICO: la lupa gigante -->
    <path d="M80 -128 L104 -158" stroke="#5a3a1c" stroke-width="12" stroke-linecap="round"/>
    <path d="M80 -128 L104 -158" fill="none" stroke="#111" stroke-width="3"/>
    <circle cx="124" cy="-186" r="36" fill="#bfe7ff" fill-opacity=".75" ${K} stroke-width="7"/>
    <path d="M106 -200 Q112 -212 126 -214" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <g transform="translate(0 -268)">${h}</g>`,
  pompon: (h) => `
    <path d="M-18 -92 L-22 0 M18 -92 L22 0 M-22 0 h-14 M22 0 h14" fill="none" ${K}/>
    <path d="M-40 -170 L-76 -132 M40 -170 L76 -132" ${K}/>
    <rect x="-46" y="-200" width="92" height="120" rx="40" fill="#2ec4b6" ${K}/>
    <!-- LO ÚNICO: bufanda larguísima que siempre flota -->
    <path d="M-40 -205 Q0 -185 40 -205 L40 -186 Q0 -166 -40 -186 Z" fill="#fff" ${K} stroke-width="5"/>
    <path d="M-36 -196 C-90 -230 -130 -170 -190 -210 C-215 -226 -240 -205 -262 -222 L-256 -196 C-236 -180 -212 -202 -186 -186 C-126 -146 -86 -206 -36 -178 Z"
          fill="#fff" ${K} stroke-width="5"/>
    <path d="M-70 -206 L-74 -182 M-110 -200 L-112 -176 M-150 -190 L-150 -166 M-190 -208 L-186 -186 M-226 -212 L-222 -190"
          stroke="#e63946" stroke-width="12"/>
    <path d="M-262 -222 l-14 -6 M-260 -210 l-16 0 M-256 -196 l-14 6" ${K} stroke-width="4"/>
    <g transform="translate(0 -268)">${h}</g>`,
  chispa: (h) => `
    <path d="M-18 -92 L-22 0 M18 -92 L22 0 M-22 0 h-14 M22 0 h14" fill="none" ${K}/>
    <path d="M-40 -170 L-78 -140 M40 -170 L66 -112" ${K}/>
    <rect x="-46" y="-200" width="92" height="120" rx="40" fill="#f77f00" ${K}/>
    <rect x="-22" y="-150" width="44" height="30" rx="6" fill="#ffb347" stroke="#111" stroke-width="4"/>
    <path d="M-10 -150 V-166 M6 -150 L12 -168" stroke="#555" stroke-width="5" stroke-linecap="round"/>
    <!-- LO ÚNICO: antena con bombilla que se enciende con cada idea -->
    <path d="M66 -112 l12 -6 M66 -112 l4 12" ${K} stroke-width="5"/>
    <g transform="translate(0 -268)">${h}</g>`,
};

const pj = [
  { id: 'lupa', nombre: 'A · LUPO  ✔ elegido', rol: 'Detective de cosas raras', yo: 'él', fondo: '#f3e6cf',
    unico: 'Su lupa gigante: por ella vemos los detalles (primer plano de objetos).' },
  { id: 'pompon', nombre: 'B · POMPÓN', rol: 'Viajero curioso', yo: 'él', fondo: '#dff3f1',
    unico: 'Su bufanda eterna: siempre flota, aunque no haya viento.' },
  { id: 'chispa', nombre: 'C · CHISPA', rol: 'Inventora que lo prueba todo', yo: 'ella', fondo: '#fde8d4',
    unico: 'Su antena con bombilla: se enciende cuando se le ocurre algo.' },
];
const caras = [['normal', 'Normal'], ['nervioso', 'Nervioso'], ['sorpresa', 'Sorpresa'], ['picaro', 'Pícaro']];

const W = 1800, FILA = 520;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${FILA * 3 + 90}" font-family="Arial Rounded MT Bold, Nunito, Arial, sans-serif">
<rect width="100%" height="100%" fill="#fafafa"/>
<text x="${W / 2}" y="58" text-anchor="middle" font-size="40" font-weight="900" fill="#111">Paso 1 · Tres personajes candidatos</text>`;
pj.forEach((p, i) => {
  const y0 = 90 + i * FILA;
  svg += `<rect x="20" y="${y0 + 10}" width="${W - 40}" height="${FILA - 20}" rx="28" fill="${p.fondo}" stroke="#111" stroke-width="3"/>`;
  svg += `<text x="60" y="${y0 + 66}" font-size="38" font-weight="900" fill="#111">${p.nombre}</text>`;
  svg += `<text x="60" y="${y0 + 104}" font-size="24" fill="#333">${p.rol}</text>`;
  // cuerpo completo con sombra
  const cx = p.id === 'pompon' ? 380 : 300;
  svg += `<g transform="translate(${cx} ${y0 + 470}) scale(${p.id === 'chispa' ? 0.82 : 0.95})">
    <ellipse cx="0" cy="6" rx="70" ry="12" fill="#000" opacity=".22"/>${cuerpo[p.id](headSVG(p.id, 'normal'))}</g>`;
  // 4 caras
  caras.forEach(([t, etiqueta], j) => {
    const fx = 690 + j * 270, fy = y0 + 250;
    svg += `<rect x="${fx - 120}" y="${fy - 130}" width="240" height="270" rx="20" fill="#fff" stroke="#111" stroke-width="3"/>`;
    svg += `<g transform="translate(${fx} ${fy + 30}) scale(0.82)">${headSVG(p.id, t)}</g>`;
    svg += `<text x="${fx}" y="${fy + 125}" text-anchor="middle" font-size="24" font-weight="700" fill="#111">${etiqueta}</text>`;
  });
  svg += `<text x="580" y="${y0 + 470}" font-size="24" fill="#111"><tspan font-weight="900">Solo ${p.yo}: </tspan>${p.unico}</text>`;
});
svg += '</svg>';

module.exports = { cuerpo, headSVG, cara };
if (require.main === module) (async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: W, height: FILA * 3 + 90 }, deviceScaleFactor: 1 });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await pg.screenshot({ path: path.join(__dirname, 'personajes.png') });
  await b.close();
  require('fs').writeFileSync(path.join(__dirname, 'personajes.svg'), svg);
})();
