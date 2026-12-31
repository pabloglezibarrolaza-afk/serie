'use strict';
const avisarBicho = (ev, dato) => {
  try {
    window.bicho && window.bicho(ev, dato);
  } catch {}
};
// ================= datos =================
// rutina de fábrica (23-nov): lun Brazo 1, mié Pecho y espalda 1, jue Brazo 2, sáb Pierna, dom Pecho y espalda 2
const BRAZO_EJ = [
  ['press_militar_maquina', 'Press militar en máquina', 2, '8-12', ''],
  ['curl_biceps_maquina', 'Curl bíceps en máquina', 2, '10-12', ''],
  ['press_frances', 'Press francés', 2, '10-15', ''],
  ['curl_biceps_inclinado', 'Curl bíceps inclinado con mancuernas', 2, '8-12', ''],
  ['extensiones_triceps', 'Extensión de tríceps en polea', 2, '10-12', ''],
  ['elevaciones_laterales', 'Elevaciones laterales', 2, '11-13', ''],
];
const RUTINA_BASE = {
  orden: ['BR1', 'PE1', 'BR2', 'PI', 'PE2'],
  objetivo: 5,
  semana: ['PE2', 'BR1', '', 'PE1', 'BR2', '', 'PI'],
  dias: [
    {
      id: 'PE1',
      nombre: 'Pecho y espalda 1',
      ejercicios: [
        ['press_pecho_maquina', 'Press pecho en máquina', 2, '9-12', ''],
        ['remo_bajo_maquina', 'Remo bajo', 2, '10-12', ''],
        ['peck_deck', 'Pec deck', 2, '8-11', ''],
        ['remo_en_t', 'Remo en T', 2, '7-12', ''],
        ['hombro_posterior', 'Hombro posterior', 3, '10-20', ''],
        ['abs_maquina', 'Abdominales en máquina', 3, '15-20', ''],
      ],
    },
    {
      id: 'PE2',
      nombre: 'Pecho y espalda 2',
      ejercicios: [
        ['press_inclinado_maquina', 'Press inclinado en máquina', 2, '11-13', ''],
        ['remo_gironda_amplio', 'Remo gironda agarre amplio', 2, '9-12', ''],
        ['remo_maquina', 'Remo en máquina', 2, '8-12', ''],
        ['peck_deck', 'Pec deck', 2, '8-11', ''],
        ['hombro_posterior', 'Hombro posterior', 3, '10-20', ''],
        ['abs_maquina', 'Abdominales en máquina', 3, '15-20', ''],
      ],
    },
    {
      id: 'PI',
      nombre: 'Pierna',
      ejercicios: [
        ['prensa', 'Prensa', 2, '8-13', ''],
        ['extension_cuadriceps', 'Extensión de cuádriceps', 2, '8-12', ''],
        ['femoral_sentado', 'Femoral sentado', 2, '8-12', ''],
        ['abducciones', 'Culete (abductores, abrir)', 2, '12-14', ''],
        ['aductores', 'Aductores (cerrar)', 2, '12-14', ''],
      ],
    },
    { id: 'BR1', nombre: 'Brazo 1', ejercicios: BRAZO_EJ },
    { id: 'BR2', nombre: 'Brazo 2', ejercicios: BRAZO_EJ },
  ].map((d) => ({ ...d, ejercicios: d.ejercicios.map(([id, nombre, series, reps, notas]) => ({ id, nombre, series, reps, notas })) })),
};

// para todo el mundo: la app empieza VACÍA y se elige una rutina de ejemplo, se monta a mano o se carga un enlace
const RUTINA_VACIA = { orden: [], objetivo: 4, semana: null, dias: [] };
const mkRut = (semana, dias) => ({
  orden: dias.map((d) => d[0]),
  objetivo: semana.filter(Boolean).length,
  semana,
  dias: dias.map(([id, nombre, ejs]) => ({
    id,
    nombre,
    ejercicios: ejs.map(([eid, n, se, re]) => ({ id: eid, nombre: n, series: se, reps: re, notas: '' })),
  })),
});
const PLANTILLAS = [
  {
    id: 'cc',
    nombre: 'Cuerpo completo',
    sub: '3 días · lun, mié, vie · para empezar',
    r: mkRut(
      ['', 'CA', '', 'CB', '', 'CA', ''],
      [
        [
          'CA',
          'Cuerpo completo A',
          [
            ['sentadilla', 'Sentadilla', 3, '6-10'],
            ['press_banca', 'Press banca', 3, '6-10'],
            ['remo_barra', 'Remo con barra', 3, '8-12'],
            ['press_militar', 'Press militar', 2, '8-12'],
            ['curl_biceps', 'Curl de bíceps', 2, '10-12'],
            ['abdominales', 'Abdominales', 2, '12-15'],
          ],
        ],
        [
          'CB',
          'Cuerpo completo B',
          [
            ['peso_muerto_rumano', 'Peso muerto rumano', 3, '8-10'],
            ['press_inclinado_mancuernas', 'Press inclinado con mancuernas', 3, '8-12'],
            ['jalon_pecho', 'Jalón al pecho', 3, '8-12'],
            ['prensa', 'Prensa', 2, '10-12'],
            ['elevaciones_laterales', 'Elevaciones laterales', 2, '12-15'],
            ['extension_triceps_polea', 'Extensión de tríceps en polea', 2, '10-12'],
          ],
        ],
      ],
    ),
  },
  {
    id: 'tp',
    nombre: 'Torso / Pierna',
    sub: '4 días · lun, mar, jue, vie',
    r: mkRut(
      ['', 'T1', 'P1', '', 'T2', 'P2', ''],
      [
        [
          'T1',
          'Torso 1',
          [
            ['press_banca', 'Press banca', 3, '6-10'],
            ['remo_barra', 'Remo con barra', 3, '8-10'],
            ['press_militar', 'Press militar', 2, '8-12'],
            ['jalon_pecho', 'Jalón al pecho', 2, '8-12'],
            ['curl_biceps', 'Curl de bíceps', 2, '10-12'],
            ['extension_triceps_polea', 'Extensión de tríceps en polea', 2, '10-12'],
          ],
        ],
        [
          'P1',
          'Pierna 1',
          [
            ['sentadilla', 'Sentadilla', 3, '6-10'],
            ['peso_muerto_rumano', 'Peso muerto rumano', 3, '8-10'],
            ['extension_cuadriceps', 'Extensión de cuádriceps', 2, '10-15'],
            ['femoral_tumbado', 'Femoral tumbado', 2, '10-15'],
            ['gemelos', 'Gemelos', 3, '10-15'],
          ],
        ],
        [
          'T2',
          'Torso 2',
          [
            ['press_inclinado_mancuernas', 'Press inclinado con mancuernas', 3, '8-12'],
            ['remo_bajo', 'Remo bajo', 3, '8-12'],
            ['dominadas', 'Dominadas', 2, '6-10'],
            ['elevaciones_laterales', 'Elevaciones laterales', 3, '12-15'],
            ['pec_deck', 'Pec deck', 2, '10-15'],
            ['press_frances', 'Press francés', 2, '10-12'],
          ],
        ],
        [
          'P2',
          'Pierna 2',
          [
            ['prensa', 'Prensa', 3, '8-12'],
            ['hip_thrust', 'Hip thrust', 3, '8-12'],
            ['femoral_sentado', 'Femoral sentado', 2, '10-15'],
            ['zancadas', 'Zancadas', 2, '10-12'],
            ['abdominales', 'Abdominales', 3, '12-15'],
          ],
        ],
      ],
    ),
  },
  {
    id: 'etp',
    nombre: 'Empuje / Tirón / Pierna',
    sub: '3 días · lun, mié, vie',
    r: mkRut(
      ['', 'EM', '', 'TI', '', 'PI', ''],
      [
        [
          'EM',
          'Empuje',
          [
            ['press_banca', 'Press banca', 3, '6-10'],
            ['press_militar', 'Press militar', 3, '8-10'],
            ['press_inclinado_mancuernas', 'Press inclinado con mancuernas', 2, '8-12'],
            ['elevaciones_laterales', 'Elevaciones laterales', 3, '12-15'],
            ['extension_triceps_polea', 'Extensión de tríceps en polea', 3, '10-12'],
          ],
        ],
        [
          'TI',
          'Tirón',
          [
            ['jalon_pecho', 'Jalón al pecho', 3, '8-12'],
            ['remo_barra', 'Remo con barra', 3, '8-10'],
            ['remo_bajo', 'Remo bajo', 2, '10-12'],
            ['hombro_posterior', 'Hombro posterior', 2, '12-15'],
            ['curl_biceps', 'Curl de bíceps', 3, '10-12'],
          ],
        ],
        [
          'PI',
          'Pierna',
          [
            ['sentadilla', 'Sentadilla', 3, '6-10'],
            ['peso_muerto_rumano', 'Peso muerto rumano', 3, '8-10'],
            ['prensa', 'Prensa', 2, '10-12'],
            ['femoral_sentado', 'Femoral sentado', 2, '10-15'],
            ['gemelos', 'Gemelos', 3, '10-15'],
          ],
        ],
      ],
    ),
  },
];
