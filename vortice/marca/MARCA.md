# LABRA · cómo se usa la marca en la app

Fuente: `v4 vortice/pack/VORTICE_VISUAL_PACK` (original aprobado). Las imágenes se usan tal cual: sin recolorear, sin filtros, sin redibujar.

## Piezas
- Paleta, letra (Sora para títulos, Inter para texto) y radios 8 / 14 / 22: `marca.css`. Oscuro por defecto; claro y sistema en Ajustes.
- Mascota: `mascota/01…07.webp`. No tiene nombre propio: es «tu escultura».
- Logo: `logo-piedra.webp` y «LABRA» espaciado en Sora.
- Insignias: `insignias/`. primer-ciclo (primeros entrenos), hito (50 y 100), constancia (semanas y rachas), record, progresion (fuerza), avance (objetivo superado y kilos).
- Anatomía: `anatomia/`. Solo en Rutina y solo si es verdad: frente en días de pecho, espalda en espalda, lateral en pierna.
- En modo claro, mascota, insignias y anatomía van siempre sobre pieza oscura (`.nicho`).

## Niveles (miden la fuerza; pedido por Pablo el 1-ene-2027)
Siete: Principiante, Básico, Normal, Intermedio, Avanzado, Élite, Extremo (Normal va antes que Intermedio; las imágenes 03 y 04 conservan su nombre de archivo antiguo). Son los mismos siete tramos de `rangos.js`: por encima del 5, 20, 50, 80, 95 y 99 % de la gente de tu peso. Media de los seis músculos grandes; provisional hasta apuntarlos todos, y después no baja por descansar. Máquinas y pesos libres cuentan igual. La constancia no da nivel: tiene sus medallas en Logros.

## Movimiento
La escultura es una imagen fija: no se anima nunca.

## No hacer
Negro o blanco puros, neones, cristal, degradados fuera de las escenas de la escultura, antetítulos en mayúsculas pequeñas, emojis, rayas largas.

## Provisional
- Mascota, logo, insignias e iconos grandes: reconstrucción hecha con ChatGPT, fiel al original aprobado.
- La anatomía sigue pequeña (hasta 78 px de alto).
- No hay vista trasera ni modelo 3D de la mascota.
- La anatomía no es interactiva (el mapa de músculos sigue siendo el muñeco).
- El nombre no está comprobado en el registro de marcas.

## Color y ambiente (28-dic-2026)
- **Arena de luz**, elegida por Pablo el 28-dic entre cuatro tonos de ChatGPT. Acento `#F2C98F` en botones, tics, anillo, músculos y seleccionados. En claro, letra, iconos, líneas y gráficas en `#7D531F`. Descartados: `#E0B986` (apagado), `#FFC857` y `#FFD044` (demasiado amarillos), naranja tostado y coral.
- Oscuro: `#171513` fondo, `#222120` tarjeta, `#2C2B29` campo, `#46443F` borde, `#F8F3EB` y `#BEB8AF` textos. Claro: `#F3EDE3`, `#FBF7EF`, `#ECE5D9`, `#D0C8BB`, `#211E19`, `#62594E`.
- Negros y grises limpios: ni fondos ni tarjetas teñidos. Las tarjetas de la escultura y del cuerpo son oscuras también en claro.
- Concepto: espiral y roca. Nada de arena ni dunas en esta versión.
- La pantalla de entreno, los mapas del cuerpo, las gráficas y la navegación no llevan adornos.
- **La escultura no se mueve nunca**: ni sola, ni al tocarla, ni en los récords.

**28-dic (5ª tanda), DOS versiones con dos enlaces:**
- «Has metido arena por la cara en la que teníamos, recuerda el concepto principal: espiral y roca». La NORMAL (`GymApp/vortice`, enlace `serie/vortice/`) va SIN arena: espiral tallada en roca (`portada/roca-*.webp`, `marca/roca.webp`; originales en `v4 vortice/roca/`). No meter en ella nada de la otra.
- La DESIERTO (`GymApp/desierto`, enlace `serie/desierto/`), «Horizonte mineral», diseño de ChatGPT: pizarra `#11181C/#1B2428`, arena `#F1C087`, esquinas cortadas, anillo de 24 segmentos, Space Grotesk + IBM Plex Mono, ruinas monumentales. NO se edita a mano: se genera desde `vortice` con `v4 vortice/dos/hacer_desierto.py N` (N = versión del sw; piel en `dos/piel/`, colores en `dos/desierto_extra.py`). Pruebas: `todas.sh` y `dos/pruebas_desierto.sh todas`.
- Chat: contesta siempre la IA; si no hay red, en local, SIN decir nada. Ni modos, ni avisos, ni ajustes («el que use la app no tiene que saber cómo funciona»).
- Las dos comparten los datos del mismo navegador (clave `serie.prueba.vortice`).

