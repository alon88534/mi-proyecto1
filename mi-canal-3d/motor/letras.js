// LETRAS: subtítulos dibujados encima del 3D (regla 18 y 19).
//  modo 'palabras': 1-2 palabras a la vez, cambian con la voz (~0,3 s), centradas a 2/3 de la altura.
//  modo 'frases':   la frase entera abajo (subtítulo clásico).
// Usa los tiempos que da voz.py (JSON con "palabras" y "frases").
import * as THREE from 'three';

export async function crearLetras(m, tiempos, { modo = 'palabras', altura = 0.66, tamano = 74, fuente = 'Nunito', maxJuntar = 2 } = {}) {
  // (document.fonts.check no sirve: dice "sí" aunque la letra no exista) -> se carga siempre
  const f = new FontFace(fuente, 'url(/mi-canal-3d/motor/fuentes/Nunito.ttf)', { weight: '200 1000' });
  document.fonts.add(await f.load());
  const { ancho: W, alto: H } = m;
  const escena = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, W, H, 0, -1, 1);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false }));
  plano.position.set(W / 2, H / 2, 0); escena.add(plano);
  m.agregarCapa(escena, cam);

  // Trozos a mostrar
  let trozos;
  if (modo === 'frases') trozos = tiempos.frases.map((f) => ({ t0: f.t0, t1: f.t1, texto: f.texto }));
  else {
    trozos = []; const ps = tiempos.palabras;
    for (let i = 0; i < ps.length; i++) {
      const tr = { t0: ps[i].t0, t1: ps[i].t1, texto: ps[i].texto };
      // junta una segunda palabra si la primera es muy corta (así cada trozo dura ~0,3 s)
      let n = 1;
      while (n < maxJuntar && i + 1 < ps.length && (tr.t1 - tr.t0) < 0.26 && !/[.!?…:]$/.test(tr.texto)) { i++; tr.texto += ' ' + ps[i].texto; tr.t1 = ps[i].t1; n++; }
      trozos.push(tr);
    }
    for (let i = 0; i < trozos.length - 1; i++) trozos[i].t1 = trozos[i + 1].t0; // sin huecos: hay letra siempre
  }
  const limpia = (s) => (modo === 'palabras' ? s.replace(/^[—«"]+|[»"]+$/g, '') : s);

  let actual = null;
  const dibuja = (texto) => {
    g.clearRect(0, 0, W, H);
    if (!texto) return;
    if (modo === 'frases') { // clásico: abajo, sobre banda oscura
      g.font = `700 46px ${fuente}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const lineas = []; let l = '';
      for (const w of texto.split(' ')) { if (g.measureText(l + ' ' + w).width > W * 0.82) { lineas.push(l); l = w; } else l = l ? l + ' ' + w : w; }
      lineas.push(l);
      lineas.forEach((ln, i) => {
        const y = H * 0.88 + (i - (lineas.length - 1) / 2) * 56;
        const wd = g.measureText(ln).width; g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(W / 2 - wd / 2 - 14, y - 30, wd + 28, 60);
        g.fillStyle = '#fff'; g.fillText(ln, W / 2, y);
      });
    } else { // estilo del canal: blanco, grueso, redondeado, borde negro fino, a 2/3
      g.font = `900 ${tamano}px ${fuente}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const y = H * altura;
      g.lineJoin = 'round'; g.lineWidth = tamano * 0.16; g.strokeStyle = '#000';
      g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
      g.strokeText(texto, W / 2, y); g.shadowColor = 'transparent';
      g.fillStyle = '#fff'; g.fillText(texto, W / 2, y);
    }
    tex.needsUpdate = true;
  };
  m.alCuadro((t) => {
    const tr = trozos.find((x) => t >= x.t0 && t < x.t1) || (t >= (trozos.at(-1)?.t0 ?? 0) ? trozos.at(-1) : null);
    const texto = tr ? limpia(tr.texto) : '';
    if (texto !== actual) { actual = texto; dibuja(texto); }
  });
  return { trozos };
}
