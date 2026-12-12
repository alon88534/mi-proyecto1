// NÚCLEO: crea el mundo 3D vertical (9:16) y el reloj.
// Todo se dibuja con pintar(t): dado un segundo t, cada pieza se coloca sola.
// Así se puede saltar a cualquier momento y grabar cuadro a cuadro.
import * as THREE from 'three';
import { herramientas } from './utiles.js';

export function crearMotor({ ancho = 1080, alto = 1920, contenedor = document.body, exposicion = 1 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(ancho, alto);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposicion;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cssText = 'height:100vh;width:auto;display:block;margin:auto';
  contenedor.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, ancho / alto, 0.02, 200);
  const tareas = [], capas = [];

  const motor = {
    THREE, renderer, scene, camera, ancho, alto,
    /** Registra algo que se actualiza en cada cuadro: fn(t). */
    alCuadro(fn) { tareas.push(fn); },
    /** Coloca todo en el segundo t y dibuja. */
    pintar(t) {
      for (const f of tareas) f(t);
      renderer.autoClear = true; renderer.render(scene, camera);
      renderer.autoClear = false; for (const c of capas) renderer.render(c.scene, c.camera); // capas encima (subtítulos)
    },
    /** Añade una capa que se dibuja encima del 3D (p. ej. subtítulos). */
    agregarCapa(sc, cam) { capas.push({ scene: sc, camera: cam }); },
    /** Reproduce en tiempo real en el navegador (para mirar, no para grabar). */
    reproducir(duracion = Infinity) {
      const inicio = performance.now();
      const paso = () => { const t = (performance.now() - inicio) / 1000; motor.pintar(t % duracion); requestAnimationFrame(paso); };
      paso();
    },
  };
  Object.assign(motor, herramientas(scene));
  return motor;
}

// Curvas de movimiento compartidas por cámara y personaje.
export const curvas = {
  lineal: (u) => u,
  suave: (u) => u * u * (3 - 2 * u),
  frenada: (u) => 1 - Math.pow(1 - u, 3),
  arranque: (u) => u * u * u,
};
export const limitar = (u) => Math.min(1, Math.max(0, u));
