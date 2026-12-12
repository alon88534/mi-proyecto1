// CÁMARA: tomas por tiempo. Cada toma va de un sitio a otro con una curva.
//  - Siempre se mueve un poco ("respira"), regla 7.
//  - `por`: puntos de paso, para entrar volando por una ventana o una pared (regla 8).
//  - Ayudas para planos: acercar, alejar, deslizar (regla 9).
// Un "sitio" es { pos:[x,y,z], mira:[x,y,z] } o el nombre de un rincón del lugar.
import * as THREE from 'three';
import { curvas, limitar } from './nucleo.js';

const V = (a) => new THREE.Vector3(...a);
let rinconesActivos = {}; // los del lugar de la última cámara creada: así las ayudas aceptan nombres
const S = (s) => (typeof s === 'string' ? rinconesActivos[s] : s);

/** Acerca la cámara hacia lo que mira (f = 0.3 recorre el 30 % de la distancia). */
export function acercar(s, f = 0.3) { s = S(s); const p = V(s.pos).lerp(V(s.mira), f); return { pos: p.toArray(), mira: s.mira }; }
/** Aleja la cámara (f = 0.3 = un 30 % más lejos). */
export function alejar(s, f = 0.3) { s = S(s); const p = V(s.pos).add(V(s.pos).sub(V(s.mira)).multiplyScalar(f)); return { pos: p.toArray(), mira: s.mira }; }
/** Desliza de lado (metros; positivo = derecha de la pantalla). */
export function deslizar(s, d = 0.4) { s = S(s);
  const dir = V(s.mira).sub(V(s.pos)).normalize();
  const der = dir.clone().cross(new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(d);
  return { pos: V(s.pos).add(der).toArray(), mira: V(s.mira).add(der).toArray() };
}
/** Sube o baja (metros). */
export function subir(s, d = 0.3) { s = S(s); return { pos: [s.pos[0], s.pos[1] + d, s.pos[2]], mira: [s.mira[0], s.mira[1] + d, s.mira[2]] }; }

export function crearCamara(m, rincones = {}) {
  const { camera } = m;
  const tomas = [];
  rinconesActivos = rincones;
  const sitio = S;

  const cam = {
    tomas,
    /**
     * Añade una toma.
     * de, a: segundos. desde, hasta: sitios. por: sitios de paso (vuelo).
     * curva: 'suave' | 'lineal' | 'frenada' | 'arranque'. respira: cuánto tiembla (0 = nada).
     * fov: ángulo de visión (52 normal; menos = más zoom).
     */
    toma({ de, a, desde, hasta = desde, por = [], curva = 'suave', respira = 1, fov = 52, fovFinal = fov }) {
      const ps = [desde, ...por, hasta].map(sitio);
      const ruta = ps.length > 2 ? new THREE.CatmullRomCurve3(ps.map((s) => V(s.pos)), false, 'centripetal') : null;
      const rutaMira = ps.length > 2 ? new THREE.CatmullRomCurve3(ps.map((s) => V(s.mira)), false, 'centripetal') : null;
      tomas.push({ de, a, ps, ruta, rutaMira, curva: curvas[curva], respira, fov, fovFinal });
      tomas.sort((x, y) => x.de - y.de);
      return cam;
    },
    /** Lista de cortes (para comprobar ritmo: una novedad cada 1-2 s, regla 6). */
    cortes() { return tomas.map((t) => t.de); },
  };

  m.alCuadro((t) => {
    const tm = tomas.filter((x) => x.de <= t).at(-1) || tomas[0];
    if (!tm) return;
    const u = tm.curva(limitar((t - tm.de) / (tm.a - tm.de)));
    let pos, mira;
    if (tm.ruta) { pos = tm.ruta.getPoint(u); mira = tm.rutaMira.getPoint(u); }
    else { pos = V(tm.ps[0].pos).lerp(V(tm.ps[1].pos), u); mira = V(tm.ps[0].mira).lerp(V(tm.ps[1].mira), u); }
    // respiración: un vaivén lento y pequeño, para que nunca quede del todo quieta
    const r = 0.012 * tm.respira;
    pos.x += Math.sin(t * 0.9) * r; pos.y += Math.sin(t * 1.3 + 1) * r * 0.7;
    mira.x += Math.sin(t * 0.7 + 2) * r * 0.5;
    camera.position.copy(pos);
    camera.lookAt(mira);
    camera.fov = tm.fov + (tm.fovFinal - tm.fov) * u; camera.updateProjectionMatrix();
  });
  return cam;
}
