// LUGAR: el edificio de Lupo (azul noche fuera + ámbar dentro). Un solo mundo continuo:
//   calle y fachada (z > 0) → puerta de cristal → portería (z de 0 a -9) → ascensor (z de -9 a -11).
// La cámara puede ir de un sitio a otro volando, sin cortes.
// Devuelve rincones (cámara), anclas (luces), sitios (dónde poner personajes) y controles.
import * as THREE from 'three';

export function construirEdificio(m, { plantas = 15, plantaMisterio = 13 } = {}) {
  const { scene, mat, lienzo, caja, cil, add, cartel, azar } = m;
  const rnd = azar(13);
  scene.background = new THREE.Color(0x070b1a);
  scene.fog = new THREE.Fog(0x0b1230, 30, 90);
  const oro = mat(0xc9a227, { metalness: 1, roughness: 0.28 });
  const H0 = 4.5, HP = 3, ANCHO = 10; // altura del bajo, de cada planta y ancho de la fachada

  // ================= CALLE =================
  const asfalto = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#1b1d24'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); } });
  asfalto.wrapS = asfalto.wrapT = THREE.RepeatWrapping; asfalto.repeat.set(10, 4);
  const calle = add(new THREE.Mesh(new THREE.PlaneGeometry(80, 30), mat(0xffffff, { map: asfalto, roughness: 0.35, metalness: 0.2 })), 0, -0.02, 15, false);
  calle.rotation.x = -Math.PI / 2;
  const baldosa = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#5b5f6b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3d4049'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  baldosa.wrapS = baldosa.wrapT = THREE.RepeatWrapping; baldosa.repeat.set(20, 1.5);
  caja(80, 0.15, 3.5, mat(0xffffff, { map: baldosa, roughness: 0.6 }), 0, 0.07, 1.75);
  // líneas de la carretera
  for (let i = -8; i < 8; i++) caja(1.6, 0.01, 0.15, mat(0xe8d36a, { roughness: 0.5 }), i * 3.2, 0.0, 8);

  // ================= FACHADA =================
  const alto = H0 + plantas * HP;
  const filas = plantas, cols = 5;
  const encendidas = (k) => (k === plantaMisterio ? 1 : rnd() < 0.18 ? 1 : 0);
  const estado = []; for (let k = 1; k <= filas; k++) { const fila = []; for (let c = 0; c < cols; c++) fila.push(k === plantaMisterio ? 1 : encendidas(k)); estado.push(fila); }
  const px = 512, pyPorPlanta = 96;
  const dibujaFachada = (g, emisivo) => {
    g.fillStyle = emisivo ? '#000' : '#6e4a3a'; g.fillRect(0, 0, px, filas * pyPorPlanta);
    if (!emisivo) { // ladrillo
      for (let y = 0; y < filas * pyPorPlanta; y += 8) for (let x = (y / 8) % 2 ? 0 : 12; x < px; x += 24) { g.fillStyle = `rgba(0,0,0,${0.08 + rnd() * 0.12})`; g.fillRect(x, y, 22, 6); }
    }
    for (let k = 0; k < filas; k++) {
      const y0 = (filas - 1 - k) * pyPorPlanta; // la planta 1 abajo
      for (let c = 0; c < cols; c++) {
        const x0 = 26 + c * 96, on = estado[k][c];
        if (emisivo) { g.fillStyle = on ? (k + 1 === plantaMisterio ? '#ffb347' : '#e8a95a') : '#000'; g.fillRect(x0 + 6, y0 + 22, 56, 56); continue; }
        g.fillStyle = '#2b1d16'; g.fillRect(x0, y0 + 16, 68, 68);
        g.fillStyle = on ? '#ffcf7a' : '#18213f'; g.fillRect(x0 + 6, y0 + 22, 56, 56);
        g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x0 + 32, y0 + 22, 4, 56); g.fillRect(x0 + 6, y0 + 46, 56, 4);
      }
    }
  };
  const texF = lienzo(px, filas * pyPorPlanta, (g) => dibujaFachada(g, false));
  const texE = lienzo(px, filas * pyPorPlanta, (g) => dibujaFachada(g, true));
  const fachada = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, plantas * HP, 0.4),
    [mat(0x5a3b2e), mat(0x5a3b2e), mat(0x5a3b2e), mat(0x5a3b2e), mat(0xffffff, { map: texF, emissiveMap: texE, emissive: 0xffffff, emissiveIntensity: 1.2, roughness: 0.8 }), mat(0x5a3b2e)]);
  add(fachada, 0, H0 + plantas * HP / 2, -0.2);
  // cornisas y pilastras (relieve)
  for (let k = 0; k <= plantas; k++) caja(ANCHO + 0.3, 0.12, 0.25, mat(0xcbb79a), 0, H0 + k * HP, 0.05);
  for (const x of [-5, 5]) caja(0.4, alto, 0.5, mat(0x7a5442), x, alto / 2, 0);
  // Bajo: piedra con hueco para la puerta (x de -1.2 a 1.2, altura 3)
  const piedra = mat(0x8a7f72, { roughness: 0.9 });
  caja(3.8, H0, 0.4, piedra, -3.1, H0 / 2, -0.2); caja(3.8, H0, 0.4, piedra, 3.1, H0 / 2, -0.2);
  caja(2.4, H0 - 3, 0.4, piedra, 0, 3 + (H0 - 3) / 2, -0.2);
  // Marco y puertas de cristal (se abren con abrirPuerta)
  caja(2.6, 0.12, 0.5, oro, 0, 3.0, 0); caja(0.12, 3, 0.5, oro, -1.25, 1.5, 0); caja(0.12, 3, 0.5, oro, 1.25, 1.5, 0);
  const cristal = new THREE.MeshPhysicalMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0 });
  const hojaI = caja(1.15, 2.9, 0.04, cristal, -0.6, 1.47, -0.05), hojaD = caja(1.15, 2.9, 0.04, cristal, 0.6, 1.47, -0.05);
  hojaI.castShadow = hojaD.castShadow = false;
  cil(0.02, 0.02, 0.8, oro, -0.12, 1.3, 0.0); cil(0.02, 0.02, 0.8, oro, 0.12, 1.3, 0.0);
  // Toldo con el nombre
  const toldo = caja(3.4, 0.08, 1.4, mat(0x7a1f2b, { roughness: 0.8 }), 0, 3.6, 0.7); toldo.rotation.x = -0.18;
  cartel(['EDIFICIO ALBA'], 3.4, 0.45, { fondo: '#7a1f2b', color: '#f1d57a', borde: null, fuente: 'bold 120px Georgia' }).position.set(0, 3.32, 1.42);
  // Directorio (texto que cuenta: no hay 13)
  caja(1.0, 1.35, 0.06, oro, 2.0, 1.75, 0.03);
  const directorio = cartel(['DIRECTORIO', '14 · L. CASOS RAROS', '12 · SASTRERÍA', '11 · DENTISTA', '10 · ACADEMIA', 'BAJO · PORTERÍA'], 0.9, 1.25,
    { fondo: '#151a2c', color: '#f1d57a', borde: '#c9a227', fuente: 'bold 70px Georgia' });
  directorio.position.set(2.0, 1.75, 0.07);
  // Farolas
  const farolas = [];
  for (const x of [-4.2, 4.6]) {
    cil(0.06, 0.08, 4.2, mat(0x1d2430, { metalness: 0.6, roughness: 0.4 }), x, 2.1, 3.2);
    const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })); cabeza.position.set(x, 4.3, 3.2); scene.add(cabeza);
    farolas.push([x, 4.2, 3.2]);
  }
  // Buzón de correos en la acera y un coche aparcado sencillo
  caja(0.5, 1.0, 0.4, mat(0xd6b11e), -2.4, 0.65, 2.6); cartel(['CORREOS'], 0.45, 0.12, { fondo: '#d6b11e', borde: null, fuente: 'bold 90px Arial' }).position.set(-2.4, 1.0, 2.81);
  const coche = new THREE.Group();
  const carroceria = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.7, 1.6), mat(0x1f6f8b, { roughness: 0.25, metalness: 0.5 })); carroceria.position.y = 0.6; coche.add(carroceria);
  const techo = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.55, 1.4), mat(0x1f6f8b, { roughness: 0.25, metalness: 0.5 })); techo.position.set(-0.2, 1.2, 0); coche.add(techo);
  const ventanilla = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.4, 1.42), mat(0x0d1424, { roughness: 0.1 })); ventanilla.position.set(-0.2, 1.22, 0); coche.add(ventanilla);
  for (const [x, z] of [[-1.2, 0.8], [1.2, 0.8], [-1.2, -0.8], [1.2, -0.8]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 24), mat(0x111111)); r.rotation.x = Math.PI / 2; r.position.set(x, 0.34, z); coche.add(r); }
  coche.traverse((o) => { o.castShadow = o.receiveShadow = true; }); coche.position.set(-6.5, 0, 4.4); scene.add(coche);
  // Edificios vecinos (siluetas con ventanas) y cielo
  for (const [x, h] of [[-12, 30], [12.5, 40], [-22, 22], [23, 26]]) {
    const t = lienzo(128, 256, (g, w, hh) => { g.fillStyle = '#121a33'; g.fillRect(0, 0, w, hh); for (let y = 8; y < hh; y += 18) for (let x2 = 8; x2 < w; x2 += 20) { g.fillStyle = rnd() < 0.25 ? '#e8b866' : '#1c2647'; g.fillRect(x2, y, 10, 10); } });
    t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, h / 12);
    add(new THREE.Mesh(new THREE.BoxGeometry(12, h, 8), new THREE.MeshStandardMaterial({ map: t, color: 0x8899bb, roughness: 0.9, emissiveMap: t, emissive: 0x776655, emissiveIntensity: 0.6 })), x, h / 2, -4.5);
  }
  const cielo = lienzo(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#03050f'); gr.addColorStop(0.7, '#14204a'); gr.addColorStop(1, '#2c3d78'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(220, 120), new THREE.MeshBasicMaterial({ map: cielo, fog: false })); fondo.position.set(0, 50, -60); scene.add(fondo);
  const luna = new THREE.Mesh(new THREE.SphereGeometry(2.2, 32, 16), new THREE.MeshBasicMaterial({ color: 0xfff4d0, fog: false })); luna.position.set(-14, 62, -55); scene.add(luna);
  for (let i = 0; i < 120; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.08 + rnd() * 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); s.position.set(-100 + rnd() * 200, 20 + rnd() * 90, -58); scene.add(s); }

  // ================= PORTERÍA =================
  const Z0 = 0, Z1 = -9, AX = 4.6, AY = 4.2;
  const marmol = lienzo(512, 512, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#1f2a4a' : '#e8dcc0'; g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = 'rgba(0,0,0,.15)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(rnd() * w, rnd() * h); g.bezierCurveTo(rnd() * w, rnd() * h, rnd() * w, rnd() * h, rnd() * w, rnd() * h); g.stroke(); } });
  marmol.wrapS = marmol.wrapT = THREE.RepeatWrapping; marmol.repeat.set(2.4, 2.4);
  const sueloP = add(new THREE.Mesh(new THREE.PlaneGeometry(AX * 2, 9), mat(0xffffff, { map: marmol, roughness: 0.15, metalness: 0.05 })), 0, 0.01, -4.5, false);
  sueloP.rotation.x = -Math.PI / 2;
  const papel = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#d9c39a'; g.fillRect(0, 0, w, h); g.fillStyle = '#cdb489'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 12, h); });
  papel.wrapS = papel.wrapT = THREE.RepeatWrapping; papel.repeat.set(5, 2);
  const pared = mat(0xffffff, { map: papel, roughness: 0.85 });
  const madera = mat(0x5b341a, { roughness: 0.45 });
  caja(0.2, AY, 9, pared, -AX, AY / 2, -4.5); caja(0.2, AY, 9, pared, AX, AY / 2, -4.5); // laterales
  caja(AX * 2, 0.2, 9, mat(0xe8dcc0, { roughness: 0.9 }), 0, AY, -4.5); // techo
  caja(0.22, 1.1, 9, madera, -AX + 0.02, 0.55, -4.5); caja(0.22, 1.1, 9, madera, AX - 0.02, 0.55, -4.5); // zócalo de madera
  // pared del fondo con hueco del ascensor (x de -0.8 a 0.8, altura 2.4)
  caja(AX - 0.8, AY, 0.2, pared, -(AX + 0.8) / 2, AY / 2, Z1); caja(AX - 0.8, AY, 0.2, pared, (AX + 0.8) / 2, AY / 2, Z1);
  caja(1.6, AY - 2.4, 0.2, pared, 0, 2.4 + (AY - 2.4) / 2, Z1);
  // interior de la fachada del bajo (para que desde dentro se vea pared)
  caja(AX - 1.25, 3.2, 0.1, pared, -(AX + 1.25) / 2, 1.6, -0.45); caja(AX - 1.25, 3.2, 0.1, pared, (AX + 1.25) / 2, 1.6, -0.45);
  // Ascensor: marco, puertas y aguja de planta
  caja(1.9, 0.14, 0.3, oro, 0, 2.47, Z1 + 0.1); caja(0.14, 2.5, 0.3, oro, -0.88, 1.25, Z1 + 0.1); caja(0.14, 2.5, 0.3, oro, 0.88, 1.25, Z1 + 0.1);
  const latonPuerta = mat(0xb8913a, { metalness: 0.9, roughness: 0.35 });
  const puertaI = caja(0.8, 2.38, 0.05, latonPuerta, -0.4, 1.19, Z1 + 0.06), puertaD = caja(0.8, 2.38, 0.05, latonPuerta, 0.4, 1.19, Z1 + 0.06);
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40, 0, Math.PI), mat(0xd4af37, { metalness: 0.8, roughness: 0.3 })); dial.position.set(0, 2.68, Z1 + 0.12); scene.add(dial);
  const numsDial = cartel(['10  11  12  14'], 0.72, 0.14, { fondo: null, borde: null, color: '#1b1b1b', fuente: 'bold 110px Georgia' }); numsDial.position.set(0, 2.86, Z1 + 0.13);
  const aguja = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.01), mat(0x111111)); aguja.geometry.translate(0, 0.17, 0); aguja.position.set(0, 2.69, Z1 + 0.14); scene.add(aguja);
  // Cartelito junto al ascensor (texto dentro del mundo)
  caja(0.66, 0.46, 0.03, madera, 1.45, 1.55, Z1 + 0.11);
  cartel(['SE RUEGA', 'NO PREGUNTAR', 'POR EL 13'], 0.6, 0.4, { fondo: '#f4ead2', fuente: 'bold 90px Georgia', borde: '#5b341a' }).position.set(1.45, 1.55, Z1 + 0.13);
  // Mostrador del portero con lámpara, timbre y factura
  caja(2.4, 0.85, 0.7, madera, -2.6, 0.425, -3.0); caja(2.5, 0.06, 0.8, mat(0x3a210f, { roughness: 0.35 }), -2.6, 0.88, -3.0);
  cartel(['PORTERÍA'], 0.9, 0.22, { fondo: '#3a210f', color: '#f1d57a', borde: '#c9a227', fuente: 'bold 110px Georgia' }).position.set(-2.6, 0.55, -2.64);
  cil(0.07, 0.09, 0.05, oro, -1.8, 0.93, -2.95); add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), oro), -1.8, 0.95, -2.95);
  cil(0.1, 0.12, 0.03, oro, -3.5, 0.92, -3.2); cil(0.012, 0.012, 0.32, oro, -3.5, 1.08, -3.2);
  const pantallaL = cil(0.06, 0.18, 0.13, mat(0x1d6b3a, { roughness: 0.3, emissive: 0x0a2a14 }), -3.43, 1.25, -3.15); pantallaL.rotation.z = 0.3;
  const bombillaP = new THREE.Mesh(new THREE.SphereGeometry(0.045), new THREE.MeshBasicMaterial({ color: 0xfff0b0 })); bombillaP.position.set(-3.42, 1.19, -3.12); scene.add(bombillaP);
  const factura = cartel(['FACTURA DE LUZ', 'PISO 13', 'PAGADA ✔'], 0.32, 0.42, { fondo: '#fbf7ec', color: '#1b1b1b', borde: '#c0392b', fuente: 'bold 90px Georgia' });
  factura.rotation.x = -Math.PI / 2; factura.rotation.z = 0.15; factura.position.set(-2.55, 0.915, -2.95);
  // Buzones (pared derecha): falta el 13
  const buz = [['10', 0], ['11', 1], ['12', 2], ['14', 3], ['BAJO', 4]];
  caja(0.1, 0.9, 1.6, madera, AX - 0.12, 1.7, -6.0);
  buz.forEach(([n, i]) => {
    const z = -6.6 + (i % 3) * 0.5, y = i < 3 ? 1.95 : 1.48;
    caja(0.04, 0.38, 0.44, oro, AX - 0.19, y, z);
    const e = cartel([n], 0.18, 0.08, { fondo: '#f4ead2', fuente: 'bold 120px Georgia', borde: '#111' }); e.rotation.y = -Math.PI / 2; e.position.set(AX - 0.22, y + 0.1, z);
  });
  // Contadores de luz (pared derecha, junto a la puerta): el 13 gira como loco
  caja(0.08, 1.1, 2.1, mat(0x5d6b73, { metalness: 0.6, roughness: 0.4 }), AX - 0.12, 2.6, -2.0);
  const discos = {};
  ['11', '12', '13', '14'].forEach((n, i) => {
    const z = -2.75 + i * 0.5;
    const cuerpoC = caja(0.12, 0.6, 0.4, mat(0x2b2f36, { metalness: 0.4, roughness: 0.5 }), AX - 0.2, 2.6, z);
    const vent = new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), mat(0xdfe6ea, { roughness: 0.1 })); vent.rotation.y = -Math.PI / 2; vent.position.set(AX - 0.27, 2.68, z); scene.add(vent);
    const disco = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.02, 0.22), mat(n === '13' ? 0xd62828 : 0x333333)); disco.position.set(AX - 0.28, 2.68, z); scene.add(disco); discos[n] = disco;
    const et = cartel([n], 0.16, 0.1, { fondo: n === '13' ? '#ffd23f' : '#f4ead2', fuente: 'bold 120px Arial', borde: '#111' }); et.rotation.y = -Math.PI / 2; et.position.set(AX - 0.27, 2.42, z);
    void cuerpoC;
  });
  const rotulo = cartel(['CONTADORES'], 1.2, 0.18, { fondo: '#5d6b73', color: '#fff', borde: null, fuente: 'bold 100px Arial' });
  rotulo.rotation.y = -Math.PI / 2; rotulo.position.set(AX - 0.17, 3.05, -2.0);
  // Cifras del contador 13 (texto que cambia)
  const cifras = cartel(['000000'], 0.3, 0.08, { fondo: '#111', color: '#7CFC00', borde: null, fuente: 'bold 110px monospace' });
  cifras.rotation.y = -Math.PI / 2; cifras.position.set(AX - 0.27, 2.84, -1.75);
  const dibujaCifras = (n) => {
    const c = cifras.material.map.image, g = c.getContext('2d');
    g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#7CFC00'; g.font = 'bold 100px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(n).padStart(6, '0'), c.width / 2, c.height / 2); cifras.material.map.needsUpdate = true;
  };
  // Lámparas de pared (apliques)
  const apliques = [];
  for (const [x, z] of [[-AX + 0.15, -1.6], [-AX + 0.15, -6.5], [AX - 0.15, -4.2], [AX - 0.15, -7.8]]) {
    cil(0.08, 0.12, 0.25, oro, x, 2.9, z);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.1), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })), x + Math.sign(-x) * 0.05, 3.08, z, false);
    apliques.push([x + Math.sign(-x) * 0.3, 3.0, z]);
  }
  // Lámpara de techo y planta
  cil(0.015, 0.015, 0.6, oro, 0, AY - 0.3, -4.5); const globo = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff0c8 })); globo.position.set(0, AY - 0.65, -4.5); scene.add(globo);
  cil(0.25, 0.2, 0.5, mat(0x8a4b2a), 3.6, 0.25, -8.3);
  for (let i = 0; i < 7; i++) { const h = add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), mat(0x2f7a3a, { flatShading: true })), 3.6 + Math.cos(i) * 0.15, 0.75 + (i % 3) * 0.22, -8.3 + Math.sin(i) * 0.15); h.scale.y = 1.5; }

  // ================= CABINA DEL ASCENSOR =================
  const ZC = -10.2;
  const paneles = mat(0x6b3f1f, { roughness: 0.4 });
  caja(0.1, 2.6, 2.2, paneles, -0.9, 1.3, ZC); caja(0.1, 2.6, 2.2, paneles, 0.9, 1.3, ZC); caja(1.9, 2.6, 0.1, paneles, 0, 1.3, ZC - 1.05);
  caja(1.9, 0.1, 2.2, mat(0x3a210f), 0, 2.62, ZC); caja(1.9, 0.02, 2.2, mat(0x2b2b2b, { roughness: 0.6 }), 0, 0.01, ZC);
  caja(0.04, 0.04, 2.0, oro, -0.83, 0.95, ZC); caja(1.8, 0.04, 0.04, oro, 0, 0.95, ZC - 0.98); // pasamanos
  const espejo = caja(1.2, 1.3, 0.02, mat(0xc9d6e3, { metalness: 0.5, roughness: 0.25 }), 0, 1.6, ZC - 0.99); void espejo;
  const luzCabina = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), new THREE.MeshBasicMaterial({ color: 0xfff0c8 })); luzCabina.rotation.x = Math.PI / 2; luzCabina.position.set(0, 2.56, ZC); scene.add(luzCabina);
  // Botonera (pared derecha de la cabina): 10, 11, 12, hueco, 14
  const PX = 0.84, PZ = ZC + 0.65;
  caja(0.03, 0.9, 0.3, oro, PX, 1.35, PZ);
  const botones = {};
  [['10', 0.95], ['11', 1.13], ['12', 1.31], ['14', 1.67]].forEach(([n, y]) => {
    const b = cil(0.055, 0.055, 0.03, mat(0xf4ead2, { roughness: 0.3, emissive: 0x000000 }), PX - 0.025, y, PZ); b.rotation.z = Math.PI / 2;
    const et = cartel([n], 0.08, 0.06, { fondo: null, borde: null, color: '#1b1b1b', fuente: 'bold 120px Georgia' }); et.rotation.y = -Math.PI / 2; et.position.set(PX - 0.043, y, PZ);
    botones[n] = b;
  });
  // el hueco: dos tornillos y una marca vieja donde estaba el 13
  for (const dz of [-0.04, 0.04]) { const t = cil(0.008, 0.008, 0.01, mat(0x777777, { metalness: 1, roughness: 0.4 }), PX - 0.02, 1.49, PZ + dz); t.rotation.z = Math.PI / 2; }
  const fantasma = cartel(['13'], 0.08, 0.06, { fondo: null, borde: null, color: 'rgba(60,40,10,.28)', fuente: 'bold 120px Georgia' }); fantasma.rotation.y = -Math.PI / 2; fantasma.position.set(PX - 0.016, 1.49, PZ);

  // ================= ANIMACIONES =================
  let puertaFn = () => 0, ascensorFn = () => 0, botonFn = () => false;
  m.alCuadro((t) => {
    discos['13'].rotation.x = t * 9; // el 13 gira rapidísimo
    for (const n of ['11', '12', '14']) discos[n].rotation.x = t * 0.6;
    const cifra = 41200 + Math.floor(t * 37);
    if (cifra !== dibujaCifras.ultima) { dibujaCifras(cifra); dibujaCifras.ultima = cifra; }
    const p = puertaFn(t); hojaI.position.x = -0.6 - p * 1.0; hojaD.position.x = 0.6 + p * 1.0;
    const a = ascensorFn(t); puertaI.position.x = -0.4 - a * 0.78; puertaD.position.x = 0.4 + a * 0.78;
    aguja.rotation.z = 1.2 - Math.sin(t * 0.8) * 0.15;
    botones['14'].material.emissive.set(botonFn(t) ? 0xffa53a : 0x000000);
  });

  return {
    nombre: 'Edificio Alba',
    rincones: {
      directorio: { pos: [2.0, 1.78, 1.75], mira: [2.0, 1.72, 0.05] },
      fachadaLejos: { pos: [1.5, 2.0, 30], mira: [0, 22, -0.2] },
      plantaMisterio: { pos: [0.8, H0 + (plantaMisterio - 0.5) * HP + 0.5, 9], mira: [0, H0 + (plantaMisterio - 0.5) * HP, -0.2] },
      entrada: { pos: [0.3, 1.7, 6.5], mira: [0, 1.5, 0] },
      portería: { pos: [1.6, 1.7, -0.8], mira: [-1.2, 1.2, -4.8] },
      contadores: { pos: [2.2, 2.7, -2.0], mira: [4.6, 2.66, -2.0] },
      contador13: { pos: [3.85, 2.72, -1.75], mira: [4.6, 2.7, -1.75] },
      mostrador: { pos: [-1.6, 1.65, -1.4], mira: [-2.6, 0.9, -3.0] },
      factura: { pos: [-2.45, 1.5, -2.55], mira: [-2.55, 0.91, -2.95] },
      ascensorFuera: { pos: [0.2, 1.6, -4.2], mira: [0, 1.4, -9.2] },
      botonera: { pos: [-0.05, 1.32, PZ], mira: [PX, 1.32, PZ] },
      hueco: { pos: [0.6, 1.49, PZ], mira: [PX, 1.49, PZ] },
      cartelito: { pos: [1.3, 1.6, -7.6], mira: [1.45, 1.55, Z1] },
    },
    anclas: {
      farolas, apliques,
      techo: { pos: [0, AY - 0.7, -4.5], objetivo: [-0.5, 0, -4.5] },
      cabina: { pos: [0, 2.4, ZC] },
      botonera: { pos: [0.3, 1.9, PZ - 0.2] },
      lamparaMostrador: { pos: [-3.4, 1.17, -3.1], bombilla: bombillaP },
      luna: { pos: [-20, 40, 30], objetivo: [0, 0, 0] },
    },
    // Dónde se ponen los personajes
    sitios: {
      acera: [0.6, 3.0], detrasMostrador: [-2.5, -3.5], frenteMostrador: [-0.55, -2.3],
      anteAscensor: [0, -7.6], dentroAscensor: [-0.15, -10.4],
    },
    /** Abre la puerta de cristal (0 cerrada, 1 abierta) según el tiempo. */
    puerta(fn) { puertaFn = fn; },
    /** Abre las puertas del ascensor (0 cerradas, 1 abiertas). */
    ascensor(fn) { ascensorFn = fn; },
    /** Enciende el botón 14 cuando fn(t) es verdadero. */
    boton14(fn) { botonFn = fn; },
    alturaPlanta: (k) => H0 + (k - 1) * HP,
  };
}
