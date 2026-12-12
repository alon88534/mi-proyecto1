// UTILES: piezas de construcción (cajas, cilindros, carteles con texto, rayos de luz, texturas).
import * as THREE from 'three';

export function mat(color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o }); }

export function lienzo(w, h, dibuja) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dibuja(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Aleatorio repetible: la misma escena sale igual cada vez que se graba.
export function azar(semilla = 1) { let s = semilla >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function tablas(c1, c2, n = 8, rnd = azar(7)) {
  return lienzo(512, 512, (g, w, h) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 ? c1 : c2; g.fillRect(0, i * h / n, w, h / n);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * h / n, w, 3);
      for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.08})`; g.fillRect(0, i * h / n + rnd() * h / n, w, 2); }
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect((i * 197) % w, i * h / n, 3, h / n);
    }
  });
}

export function herramientas(scene) {
  const add = (mesh, x = 0, y = 0, z = 0, sombra = true) => {
    mesh.position.set(x, y, z); mesh.castShadow = sombra; mesh.receiveShadow = true; scene.add(mesh); return mesh;
  };
  return {
    mat, lienzo, azar,
    add,
    caja: (w, h, d, m, x, y, z) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z),
    cil: (rt, rb, h, m, x, y, z, seg = 32) => add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m), x, y, z),
    /** Cartel con texto dentro del mundo (regla 17). */
    cartel(lineas, w, h, { fondo = '#f4ead2', color = '#1b1b1b', borde = '#1b1b1b', fuente = 'bold 120px Arial', brillo = false } = {}) {
      const px = 512, py = Math.round(512 * h / w);
      const t = lienzo(px, py, (g) => {
        if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, px, py); }
        if (borde) { g.strokeStyle = borde; g.lineWidth = 14; g.strokeRect(7, 7, px - 14, py - 14); }
        g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
        let size = parseInt(fuente.match(/(\d+)px/)[1]); g.font = fuente;
        while (Math.max(...lineas.map((l) => g.measureText(l).width)) > px * 0.86 || size * lineas.length > py * 0.8) { size -= 4; g.font = fuente.replace(/\d+px/, size + 'px'); }
        lineas.forEach((l, i) => g.fillText(l, px / 2, py / 2 + (i - (lineas.length - 1) / 2) * size * 1.1));
      });
      const m = brillo ? new THREE.MeshBasicMaterial({ map: t, transparent: !fondo }) : mat(0xffffff, { map: t, transparent: !fondo });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.receiveShadow = true; scene.add(mesh); return mesh;
    },
    /** Cono de luz visible. */
    rayo(x, y, z, alto, radio, color, op = 0.1) {
      const g = new THREE.CylinderGeometry(0.05, radio, alto, 40, 1, true);
      const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      const r = new THREE.Mesh(g, m); r.position.set(x, y - alto / 2, z); scene.add(r); return r;
    },
  };
}
