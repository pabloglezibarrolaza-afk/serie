'use strict';
// ================= RUTINA =================
function hojaEtapa(i) {
  const l = etapas(),
    e = l[i];
  if (!e) return;
  const rg = rangoEtapa(i),
    n = fechasEntreno().filter((x) => enRango(x, rg)).length;
  const min = i > 0 ? l[i - 1].desde : '',
    max = i < l.length - 1 ? l[i + 1].desde : '';
  abrirHoja(`<div class="eyebrow">${e.actual ? 'Rutina actual' : 'Rutina anterior'} · ${n} entreno${n === 1 ? '' : 's'}</div><h1 style="margin-bottom:12px">${esc(e.nombre)}</h1>
   <div class="card"><div class="form"><div><label>Nombre</label><input id="etNom" value="${esc(e.nombre)}" maxlength="30"></div>
   ${i > 0 ? `<div><label>Empieza el</label><input id="etDesde" type="date" value="${esc(e.desde)}"></div>` : ''}</div>
   <button class="btn pri" id="etOk" style="margin-top:10px;width:100%">Guardar</button></div>
   ${!e.actual ? `<h2>Sus días</h2><div class="card etapa-dias">${(e.rutina?.dias || []).map((d) => `<div><b>${esc(d.nombre)}</b><p class="texto">${d.ejercicios.map((x) => esc(x.nombre)).join(' · ')}</p></div>`).join('') || '<p class="texto">Sin días guardados.</p>'}</div>` : ''}
   <div class="stack" style="margin-top:14px">${!e.actual ? `<button class="btn pri" id="etVolver">Usar esta rutina</button>` : ''}<button class="btn" id="etVer">Ver su progreso</button>
   ${!e.actual ? `<button class="btn peligro" id="etQuitar">${i === 0 ? 'Juntarla con la siguiente' : 'Juntarla con la anterior'}</button><p class="texto" style="font-size:12px">No se borra ningún entreno: solo deja de ser una rutina aparte.</p>` : ''}</div>`);
  $('#etOk').onclick = () => {
    const nom = $('#etNom').value.trim() || e.nombre,
      de = $('#etDesde') ? $('#etDesde').value : e.desde;
    if (i > 0 && (!de || (min && de < min) || (max && de > max))) {
      toast(`La fecha tiene que ir entre ${fechaLarga(min) || 'el principio'} y ${fechaLarga(max) || 'hoy'}`);
      return;
    }
    if (e.actual) {
      D.rutina.nombre = nom;
      D.rutina.desde = de;
    } else {
      D.etapas[i].nombre = nom;
      D.etapas[i].desde = de;
    }
    guardar();
    cerrarHoja();
    pintar();
    toast('Guardado');
  };
  const vv = $('#etVolver');
  if (vv)
    vv.onclick = () => {
      if (!(e.rutina?.dias || []).length) {
        toast('Esta rutina no tiene días guardados');
        return;
      }
      ponerRutina(i);
    };
  $('#etVer').onclick = () => {
    progEtapa = String(i);
    cerrarHoja();
    pestana = 'progreso';
    pintar();
    window.scrollTo(0, 0);
  };
  const q = $('#etQuitar');
  if (q)
    q.onclick = async () => {
      if (!(await pregunta(`¿Juntar «${e.nombre}» con la ${i === 0 ? 'siguiente' : 'anterior'}?`, 'Los entrenos no se borran.', 'Juntar')))
        return;
      if (i === 0) {
        const sig = l[1];
        if (sig.actual) D.rutina.desde = e.desde;
        else D.etapas[1].desde = e.desde;
      }
      D.etapas.splice(i, 1);
      progEtapa = 'todo';
      guardar();
      cerrarHoja();
      pintar();
      toast('Hecho');
    };
}
/* cambiar de rutina sin perder ninguna: la que llevas se guarda siempre y la elegida pasa a ser la actual desde hoy */
const baseRut = (n) => String(n).replace(/ \(vuelta( \d+)?\)$/, '');
function rutinasGuardadas() {
  // la versión más reciente de cada una (volver a una rutina crea otra etapa con el mismo nombre)
  const l = etapas(),
    ult = l.length - 1,
    m = new Map();
  m.set(baseRut(l[ult].nombre), ult);
  for (let i = ult - 1; i >= 0; i--) {
    const b = baseRut(l[i].nombre),
      k = m.get(b);
    if (k == null) m.set(b, i);
    else if (l[i].nombre === b && l[k].nombre === b) m.set(b + '|' + i, i);
  }
  return [...m.values()].map((i) => ({ i, e: l[i], actual: i === ult }));
}
function ponerRutina(i) {
  const e = etapas()[i];
  if (!e || e.actual) return;
  if (!(e.rutina?.dias || []).length) {
    toast('Esta rutina no tiene días guardados');
    return;
  }
  const cp = JSON.parse(JSON.stringify(e.rutina)),
    nom = baseRut(e.nombre),
    v = D.rutina;
  // si la actual se puso hoy, no se ha usado y es igual que otra ya guardada, no hace falta guardarla otra vez
  const igual = (o) => JSON.stringify([o?.dias, o?.semana, o?.objetivo]) === JSON.stringify([v.dias, v.semana, v.objetivo]);
  const sobra =
    v.desde >= hoy() && (!dias().length || (D.etapas || []).some((x) => baseRut(x.nombre) === baseRut(v.nombre) && igual(x.rutina)));
  if (!sobra) nuevaEtapa(nom, hoy(), false);
  D.rutina = { ...cp, nombre: `${nom} (vuelta)`, desde: hoy() };
  D.hoyDia = null;
  rutW = rutD = null;
  rutEditar = false;
  guardar();
  cerrarHoja();
  pestana = 'rutina';
  pintar();
  window.scrollTo(0, 0);
  toast(`Ahora llevas ${nom}. La otra se queda guardada`);
}
function hojaRutinas() {
  const l = rutinasGuardadas();
  abrirHoja(`<h1>Cambiar de rutina</h1><p class="texto sangria">Ninguna se borra. La que dejas se queda aquí, con sus entrenos y su progreso.</p>
   <div class="lista">${l
     .map(({ i, e, actual }) => {
       const ds = e.rutina?.dias || [],
         n = ds.reduce((a, d) => a + d.ejercicios.length, 0);
       return `<div class="item rut-op"><button class="c" data-etapa2="${i}"><b>${esc(baseRut(e.nombre))}</b><small>${ds.length ? `${plur(ds.length, 'sesión', 'sesiones')} · ${plur(n, 'ejercicio')}` : 'Sin días guardados'}</small></button>${actual ? '<span class="etq">La que llevas</span>' : ds.length ? `<button class="btn mini" data-usar="${i}">Usar</button>` : ''}</div>`;
     })
     .join('')}</div>
   <button class="btn pri" id="nuevaRut2" style="margin-top:14px">Crear otra rutina</button>`);
  document.querySelectorAll('[data-usar]').forEach((b) => (b.onclick = () => ponerRutina(+b.dataset.usar)));
  document.querySelectorAll('[data-etapa2]').forEach((b) => (b.onclick = () => hojaEtapa(+b.dataset.etapa2)));
  $('#nuevaRut2').onclick = hojaNuevaRutina;
}
function hojaNuevaRutina() {
  const l = etapas(),
    ult = l[l.length - 1].desde;
  abrirHoja(`<div class="eyebrow">Rutina nueva</div><h1 style="margin-bottom:6px">Empezar otra rutina</h1>
   <p class="texto" style="margin-bottom:12px">La de ahora (${esc(l[l.length - 1].nombre)}) se queda guardada con todos sus entrenos, y verás el progreso de cada una por separado.</p>
   <div class="card"><div class="form"><div><label>Nombre</label><input id="nrNom" value="Rutina ${l.length + 1}" maxlength="30"></div><div><label>Empieza el</label><input id="nrDesde" type="date" value="${hoy()}"></div></div></div>
   <div class="stack" style="margin-top:12px"><button class="btn pri" id="nrCopia">Copiar la actual y cambiarla</button><button class="btn" id="nrVacia">Empezar de cero</button></div>`);
  const crear = (copiar) => {
    const nom = $('#nrNom').value.trim() || `Rutina ${l.length + 1}`,
      de = $('#nrDesde').value || hoy();
    if (ult && (de < ult || (de === ult && ult < hoy()))) {
      toast(`Tiene que empezar después del ${fechaLarga(ult)}`);
      return;
    }
    nuevaEtapa(nom, de, copiar);
    cerrarHoja();
    pintar();
    window.scrollTo(0, 0);
    toast(copiar ? 'Rutina nueva: cambia lo que quieras abajo' : 'Rutina nueva: añade tus días abajo');
  };
  $('#nrCopia').onclick = () => crear(true);
  $('#nrVacia').onclick = () => crear(false);
}
