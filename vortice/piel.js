/* ================= ESTILOS: Roca y Desierto =================
   Los colores y las formas están en marca/marca.css, marca/desierto.css y desierto.css.
   Aquí, solo lo que se dibuja desde JavaScript. Para añadir otro estilo: una entrada más y su CSS. */
'use strict';
const PIELES = {
  roca: {
    nombre: 'Roca',
    sub: 'Piedra y espiral',
    paisaje: null,
    piedra: ['#F5D9B1', '#F2C98F', '#E0B986', '#C99B69', '#7D531F'],
    rangos: ['#A39C91', '#B8AC98', '#C9AE8A', '#DDB07C', '#F2C98F', '#F9E4C6', '#F8F3EB'],
  },
  desierto: {
    nombre: 'Desierto',
    sub: 'Pizarra, ruinas y luz baja',
    paisaje: ['marca/desierto/abierto.webp', 'marca/desierto/sala.webp'],
    piedra: ['#F3D3AC', '#F1C087', '#E0B986', '#C99B69', '#7C4C1D'],
    rangos: ['#98A5A8', '#B8AC98', '#C9AE8A', '#DDB07C', '#F1C087', '#F9E4C6', '#F6F1E8'],
  },
};
/* el enlace del desierto empieza en Desierto; el normal, en Roca. Manda lo que se elija en Ajustes */
const PIEL_BASE = document.documentElement.dataset.pielBase || 'roca';
const pielPuesta = () => (PIELES[D.aj.piel] ? D.aj.piel : PIEL_BASE);
const piel = () => PIELES[pielPuesta()];
