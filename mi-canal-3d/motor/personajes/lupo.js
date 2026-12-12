// DISEÑO DE LUPO: el dibujo plano (SVG) con cada una de sus caras.
// Mismo dibujo que en el paso 1 (paso1_personajes/dibujar.js).
const K = 'stroke="#111" stroke-linejoin="round" stroke-linecap="round"';
const K6 = K + ' stroke-width="6"';

const caras = {
  normal: `
    <circle cx="-22" cy="0" r="7" fill="#111"/><circle cx="22" cy="0" r="7" fill="#111"/>
    <path d="M-14 30 Q0 40 14 30" fill="none" ${K} stroke-width="5"/>`,
  parpadeo: `
    <path d="M-30 0 H-14 M14 0 H30" ${K} stroke-width="5"/>
    <path d="M-14 30 Q0 40 14 30" fill="none" ${K} stroke-width="5"/>`,
  nervioso: `
    <path d="M-36 -22 L-12 -14 M36 -22 L12 -14" ${K} stroke-width="5"/>
    <circle cx="-22" cy="0" r="5" fill="#111"/><circle cx="22" cy="0" r="5" fill="#111"/>
    <rect x="-26" y="20" width="52" height="22" rx="6" fill="#fff" ${K} stroke-width="4"/>
    <path d="M-26 31 H26 M-13 20 V42 M0 20 V42 M13 20 V42" stroke="#111" stroke-width="3"/>
    <path d="M58 -40 Q50 -24 58 -18 Q66 -24 58 -40 Z" fill="#7cc8ff" stroke="#111" stroke-width="3"/>`,
  habla: `
    <circle cx="-22" cy="0" r="7" fill="#111"/><circle cx="22" cy="0" r="7" fill="#111"/>
    <ellipse cx="0" cy="32" rx="12" ry="10" fill="#111"/>`,
  sorpresa_habla: `
    <circle cx="-24" cy="-4" r="17" fill="#fff" ${K} stroke-width="4"/><circle cx="-24" cy="-2" r="6" fill="#111"/>
    <circle cx="24" cy="-4" r="17" fill="#fff" ${K} stroke-width="4"/><circle cx="24" cy="-2" r="6" fill="#111"/>
    <ellipse cx="0" cy="34" rx="16" ry="20" fill="#111"/>`,
  sorpresa: `
    <circle cx="-24" cy="-4" r="17" fill="#fff" ${K} stroke-width="4"/><circle cx="-24" cy="-2" r="6" fill="#111"/>
    <circle cx="24" cy="-4" r="17" fill="#fff" ${K} stroke-width="4"/><circle cx="24" cy="-2" r="6" fill="#111"/>
    <ellipse cx="0" cy="36" rx="11" ry="14" fill="#111"/>`,
  picaro: `
    <path d="M-34 -2 Q-22 -10 -10 -2" fill="none" ${K} stroke-width="5"/>
    <circle cx="22" cy="0" r="7" fill="#111"/>
    <path d="M-34 18 Q0 58 34 18 Z" fill="#fff" ${K} stroke-width="4"/>
    <path d="M-30 25 H30 M-17 18 V40 M-6 18 V46 M6 18 V46 M17 18 V40" stroke="#111" stroke-width="3"/>`,
};

const sombrero = `
  <path d="M-50 -48 C-50 -120 50 -120 50 -48 Z" fill="#6b4a2b" ${K6}/>
  <rect x="-50" y="-66" width="100" height="16" fill="#2b1d10" stroke="#111" stroke-width="4"/>
  <ellipse cx="0" cy="-48" rx="98" ry="15" fill="#7d5733" ${K6}/>`;

function cuerpo(cara) {
  return `
  <path d="M-18 -92 L-22 0 M18 -92 L22 0 M-22 0 h-14 M22 0 h14" fill="none" ${K6}/>
  <path d="M-40 -170 L-72 -108" ${K6}/>
  <rect x="-46" y="-200" width="92" height="120" rx="40" fill="#d8b77a" ${K6}/>
  <path d="M-20 -196 L0 -160 L20 -196 M0 -160 V-84" fill="none" stroke="#111" stroke-width="4"/>
  <circle cx="-8" cy="-138" r="4" fill="#111"/><circle cx="-8" cy="-112" r="4" fill="#111"/>
  <path d="M40 -170 L80 -128" ${K6}/>
  <path d="M80 -128 L104 -158" stroke="#5a3a1c" stroke-width="12" stroke-linecap="round"/>
  <path d="M80 -128 L104 -158" fill="none" stroke="#111" stroke-width="3"/>
  <circle cx="124" cy="-186" r="36" fill="#bfe7ff" fill-opacity=".75" ${K} stroke-width="7"/>
  <path d="M106 -200 Q112 -212 126 -214" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
  <g transform="translate(0 -268)"><circle cx="0" cy="0" r="70" fill="#fff" ${K} stroke-width="7"/>${caras[cara]}${sombrero}</g>`;
}

export const lupo = {
  nombre: 'Lupo',
  caras: Object.keys(caras),
  // Recuadro del dibujo: x, y, ancho, alto. Los pies están en (0, 0).
  caja: { x: -90, y: -360, w: 260, h: 370 },
  // Dónde está la cabeza (para los encuadres de cámara), en fracción de la altura.
  cabeza: 0.76,
  // Puntos del dibujo (coordenadas del SVG) para que la cámara pueda ir a ellos.
  partes: { lupa: [124, -186], cara: [0, -268] },
  svg: (cara) => cuerpo(cara),
};
