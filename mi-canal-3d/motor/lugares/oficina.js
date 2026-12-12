// LUGAR: la oficina de noche de Lupo (azul noche + ámbar).
// Solo construye objetos. Las luces van aparte (luz.js) y usan las "anclas" que da este archivo.
// Devuelve: rincones (posiciones de cámara con nombre), anclas (dónde van las luces) y controles (persianas).
import * as THREE from 'three';
import { tablas } from '../utiles.js';

export function construirOficina(m, { titular = ['EL DIARIO', '¿QUIÉN SE', 'LLEVÓ LA', 'LUNA?'], fotos = ['?', '13', '¡!', 'X', '★'] } = {}) {
  const { scene, mat, lienzo, caja, cil, add, cartel, azar } = m;
  const rnd = azar(42);
  scene.background = new THREE.Color(0x0b1020);

  // ---------- Suelo, paredes, techo ----------
  const madera = tablas('#5a3a22', '#4c311c', 10); madera.wrapS = madera.wrapT = THREE.RepeatWrapping; madera.repeat.set(2, 3);
  const suelo = add(new THREE.Mesh(new THREE.PlaneGeometry(4, 6), mat(0xffffff, { map: madera, roughness: 0.55 })), 0, 0, 0.5, false);
  suelo.rotation.x = -Math.PI / 2;
  const papel = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#26365c'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d4070'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 14, h); });
  papel.wrapS = papel.wrapT = THREE.RepeatWrapping; papel.repeat.set(4, 2);
  const pared = mat(0xffffff, { map: papel });
  const ladrillo = mat(0x3a2a33, { roughness: 0.95 });
  // Pared del fondo (z = -2.5) con hueco de puerta y de ventana. Por fuera, ladrillo oscuro.
  const trozosFondo = [[0.2, 3.2, -1.9, 1.6], [0.7, 3.2, -0.65, 1.6], [0.6, 3.2, 1.7, 1.6], [1.7, 1.0, 0.55, 0.5], [1.7, 0.6, 0.55, 2.9], [0.8, 1.1, -1.4, 2.65]];
  for (const [w, h, x, y] of trozosFondo) { caja(w, h, 0.1, pared, x, y, -2.47); caja(w, h, 0.1, ladrillo, x, y, -2.57); }
  caja(0.1, 3.2, 6, pared, -2.0, 1.6, 0.5);
  caja(4, 0.1, 6, mat(0x1a2440), 0, 3.2, 0.5);
  caja(4, 0.18, 0.06, mat(0x2a1a0e), 0, 0.09, -2.4);

  // ---------- Puerta ----------
  caja(0.8, 2.1, 0.06, mat(0x6b3f1f, { roughness: 0.5 }), -1.4, 1.05, -2.48);
  cartel(['LUPO', 'CASOS', 'RAROS'], 0.6, 0.8, { fondo: '#d9e4ea', borde: null, fuente: 'bold 110px Georgia' }).position.set(-1.4, 1.5, -2.44);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.035), mat(0xc9a227, { metalness: 1, roughness: 0.3 })), -1.1, 1.0, -2.42);

  // ---------- Ventana, persianas y ciudad ----------
  const marco = mat(0x3a2414);
  caja(1.8, 0.08, 0.3, marco, 0.55, 1.0, -2.5); caja(1.8, 0.08, 0.3, marco, 0.55, 2.6, -2.5);
  const lamas = [];
  for (let i = 0; i < 15; i++) { const s = caja(1.68, 0.02, 0.09, mat(0xd8c9a8), 0.55, 1.08 + i * 0.105, -2.42); s.rotation.x = 0.55; lamas.push(s); }
  const cielo = lienzo(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060a1c'); gr.addColorStop(1, '#2a3f7a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = '#fff'; g.fillRect(rnd() * w, rnd() * h * 0.6, 1.5, 1.5); } });
  const fondoCielo = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ map: cielo })); fondoCielo.position.set(0, 4, -16); scene.add(fondoCielo);
  const luna = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 16), new THREE.MeshBasicMaterial({ color: 0xfff4d0 })); luna.position.set(2.2, 4.0, -15); scene.add(luna);
  for (let i = 0; i < 12; i++) {
    const t = lienzo(128, 256, (g, w, h) => { g.fillStyle = '#121a33'; g.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 22) for (let x = 8; x < w; x += 22) { g.fillStyle = rnd() < 0.35 ? '#ffcf6b' : '#1c2647'; g.fillRect(x, y, 12, 14); } });
    const hgt = 3 + rnd() * 5;
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.4, hgt, 1.4), new THREE.MeshBasicMaterial({ map: t, color: 0xaaaaaa }));
    b.position.set(-6 + i * 1.2, hgt / 2 - 1.5, -8 - (i % 3) * 1.6); scene.add(b);
  }

  // ---------- Escritorio y lo que hay encima ----------
  const madOscura = mat(0x5b341a, { roughness: 0.45 });
  const oro = mat(0xc9a227, { metalness: 1, roughness: 0.3 });
  caja(1.6, 0.08, 0.8, madOscura, 0.5, 0.78, -1.5);
  caja(0.45, 0.74, 0.75, madOscura, -0.05, 0.37, -1.5); caja(0.45, 0.74, 0.75, madOscura, 1.05, 0.37, -1.5);
  for (let i = 0; i < 3; i++) { caja(0.38, 0.18, 0.02, mat(0x3a210f), -0.05, 0.6 - i * 0.22, -1.11); cil(0.02, 0.02, 0.02, oro, -0.05, 0.6 - i * 0.22, -1.09).rotation.x = Math.PI / 2; }
  caja(0.55, 0.06, 0.5, mat(0x7a1f1f), 0.5, 0.5, -2.05); caja(0.55, 0.7, 0.08, mat(0x7a1f1f), 0.5, 0.85, -2.28);
  // Lámpara verde de banquero (la luz la pone luz.js)
  cil(0.12, 0.14, 0.03, oro, 1.0, 0.835, -1.65); cil(0.015, 0.015, 0.35, oro, 1.0, 1.0, -1.65);
  const pantalla = cil(0.06, 0.2, 0.14, mat(0x1d6b3a, { roughness: 0.3, emissive: 0x0a2a14 }), 0.92, 1.17, -1.6); pantalla.rotation.z = 0.3;
  const bombilla = new THREE.Mesh(new THREE.SphereGeometry(0.05), new THREE.MeshBasicMaterial({ color: 0xfff0b0 })); bombilla.position.set(0.9, 1.1, -1.58); scene.add(bombilla);
  for (let i = 0; i < 4; i++) { const p = caja(0.3, 0.005, 0.4, mat(0xf2ead8), 0.35 + i * 0.03, 0.825 + i * 0.006, -1.45 + i * 0.02); p.rotation.y = i * 0.15 - 0.2; }
  caja(0.32, 0.02, 0.42, mat(0xc8a165), 0.05, 0.83, -1.4).rotation.y = 0.25;
  cil(0.05, 0.045, 0.11, mat(0xeeeeee), 0.7, 0.875, -1.25);
  const periodico = cartel(titular, 0.34, 0.26, { fondo: '#ece4cf', fuente: 'bold 100px Georgia', borde: '#555' });
  periodico.rotation.x = -Math.PI / 2; periodico.rotation.z = -0.2; periodico.position.set(0.15, 0.85, -1.62);

  // ---------- Tablero de corcho con fotos e hilos rojos ----------
  caja(0.05, 1.0, 1.5, mat(0xb98a55, { roughness: 0.95 }), -1.94, 1.75, -0.9);
  caja(0.06, 1.06, 1.56, mat(0x3a2414), -1.96, 1.75, -0.9);
  const sitios = [[1.95, -1.45], [2.05, -0.75], [1.5, -1.1], [1.45, -0.35], [1.95, -0.2]];
  sitios.forEach(([y, z], i) => {
    const f = cartel([fotos[i] ?? '?'], 0.26, 0.2, { fondo: ['#f1f1f1', '#ffe9a8', '#f1f1f1', '#d8f0ff', '#f1f1f1'][i], fuente: 'bold 200px Arial', borde: '#222' });
    f.rotation.y = Math.PI / 2; f.rotation.x = i % 2 ? 0.08 : -0.08; f.position.set(-1.9, y, z);
    cil(0.02, 0.02, 0.02, mat(0xd62828), -1.88, y + 0.08, z).rotation.z = Math.PI / 2;
  });
  for (let i = 0; i < sitios.length - 1; i++) {
    const a = new THREE.Vector3(-1.87, sitios[i][0] + 0.08, sitios[i][1]), b = new THREE.Vector3(-1.87, sitios[i + 1][0] + 0.08, sitios[i + 1][1]);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, 0.006), mat(0xd62828)));
  }

  // ---------- Archivador y ventilador ----------
  caja(0.55, 1.3, 0.55, mat(0x5d6b73, { metalness: 0.6, roughness: 0.4 }), 1.62, 0.65, -2.1);
  for (let i = 0; i < 3; i++) caja(0.45, 0.35, 0.02, mat(0x4b575e, { metalness: 0.6, roughness: 0.4 }), 1.62, 0.25 + i * 0.4, -1.82);
  cil(0.02, 0.02, 0.4, mat(0x222222), 0.3, 3.0, 0.4); cil(0.12, 0.12, 0.08, oro, 0.3, 2.78, 0.4);
  const aspas = new THREE.Group(); aspas.position.set(0.3, 2.76, 0.4); scene.add(aspas);
  for (let i = 0; i < 4; i++) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.015, 0.1), madOscura); a.geometry.translate(0.28, 0, 0); a.rotation.y = i * Math.PI / 2; a.castShadow = true; aspas.add(a); }

  // Animaciones propias del lugar
  let apertura = () => 0;
  m.alCuadro((t) => {
    aspas.rotation.y = t * 1.6; // el ventilador gira siempre
    const f = apertura(t);
    for (const l of lamas) l.rotation.x = 0.55 * (1 - f);
  });

  return {
    nombre: 'Oficina de noche',
    // Rincones: posición de cámara (pos) y punto al que mira (mira).
    rincones: {
      general: { pos: [0.45, 1.3, 5.0], mira: [0.1, 1.25, -1.2] },
      escritorio: { pos: [0.75, 1.45, 0.1], mira: [0.45, 0.85, -1.6] },
      periodico: { pos: [0.18, 1.32, -1.22], mira: [0.15, 0.84, -1.62] },
      lampara: { pos: [0.55, 1.2, -0.75], mira: [0.92, 1.08, -1.6] },
      tablero: { pos: [-0.55, 1.75, -0.55], mira: [-1.95, 1.75, -0.95] },
      puerta: { pos: [-1.05, 1.45, -0.6], mira: [-1.4, 1.45, -2.5] },
      ventana: { pos: [0.55, 1.75, 0.6], mira: [0.55, 1.8, -2.5] },
      ventanaFuera: { pos: [0.55, 2.0, -6.0], mira: [0.55, 1.75, -2.5] },
      techo: { pos: [0.3, 1.6, 2.0], mira: [0.3, 2.8, 0.4] },
    },
    // Anclas para luz.js
    anclas: {
      ventana: { pos: [1.4, 4.2, -6], objetivo: [-0.2, 0, 0.8] },
      lampara: { pos: [0.88, 1.05, -1.55], bombilla },
      relleno: { pos: [-1.2, 2.4, 1.2] },
    },
    /** Abre las persianas según una función del tiempo: 0 = entornadas (como siempre), 1 = abiertas del todo. */
    persianas(fn) { apertura = fn; },
    periodico,
  };
}
