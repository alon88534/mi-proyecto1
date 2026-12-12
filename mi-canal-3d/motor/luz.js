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

// ---------------------------------------------------------------------------
// edificioNoche: calle de noche (luna fría + farolas cálidas) y portería/ascensor cálidos.
// Usa las anclas de lugares/edificio.js. Solo 2 luces con sombra, para que grabe rápido.
export function edificioNoche(m, anclas, { luna = 0.9, farola = 30, techo = 40, aplique = 3.5, cabina = 10, cielo = 0.5 } = {}) {
  const { scene } = m;
  const ambiente = new THREE.HemisphereLight(0x5a6fb0, 0x2a1c12, cielo); scene.add(ambiente);
  const l = new THREE.DirectionalLight(0x9fb8ff, luna);
  l.position.set(...anclas.luna.pos); l.target.position.set(...anclas.luna.objetivo);
  conSombra(l, 2048); Object.assign(l.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 120 });
  scene.add(l, l.target);
  const farolas = anclas.farolas.map((p) => { const f = new THREE.PointLight(0xffc46b, farola, 12, 1.6); f.position.set(...p); scene.add(f); return f; });
  const techoL = conSombra(new THREE.SpotLight(0xffe0a8, techo, 14, 1.15, 0.7, 1.3), 1024);
  techoL.position.set(...anclas.techo.pos); techoL.target.position.set(...anclas.techo.objetivo); scene.add(techoL, techoL.target);
  const apliques = anclas.apliques.map((p) => { const a = new THREE.PointLight(0xffb867, aplique, 5, 1.6); a.position.set(...p); scene.add(a); return a; });
  const cab = new THREE.PointLight(0xffe6b8, cabina, 4, 1.4); cab.position.set(...anclas.cabina.pos); scene.add(cab);
  const bot = new THREE.PointLight(0xffe6b8, cabina * 0.5, 1.6, 1.5); bot.position.set(...anclas.botonera.pos); scene.add(bot);
  const mostr = new THREE.PointLight(0xffb347, 2.5, 3, 1.5); mostr.position.set(...anclas.lamparaMostrador.pos); scene.add(mostr);
  return { ambiente, luna: l, farolas, techo: techoL, apliques, cabina: cab, mostrador: mostr };
}
