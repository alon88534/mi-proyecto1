# Análisis de 3 videos de Ricks Clips (todos con ~1 millón de vistas)

Videos: *How Mine Salting Worked* (mina), *Why Astronauts Can't Flush in Space* (nave), *The Spike Effect* (ciudad).
Cómo se midió: 1 imagen por segundo (180 en total) + tramos de 5–6 imágenes por segundo, un programa que detecta
cortes y movimiento (`herramientas/analiza.py`) y otro que cuenta cambios de letra (`herramientas/letras.py`).
Datos crudos en `datos/`, hojas de imágenes en `imagenes/`.

## 1. Formato técnico
| | Mina | Nave | Ciudad |
|---|---|---|---|
| Duración | 61,1 s | 61,2 s | 60,2 s |
| Formato | vertical 9:16, 30 cuadros/s | igual | igual |
| Volumen | −14 LUFS (fuerte y parejo) | −14 LUFS | −14 LUFS |
| Silencios > 0,25 s | 0 | 0 | 0 |

## 2. Tomas y cámara
| | Mina | Nave | Ciudad |
|---|---|---|---|
| Tomas detectadas | 29 | 22 | 23 |
| Duración mediana de toma | 1,5 s | 1,4 s | 2,1 s |
| Más corta / más larga | 0,2 / 7,2 s | 0,2 / 10,8 s | 0,2 / 6,1 s |
| Cámara quieta (aprox.) | ~15 % del tiempo | ~17 % | ~11 % |

- **La cámara casi nunca está quieta.** Siempre se acerca o se aleja despacio, o se desliza de lado.
- **Transiciones "volando":** muchas veces no hay corte. La cámara se aleja de una ventanilla hasta ver la nave entera,
  atraviesa una pared y entra en las tuberías, o se mete en una pantalla (ver `imagenes/flush_dense2.png`).
  Por eso una "toma larga" de 10 s en realidad muestra 3 o 4 lugares distintos.
- **Algo nuevo en pantalla cada 1–2 s** (otro lugar, objeto, cara o gesto), aunque no haya corte.
- Mezcla de planos: vista aérea o general para ubicar → plano medio de los personajes hablando → primerísimo plano
  de un objeto (escopeta, bandeja de oro, volante, pantalla) → reacción de un personaje.
- Plano en primera persona o desde dentro de algo (cabina, coche, tubería) de vez en cuando.

## 3. Colores y luz
- **Una paleta dominante por video, ligada al lugar:**
  mina = ámbar/dorado cálido (color medio RGB 129,95,66); nave = azul marino casi negro con acentos naranja y amarillo
  (62,62,78; el más oscuro); ciudad = día soleado, cielo azul, coches rojo, amarillo taxi y turquesa (113,112,116).
- Luz suave tipo "videojuego bonito": sombras suaves, lámparas que brillan, rayo de luz desde arriba (primer cuadro de la
  mina), brillo en metal y oro. El 3D se ve cuidado y casi realista, pero con formas de juguete.
- **Contraste clave:** el mundo 3D es detallado y con texturas; los personajes son blancos, planos y con contorno negro,
  así que siempre resaltan.

## 4. Personajes
- Cabeza redonda blanca, ojos de punto, boca simple (dientes en rejilla cuando están nerviosos), contorno negro grueso.
- Cuerpo en forma de frijol, brazos y piernas de palito.
- **Se distinguen por el sombrero y la ropa:** minero con gorro amarillo, sheriff con sombrero, rico con sombrero de copa
  y bigote, astronautas con overol de colores, jefe de tránsito con chaleco amarillo.
- Son planos, pero **proyectan sombra en el suelo 3D** y se sientan en coches o sillas 3D: así parecen estar "dentro" del mundo.
- Cara muy expresiva: gota de sudor, ojos enormes, sonrisa con muchos dientes, gafas de sol en el chiste.
- Entre 1 y 4 personajes por escena; a veces una multitud.

## 5. Lugares
- Un mundo principal por video (mina del Viejo Oeste, nave espacial, ciudad moderna) con 4–6 rincones
  (túnel, almacén, cartel de entrada; baño, control de misión, exterior de la nave; calle, oficina, cabina del coche).
- Muchos objetos "que cuentan": periódico "MILLIONAIRE DUE TOMORROW", cartel "NO FLUSHING TONIGHT",
  contador "DAYS SINCE LAST CRASH", marca "10 FT". **El texto dentro del mundo explica la historia sin palabras.**

## 6. Letras (subtítulos)
- Letra blanca, gruesa y redondeada, con borde o sombra negra fina; tamaño mediano (no gigante).
- Centradas, a unos 2/3 de la altura (zona inferior media), en el mismo sitio todo el video.
- **1 a 2 palabras a la vez**, cambian unas 2,4–3,1 veces por segundo (cada ~0,3 s). Hay letra el 100 % del tiempo.
- Sin colores de resalte ni emojis.

## 7. Voz y sonido
- Un solo narrador, en inglés, rápido: se estima ~170–200 palabras por minuto (aproximado, ver dudas).
- No hay ni una pausa: la voz empieza en el segundo 0 y termina en el último cuadro.
- Volumen muy fuerte y parejo (−14 LUFS), como el estándar de redes.
- Frases cortas de los personajes dentro de la narración ("Completely insane.", "Are you insane?").

## 8. Cómo empieza y cómo termina la historia
| | Primera frase (0–3 s) | Final |
|---|---|---|
| Mina | "He loaded a shotgun with gold and fired it into the mine." (acción rara, sin explicar) | Ironía: el rico, engañado, encuentra una veta de oro real "ten feet past where the last guy gave up". |
| Nave | "If you flush the toilet on a spaceship, you'll never make it back to Earth." (afirmación con mucho en juego) | Explicación que cierra el gancho: los cristales de desecho parecen estrellas y confunden la navegación. |
| Ciudad | "If every car had a spike on the steering wheel, fewer people would die." (idea absurda) | Giro de conducta: el conductor maneja con las dos manos y el asiento hasta atrás. |

- **Sin título, sin presentación, sin "suscríbete".** El primer cuadro ya es la historia.
- Estructura: gancho raro → contexto en 5–10 s → personaje con un plan → complicación → giro irónico o revelación en los
  últimos 5 s → corte en seco (el video puede repetirse en bucle).
- Tema: un hecho real o "cómo funcionaba X", contado como un cuento con personajes.

## 9. Qué no se pudo medir bien
- Cortes: el detector se confunde con las transiciones volando; los números de tomas son aproximados (±20 %).
- Tipo de movimiento (acercar/alejar): la medición automática es poco fiable; lo de arriba se apoya sobre todo en lo que vi.
- Música de fondo: no hay silencios, así que **probablemente** hay música o ambiente bajo la voz, pero no pude separarlos.
- Velocidad de la voz: calculada a partir de las letras, no escuchando; puede variar ±15 %.
