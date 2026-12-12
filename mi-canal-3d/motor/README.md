# Motor de Lupo

Piezas separadas para montar escenas 3D verticales (9:16, 30 cuadros/s) y reutilizarlas en cada video.

| Pieza | Archivo | Qué hace |
|---|---|---|
| Núcleo | `nucleo.js` | Crea el mundo 3D y el reloj. Todo se coloca con `pintar(t)`, así se puede grabar cuadro a cuadro. |
| Personaje | `personaje.js` | Cualquier personaje plano: mira a cámara, proyecta sombra, cambia de cara, salta, camina, parpadea y respira solo. |
| Diseño de Lupo | `personajes/lupo.js` | El dibujo de Lupo y sus caras: `normal`, `parpadeo`, `nervioso`, `sorpresa` y `picaro`. |
| Lugar | `lugares/oficina.js` | La oficina de noche: objetos, rincones con nombre para la cámara y anclas para la luz. |
| Luz | `luz.js` | Ambientes de luz. `nocheConLampara`: luna por las persianas, lámpara cálida y relleno suave. La lámpara puede parpadear. |
| Cámara | `camara.js` | Tomas por tiempo con curvas y puntos de paso para entrar volando. Nunca está del todo quieta. Ayudas: `acercar`, `alejar`, `deslizar` y `subir`. |
| Utilidades | `utiles.js` | Cajas, cilindros, carteles con texto dentro del mundo y rayos de luz visibles. |
| Diseño del portero | `personajes/portero.js` | Gorra azul, uniforme burdeos y llavero enorme. Caras: `normal`, `parpadeo`, `habla`, `nervioso`, `nervioso_habla` y `sorpresa`. |
| Lugar 2 | `lugares/edificio.js` | Edificio Alba en un solo mundo continuo: calle y fachada → puerta → portería → ascensor. Tiene 13 rincones, puertas animadas y textos dentro del mundo. |
| Luz 2 | `luz.js` → `edificioNoche` | Luna, farolas, lámpara de techo, apliques y luz del ascensor. |
| Subtítulos | `letras.js` | Modo `palabras` (1–2 palabras a 2/3 de la altura, estilo del canal) o modo `frases` (clásico). Letra Nunito (`fuentes/`, licencia OFL). |
| Voz | `voz.py` | Guion JSON → narración WAV + tiempo de cada palabra. Usa Piper, sin internet (ver `voces/LEEME_voces.md`). |
| Música | `musica.py` + `mezclar.sh` | Fondo de misterio original. La mezcla baja la música cuando habla la voz. |
| Grabar | `grabar.js` | Pasa una escena a MP4 (`--audio`, `--lufs -14`, `--hoja`). |
| Revisar un lugar | `fotos_rincones.js` | Saca una foto de cada rincón de un lugar en una sola hoja. |

## Cómo se arma una escena

```js
const m = crearMotor();
const lugar = construirOficina(m, { titular: ['EL DIARIO', '¿...?'] });
const luz = nocheConLampara(m, lugar.anclas);
const lupoPj = await crearPersonaje(m, lupo, { x: -0.45, z: 1.1 });
const cam = crearCamara(m, lugar.rincones);

lupoPj.cara('sorpresa', 2.8).saltar(2.8);
cam.toma({ de: 0, a: 2, desde: 'general', hasta: acercar('general', 0.2) })
   .toma({ de: 2, a: 4, desde: lupoPj.encuadre(2, 'medio'), hasta: lupoPj.encuadre(4, 'cara') });
```

Rincones de la oficina: `general`, `escritorio`, `periodico`, `lampara`, `tablero`, `puerta`, `ventana`, `ventanaFuera` y `techo`.

Encuadres del personaje: `entero`, `medio` y `cara`. Para entrar volando por su lupa se usa `lupoPj.puntoDe('lupa', t)` junto con `quieto(de, a)`. Para mover la boca: `hablar(de, a)`.

## Ver y grabar

```bash
node mi-canal-3d/motor/servidor.js 8080
```
Abre `http://localhost:8080/mi-canal-3d/escenas/demo_motor.html` para verla en el navegador.

```bash
node mi-canal-3d/motor/grabar.js escenas/demo_motor.html demo.mp4 --hoja hoja.png
```
Graba la escena en un video vertical de 1080×1920 y saca una hoja con un cuadro por segundo.
