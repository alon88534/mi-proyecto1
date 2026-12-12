# Paso 5 · El piso 13 (15 s): comparación con los videos de referencia

Historia **inventada** (ficción). La escena cubre los primeros 15 s: el gancho, el portero y el ascensor.
Las medidas salen de las mismas herramientas que analizaron los 3 videos de referencia (`investigacion/herramientas/`, ver `medir.sh`).

## Qué hice distinto en el primer montaje (antes) y por qué no llegaba a su estilo

| Qué hice | Qué hace la referencia | Por qué importa |
|---|---|---|
| **Una toma por frase**, y la del portero duraba 4,6 s sin nada nuevo | Algo nuevo cada 1–2 s (regla 6) | Con 4 s sin novedad, el espectador desliza al siguiente video |
| **Cámara quieta el 70 %** del tiempo | Quieta solo el 11–17 %, para un chiste o una reacción (regla 7) | La imagen parecía una foto con voz |
| **Solo cortes secos** | Transiciones volando por ventanas o puertas (regla 8) | Sin vuelos, los lugares parecen sueltos y no un solo mundo |
| **Gancho débil:** el cuadro 1 era un edificio lejano | Lo raro se ve en los primeros 3 s (regla 3) | Un edificio cualquiera no dice "aquí pasa algo extraño" |
| **Subtítulo de la frase entera, abajo**, con banda negra (0,4 cambios/s) | 1–2 palabras a 2/3 de la altura, cambian cada ~0,3 s (reglas 18–19) | Las letras grandes que saltan con la voz obligan a seguir leyendo |
| **Voz con pausas** entre frases | Ni una pausa (regla 20) | Las pausas son huecos donde la gente se va |
| **Sin música, volumen −15,3 LUFS** | Ambiente bajito y −14 LUFS (regla 21) | Suena más flojo y más vacío que el video de al lado |
| **El portero hablaba con la boca tapada por el mostrador**, y Lupo casi no reaccionaba | Caras exageradas y reacciones (regla 13) | La emoción la cuentan las caras |

## Qué corregí (después)

- **12 tomas** de ~1,2 s: directorio → fachada → planta encendida → contador → portería → portero → factura → reacción de Lupo → ascensor → botonera → cara de Lupo → hueco del 13.
- **La cámara siempre se mueve** (quieta un 6 %). Tiene **2 vuelos**: del directorio hacia la fachada, y de la calle a la portería atravesando la puerta.
- **Gancho en el cuadro 1:** el directorio con los pisos 14, 12 y 11, sin 13.
- **Final con sorpresa visual:** la marca fantasma del 13 entre dos tornillos de la botonera.
- **El portero habla a la vista** (mostrador más bajo y boca que se mueve). **Lupo da un salto de sorpresa.**
- **Subtítulos de 1–2 palabras** a 2/3 de la altura, en letra redondeada (2,4 cambios por segundo, letra el 100 % del tiempo).
- **Voz sin pausas** (193 palabras/min) y **música original bajita** que baja más cuando habla la voz. **Volumen: −14,2 LUFS.**
- **Más textos dentro del mundo:** directorio, contadores, factura "PAGADA", cartel "SE RUEGA NO PREGUNTAR POR EL 13" y botonera.

## Lo que todavía NO llega a su estilo (sinceramente)

1. **El 3D es mucho más simple.** La referencia usa escenarios casi realistas, con texturas, muchos objetos y una luz muy trabajada. Los nuestros son cajas y cilindros con texturas dibujadas. Es la diferencia que más se nota. Para cerrarla harían falta modelos 3D y texturas de calidad (comprados, gratuitos o hechos a mano).
2. **La voz es sintética** (Piper, sin internet). Se entiende, pero suena plana comparada con un narrador humano con energía. Una voz grabada por una persona, o un servicio de voz de más calidad, mejoraría mucho el resultado.
3. **Los personajes se mueven poco.** Cambian de cara, hablan, saltan y caminan, pero no mueven los brazos ni cogen objetos. En la referencia gesticulan, se sientan en coches y sostienen cosas.
4. **Los subtítulos van sincronizados de forma aproximada.** El tiempo de cada palabra se calcula por su longitud dentro de la frase, no escuchando el audio, así que puede adelantarse o retrasarse un poco.
5. **La música es sencilla** (hecha con matemáticas). Cumple su función de ambiente, pero no es una pista profesional.
6. **Duración:** son 15 s porque así lo pedimos. Los videos de referencia duran ~60 s.

Nota: el "antes" se grabó con el mostrador alto original. Bajarlo fue una de las correcciones.

## Archivos

- `piso13_antes.mp4` y `piso13_despues.mp4`: cada uno con su propio audio. `antes_despues.mp4`: lado a lado, con el audio del después. Los videos no se guardan en git, por la configuración del proyecto.
- `comparacion.png`: hoja con fotogramas de la referencia, el antes y el después, más la tabla de medidas.
- `../escenas/piso13_antes.html` y `../escenas/piso13_despues.html`: las dos escenas, hechas con el motor.
- Para rehacerlo todo: `python3 -I ../motor/voz.py guion_despues.json voz_despues.wav` → `python3 -I ../motor/musica.py musica.wav 15.4` → `bash ../motor/mezclar.sh voz_despues.wav musica.wav mezcla_despues.wav` → `node ../motor/grabar.js escenas/piso13_despues.html paso5_escena/piso13_despues.mp4 --audio paso5_escena/mezcla_despues.wav --lufs -14` (desde `mi-canal-3d/`).
