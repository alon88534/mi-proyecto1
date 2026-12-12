// DISEÑO DEL PORTERO: gorra de plato azul con banda dorada y uniforme burdeos.
// Lo único suyo: un llavero enorme que lleva colgando.
const K = 'stroke="#111" stroke-linejoin="round" stroke-linecap="round"';
const K6 = K + ' stroke-width="6"';

const ojos = '<circle cx="-22" cy="0" r="7" fill="#111"/><circle cx="22" cy="0" r="7" fill="#111"/>';
const sudor = '<path d="M-58 -36 Q-66 -20 -58 -14 Q-50 -20 -58 -36 Z" fill="#7cc8ff" stroke="#111" stroke-width="3"/>';
const cejasPreocupado = `<path d="M-36 -18 L-12 -24 M36 -18 L12 -24" ${K} stroke-width="5"/>`;
const caras = {
  normal: `${ojos}<path d="M-14 30 Q0 40 14 30" fill="none" ${K} stroke-width="5"/>`,
  parpadeo: `<path d="M-30 0 H-14 M14 0 H30" ${K} stroke-width="5"/><path d="M-14 30 Q0 40 14 30" fill="none" ${K} stroke-width="5"/>`,
  habla: `${ojos}<ellipse cx="0" cy="32" rx="12" ry="10" fill="#111"/>`,
  nervioso: `${cejasPreocupado}<circle cx="-22" cy="2" r="5" fill="#111"/><circle cx="22" cy="2" r="5" fill="#111"/>
    <rect x="-26" y="22" width="52" height="20" rx="6" fill="#fff" ${K} stroke-width="4"/>
    <path d="M-26 32 H26 M-13 22 V42 M0 22 V42 M13 22 V42" stroke="#111" stroke-width="3"/>${sudor}`,
  nervioso_habla: `${cejasPreocupado}<circle cx="-22" cy="2" r="5" fill="#111"/><circle cx="22" cy="2" r="5" fill="#111"/>
    <path d="M-24 22 Q0 58 24 22 Z" fill="#111" ${K} stroke-width="4"/><path d="M-20 25 H20" stroke="#fff" stroke-width="5"/>${sudor}`,
  sorpresa: `<circle cx="-24" cy="-4" r="17" fill="#fff" ${K} stroke-width="4"/><circle cx="-24" cy="-2" r="6" fill="#111"/>
    <circle cx="24" cy="-4" r="17" fill="#fff" ${K} stroke-width="4"/><circle cx="24" cy="-2" r="6" fill="#111"/>
    <ellipse cx="0" cy="36" rx="11" ry="14" fill="#111"/>`,
};

const gorra = `
  <path d="M-58 -40 L-74 -86 Q0 -112 74 -86 L58 -40 Z" fill="#1f2f5c" ${K6}/>
  <rect x="-58" y="-56" width="116" height="16" fill="#d4af37" stroke="#111" stroke-width="4"/>
  <path d="M-62 -40 Q0 -20 62 -40 Q30 -32 0 -32 Q-30 -32 -62 -40 Z" fill="#111" ${K} stroke-width="5"/>
  <circle cx="0" cy="-72" r="9" fill="#d4af37" stroke="#111" stroke-width="3"/>`;

function cuerpo(cara) {
  return `
  <path d="M-18 -92 L-22 0 M18 -92 L22 0 M-22 0 h-14 M22 0 h14" fill="none" ${K6}/>
  <path d="M40 -170 L76 -128" ${K6}/>
  <rect x="-48" y="-200" width="96" height="122" rx="40" fill="#8c1c2b" ${K6}/>
  <path d="M-22 -198 L0 -176 L22 -198" fill="#f4f1ea" stroke="#111" stroke-width="4"/>
  ${[-160, -136, -112].map((y) => `<circle cx="-12" cy="${y}" r="5" fill="#d4af37" stroke="#111" stroke-width="2"/><circle cx="12" cy="${y}" r="5" fill="#d4af37" stroke="#111" stroke-width="2"/>`).join('')}
  <path d="M-46 -96 H46" stroke="#111" stroke-width="5"/>
  <!-- LO ÚNICO: el llavero enorme -->
  <path d="M-40 -170 L-70 -120" ${K6}/>
  <circle cx="-74" cy="-104" r="18" fill="none" stroke="#c9a227" stroke-width="7"/>
  <circle cx="-74" cy="-104" r="18" fill="none" stroke="#111" stroke-width="2"/>
  <g stroke="#111" stroke-width="2.5" fill="#d9b84a">
    <path d="M-86 -92 l-10 34 h8 l2 -6 h5 l2 -6 h-5 l4 -20 z"/><circle cx="-87" cy="-90" r="6"/>
    <path d="M-72 -86 l-2 36 h8 v-6 h5 v-6 h-5 l1 -24 z"/><circle cx="-72" cy="-86" r="6"/>
    <path d="M-60 -90 l8 32 h8 l-2 -6 h5 l-2 -6 h-5 l-6 -22 z"/><circle cx="-60" cy="-90" r="6"/>
  </g>
  <g transform="translate(0 -268)"><circle cx="0" cy="0" r="70" fill="#fff" ${K} stroke-width="7"/>${caras[cara]}${gorra}</g>`;
}

export const portero = {
  nombre: 'Portero',
  caras: Object.keys(caras),
  caja: { x: -110, y: -380, w: 220, h: 390 },
  cabeza: 0.73,
  partes: { cara: [0, -268], llaves: [-74, -90] },
  svg: (cara) => cuerpo(cara),
};
