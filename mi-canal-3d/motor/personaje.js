// PERSONAJE: cualquier personaje plano (dibujo SVG) dentro del mundo 3D.
// - Siempre mira a la cámara, proyecta sombra en el suelo (regla 12).
// - Acciones por tiempo: cara(), saltar(), caminar(), mirarA(); parpadea y respira solo.
// - encuadre(): da posiciones de cámara listas (entero, medio, cara) para la cámara.
import * as THREE from 'three';
import { curvas, limitar } from './nucleo.js';

async function texturaDeSVG(diseno, cara, px = 1024) {
  const { x, y, w, h } = diseno.caja;
  const alto = Math.round(px * h / w);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${alto}" viewBox="${x} ${y} ${w} ${h}">${diseno.svg(cara)}</svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement('canvas'); c.width = px; c.height = alto;
  c.getContext('2d').drawImage(img, 0, 0, px, alto);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export async function crearPersonaje(motor, diseno, { x = 0, z = 0, alto = 1.7, cara = 'normal', parpadear = true } = {}) {
  const { scene, camera } = motor;
  const texturas = {};
  for (const c of diseno.caras) texturas[c] = await texturaDeSVG(diseno, c);

  const { x: bx, w, h } = diseno.caja;
  const ancho = alto * w / h;
  const geo = new THREE.PlaneGeometry(ancho, alto);
  geo.translate(ancho * (w / 2 + bx) / w, alto / 2 - alto * (h + diseno.caja.y) / h, 0); // pies en el origen
  const material = new THREE.MeshBasicMaterial({ map: texturas[cara], alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false });
  const sombraMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: texturas[cara], alphaTest: 0.5 });
  const plano = new THREE.Mesh(geo, material);
  plano.customDepthMaterial = sombraMat;
  plano.castShadow = true;
  const grupo = new THREE.Group(); grupo.add(plano); scene.add(grupo);

  const acc = { caras: [{ en: -Infinity, cara }], saltos: [], caminatas: [], miradas: [{ en: -Infinity, lado: 1 }], quietos: [], hablas: [] };
  const ultimo = (lista, t) => lista.filter((a) => a.en <= t).at(-1);

  const p = {
    nombre: diseno.nombre, grupo, plano, alto,
    posicion: new THREE.Vector3(x, 0, z),
    /** Cambia de cara en el segundo `en`. */
    cara(nombre, en) { acc.caras.push({ en, cara: nombre }); acc.caras.sort((a, b) => a.en - b.en); return p; },
    /** Saltito de sorpresa (dura 0,45 s). */
    saltar(en, altura = 0.22) { acc.saltos.push({ en, altura }); return p; },
    /** Camina de donde esté a [x, z] entre `de` y `a`. */
    caminar(de, a, hasta) { acc.caminatas.push({ de, a, hasta }); acc.caminatas.sort((m, n) => m.de - n.de); return p; },
    /** Mira hacia la derecha (1) o la izquierda (-1) de la pantalla. */
    mirarA(lado, en) { acc.miradas.push({ en, lado }); acc.miradas.sort((a, b) => a.en - b.en); return p; },
    /** Mueve la boca entre `de` y `a` (usa la cara '<actual>_habla' si existe, si no 'habla'). */
    hablar(de, a) { acc.hablas.push([de, a]); return p; },
    /** Deja de girar hacia la cámara entre `de` y `a` (mira de frente, +z). Útil para entrar volando por la lupa. */
    quieto(de, a) { acc.quietos.push([de, a]); return p; },
    /** Dónde está en el segundo t (sin dibujar). */
    dondeEsta(t) {
      let pos = new THREE.Vector3(x, 0, z);
      for (const c of acc.caminatas) {
        const fin = new THREE.Vector3(c.hasta[0], 0, c.hasta[1]);
        if (t >= c.a) pos = fin;
        else if (t > c.de) { pos.lerp(fin, curvas.suave((t - c.de) / (c.a - c.de))); break; }
        else break;
      }
      return pos;
    },
    /** Punto del mundo de una parte del dibujo (p. ej. 'lupa'), suponiendo que mira de frente (+z). */
    puntoDe(parte, t = 0) {
      const [sx, sy] = diseno.partes[parte]; const k = alto / h;
      return p.dondeEsta(t).add(new THREE.Vector3(sx * k, -sy * k, 0)).toArray();
    },
    /** Posición de cámara para encuadrarlo: plano 'entero' | 'medio' | 'cara'. lado: -1..1 (desde dónde). */
    encuadre(t, plano = 'medio', { lado = 0.25, altura = 0 } = {}) { // lado en radianes, 0 = de frente
      const pos = p.dondeEsta(t);
      const tipo = { entero: [3.2, 0.5], medio: [1.9, 0.68], cara: [1.05, diseno.cabeza] }[plano];
      const centro = plano === 'cara' ? 0 : ancho * (w / 2 + bx) / w; // centro del dibujo (la lupa sobresale a la derecha)
      const mira = pos.clone().add(new THREE.Vector3(centro, alto * tipo[1], 0));
      const dir = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), lado);
      const cam = mira.clone().add(dir.multiplyScalar(tipo[0])).add(new THREE.Vector3(0, altura + 0.05, 0));
      return { pos: cam.toArray(), mira: mira.toArray() };
    },
  };

  motor.alCuadro((t) => {
    // posición + paso al caminar
    const pos = p.dondeEsta(t);
    const caminando = acc.caminatas.some((c) => t > c.de && t < c.a);
    let y = caminando ? Math.abs(Math.sin(t * 9)) * 0.05 : 0;
    let sx = 1, sy = 1 + Math.sin(t * 2 * Math.PI * 0.7) * 0.012; // respira
    for (const s of acc.saltos) {
      const d = t - s.en;
      if (d >= -0.08 && d < 0) { sy *= 0.9; sx *= 1.06; } // se agacha
      else if (d >= 0 && d < 0.45) { const u = d / 0.45; y += Math.sin(Math.PI * u) * s.altura; sy *= 1 + 0.08 * Math.sin(Math.PI * u); sx *= 1 - 0.04 * Math.sin(Math.PI * u); }
      else if (d >= 0.45 && d < 0.55) { sy *= 0.93; sx *= 1.04; } // aterriza
    }
    grupo.position.set(pos.x, y, pos.z);
    if (acc.quietos.some(([de, a]) => t >= de && t < a)) grupo.rotation.set(0, 0, 0);
    else grupo.lookAt(camera.position.x, y, camera.position.z);
    plano.scale.set(sx * ultimo(acc.miradas, t).lado, sy, 1);
    // cara (+ parpadeo automático cada ~3 s cuando está normal)
    let c = ultimo(acc.caras, t).cara;
    if (parpadear && c === 'normal' && (t % 3.1) > 2.98 && texturas.parpadeo) c = 'parpadeo';
    if (acc.hablas.some(([de, a]) => t >= de && t < a) && Math.floor(t * 9) % 2 === 0) {
      c = texturas[c + '_habla'] ? c + '_habla' : (c === 'normal' && texturas.habla ? 'habla' : c);
    }
    if (material.map !== texturas[c]) { material.map = texturas[c]; sombraMat.map = texturas[c]; material.needsUpdate = sombraMat.needsUpdate = true; }
  });
  return p;
}
