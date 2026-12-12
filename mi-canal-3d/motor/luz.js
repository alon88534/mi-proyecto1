// LUZ: ambientes de luz reutilizables. Cada uno usa las "anclas" que da un lugar.
// nocheConLampara: luna fría entrando por la ventana + lámpara cálida + relleno suave (regla 16).
import * as THREE from 'three';

function conSombra(l, tam = 2048) { l.castShadow = true; l.shadow.mapSize.set(tam, tam); l.shadow.bias = -0.0004; l.shadow.radius = 4; return l; }

export function nocheConLampara(m, anclas, { luna = 55, lampara = 9, relleno = 4, cielo = 1.1 } = {}) {
  const { scene } = m;
  const ambiente = new THREE.HemisphereLight(0x6a80c0, 0x3a2414, cielo); scene.add(ambiente);

  const lunaLuz = conSombra(new THREE.SpotLight(0x9fb8ff, luna, 30, 0.35, 0.4, 1.2));
  lunaLuz.position.set(...anclas.ventana.pos); lunaLuz.target.position.set(...anclas.ventana.objetivo);
  scene.add(lunaLuz, lunaLuz.target);

  const lamp = conSombra(new THREE.PointLight(0xffb347, lampara, 7, 1.4), 1024);
  lamp.position.set(...anclas.lampara.pos); scene.add(lamp);

  const rell = new THREE.PointLight(0xffa860, relleno, 6, 1.5); rell.position.set(...anclas.relleno.pos); scene.add(rell);

  const cortes = []; // parpadeos de la lámpara: [de, a]
  m.alCuadro((t) => {
    const parpadea = cortes.some(([de, a]) => t >= de && t < a && Math.floor(t * 18) % 2 === 0);
    lamp.intensity = parpadea ? lampara * 0.08 : lampara;
    if (anclas.lampara.bombilla) anclas.lampara.bombilla.material.color.set(parpadea ? 0x4a4030 : 0xfff0b0);
  });

  return {
    ambiente, luna: lunaLuz, lampara: lamp, relleno: rell,
    /** La lámpara parpadea entre `de` y `a` (para un momento de tensión o un chiste). */
    parpadeo(de, a) { cortes.push([de, a]); return this; },
  };
}
