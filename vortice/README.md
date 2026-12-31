# AYRON

App de gimnasio (PWA) en HTML, CSS y JavaScript, sin dependencias ni compilación.

- `index.html`: la portada. `app.html`: la app.
- `../desierto/`: la misma app entrando con el estilo Desierto. **No se edita**: la genera `herramientas/preparar.py`.

## Dónde está cada cosa (en orden de carga)
| Archivo | Qué lleva |
|---|---|
| `piel.js`, `marca/`, `desierto.css` | Estilos Roca y Desierto: colores, letras y formas |
| `ejercicios.js`, `rangos.js`, `mascota.js`, `cuerpo.js` | Lista de ejercicios, niveles de fuerza, escultura y mapa de músculos |
| `datos.js`, `guardado.js` | Rutinas de fábrica; leer, guardar y recuperar los entrenos |
| `utiles.js`, `calculos.js`, `graficos.js` | Fechas y textos, cuentas del gimnasio, gráficas |
| `navegacion.js`, `hoja.js` | Pestañas, transiciones, ventanas que suben y tema |
| `hoy.js`, `entreno.js` | Pantalla Hoy y entreno en marcha |
| `rutinas.js`, `rutina-editar.js`, `editor.js` | Rutina |
| `progreso.js`, `progreso-base.js` | Progreso |
| `resumen.js`, `rewind.js`, `video.js` | Recuento del mes y del año, y el vídeo para compartirlo |
| `perfil.js`, `pantallas.js` | Perfil y Ajustes |
| `chat.js`, `importar.js`, `avisos.js` | Preguntar, importar notas o Excel, avisos |
| `arranque.js` | Enlaces con datos y puesta en marcha (va el último) |
| `sw-comun.js` | Uso sin conexión |

## Reglas
- La clave `serie.prueba.vortice` no se cambia: ahí están los entrenos en los móviles.
- Un cambio en la forma de los datos va en `ponAlDia()` (`guardado.js`) y tiene que poder repetirse sin estropear nada.
- Nunca se suben entrenos reales: las pruebas usan `pruebas/ejemplo.py`.

## Probar y publicar
1. Servir la carpeta de encima en `localhost:8765`.
2. `python pruebas/guardado.py` y `python pruebas/funciones.py b` (también `c` y `d`).
3. `python herramientas/preparar.py <versión>`: pone la versión, rehace la lista sin conexión y la carpeta `desierto/`.
4. Subir `vortice/` y `desierto/` juntas.
