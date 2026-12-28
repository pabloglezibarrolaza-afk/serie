# LABRA · cómo se usa la marca en la app

Fuente: `v4 vortice/pack/VORTICE_VISUAL_PACK` (original aprobado). Las imágenes se usan tal cual: sin recolorear, sin filtros, sin redibujar.

## Piezas
- Paleta, letra (Sora para títulos, Inter para texto) y radios 8 / 14 / 22: `marca.css`. Oscuro por defecto; claro y sistema en Ajustes.
- Mascota: `mascota/01…07.webp`. No tiene nombre propio: es «tu escultura».
- Logo: `logo-piedra.webp` y «LABRA» espaciado en Sora.
- Insignias: `insignias/`. primer-ciclo (primeros entrenos), hito (50 y 100), constancia (semanas y rachas), record, progresion (fuerza), avance (objetivo superado y kilos).
- Anatomía: `anatomia/`. Solo en Rutina y solo si es verdad: frente en días de pecho, espalda en espalda, lateral en pierna.
- En modo claro, mascota, insignias y anatomía van siempre sobre pieza oscura (`.nicho`).

## Niveles (miden constancia, no físico ni fuerza; nunca bajan)
Puntos = entrenos + 2 × semanas cumplidas + récords ÷ 10.

| Nivel | Nombre | Puntos | Además |
|---|---|---|---|
| 1 | Principiante | 0 | |
| 2 | Básico | 10 | |
| 3 | Intermedio | 25 | |
| 4 | Normal | 50 | |
| 5 | Avanzado | 90 | |
| 6 | Élite | 140 | 6 meses desde el primer entreno |
| 7 | Extremo | 200 | 12 meses desde el primer entreno |

Los rangos de fuerza (Barro a Sol) son otra cosa y van aparte, con color mineral.

## Movimiento
Un solo elemento animado a la vez. Reposo en Hoy y Perfil; celebración en récord, logro o nivel; nada durante el entreno. Con «reducir movimiento», quieto.

## No hacer
Negro o blanco puros, neones, cristal, degradados fuera de las escenas de la escultura, antetítulos en mayúsculas pequeñas, emojis, rayas largas.

## Provisional
- Mascota, logo, insignias e iconos grandes: reconstrucción hecha con ChatGPT, fiel al original aprobado.
- La anatomía sigue pequeña (hasta 78 px de alto).
- No hay vista trasera ni modelo 3D de la mascota.
- La anatomía no es interactiva (el mapa de músculos sigue siendo el muñeco).
- El nombre no está comprobado en el registro de marcas.

## Color: Arena dorada (definitiva, 26-dic)
Variables en `marca.css`: `--dorado` #E0B986 (botones, pestañas, tics, progreso, gráficas, iconos activos), `--marfil-dest` #F1D9B6 (textos destacados en oscuro), `--tostado` #956A43 (selección en claro), `--mineral` #F5D9B1 (referencia). Fondos, tarjetas y textos secundarios no cambian. `--ac-letra` #7D5633: mismo tostado algo más oscuro, solo para letra pequeña en claro (contraste). Mascotas: PNG/webp originales, sin filtros.
