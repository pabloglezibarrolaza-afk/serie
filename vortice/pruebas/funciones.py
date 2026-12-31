"""Calentamiento / al fallo, RIR, corregir y añadir entrenos, descanso y subida por ejercicio, copia y CSV.
Uso: python pruebas/funciones.py [b|c|d]"""
import json, os, sys, datetime as dt
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
AQUI = os.path.dirname(os.path.abspath(__file__))
B = 'http://localhost:8765/vortice/'; VIEJA = os.path.join(AQUI, 'copia antes de funciones 30dic')
errs = []; parte = sys.argv[1] if len(sys.argv) > 1 else 'a'
def ok(n, c, x=''): print('OK ' if c else 'NO ', n, x)
hoy = dt.date.today(); D_ = lambda n: (hoy - dt.timedelta(n)).isoformat()
S = lambda kg, reps, **k: dict(kg=kg, reps=reps, **k)
def reg(dias, ej, series, dia='X'):
    return dict(fecha=D_(dias), dia=dia, ej=ej, nombre={'press_banca': 'Press banca', 'curl_barra': 'Curl con barra'}[ej], series=series)
def datos(regs, **aj):
    rut = dict(orden=['X'], objetivo=2, semana=None, dias=[dict(id='X', nombre='Día de prueba', ejercicios=[
        dict(id='press_banca', nombre='Press banca', series=2, reps='6-10', notas=''), dict(id='curl_barra', nombre='Curl con barra', series=2, reps='8-12', notas='')])])
    ses = []
    for f in sorted({r['fecha'] for r in regs}):
        ses.append(dict(fecha=f, dia='X', min=50, series=sum(len(r['series']) for r in regs if r['fecha'] == f), vol=0, prs=[]))
    return dict(v=1, rutina=rut, regs=sorted(regs, key=lambda r: r['fecha']), sesiones=ses, vistoIntro=True, saltarCarga=True, quien='Prueba', sexo='h', peso=[dict(fecha=D_(60), kg=75)],
                aj=dict(descanso=180, inc=2.5, barra=20, **aj))
BASICOS = [reg(21, 'press_banca', [S(50, 8), S(50, 8)]), reg(21, 'curl_barra', [S(20, 10), S(20, 10)]),
           reg(14, 'press_banca', [S(55, 8), S(55, 7)]), reg(14, 'curl_barra', [S(22.5, 10), S(22.5, 9)]),
           reg(7, 'press_banca', [S(60, 8), S(60, 8)]), reg(7, 'curl_barra', [S(25, 9), S(25, 8)])]

with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True, args=['--mute-audio'])
    def abre(d=None, q='', vieja=False, w=390):
        c = b.new_context(viewport={'width': w, 'height': 844}, has_touch=True, service_workers='block', reduced_motion='reduce', accept_downloads=True)
        c.add_init_script("sessionStorage.setItem('labra.entrada','1'); Object.defineProperty(navigator,'canShare',{value:undefined,configurable:true});"
                          "window.__persist=0; if (navigator.storage) navigator.storage.persist=()=>{window.__persist++; return Promise.resolve(true)};")
        if d is not None:
            c.add_init_script("if(!localStorage.getItem('serie.prueba.vortice'))localStorage.setItem('serie.prueba.vortice',%s)" % json.dumps(json.dumps(d)))
        if vieja:
            def ruta(r):
                rel = r.request.url.split('/vortice/', 1)[1].split('?')[0]; f = os.path.join(VIEJA, *rel.split('/'))
                r.fulfill(path=f) if os.path.isfile(f) else r.continue_()
            c.route('**/vortice/**', ruta)
        g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        g.goto(B + 'app.html' + q); g.wait_for_timeout(1800); g.evaluate("document.querySelector('.pantalla')?.remove()"); return g
    def recarga(g): g.reload(); g.wait_for_timeout(1500); g.evaluate("document.querySelector('.pantalla')?.remove()")
    def clic(g, sel, ms=350): g.locator(sel).first.click(); g.wait_for_timeout(ms)
    # todas las cifras que salen de los datos
    CIFRAS = """()=>{const A=analisis(), R=rangos(), ejs=dias().flatMap(d=>d.ejercicios);
      return {vol:volumen(D.regs), series:nSeries(D.regs), fechas:fechasEntreno(), semana:semanaActual(), logros:statsLogros(), tiene:Object.keys(D.logros||{}).sort(), etapa:etapaMascota(D),
        sube:A.sube, ejs:A.ejs.map(e=>[e.id,e.ahora,e.base,e.kgMax]), rango:[R.nota, R.ejs.map(e=>[e.id,e.v,e.dias])], mejor:ejs.map(e=>mejor(e.id)),
        sug:ejs.map(e=>sugerir(e,ultima(e.id))), ultima:ejs.map(e=>{const u=ultima(e.id);return u&&[u.fecha,txtSeries(u.series)]}), musculo:seriesPorMusculo(D.regs),
        prs:D.regs.flatMap(r=>r.series.filter(s=>s.pr).map(s=>[r.fecha,r.ej,s.kg,s.reps])), ses:D.sesiones.map(s=>[s.fecha,s.dia,s.series,s.vol,s.prs,s.pts??null]),
        resumen:[...new Set(D.regs.map(r=>r.fecha.slice(0,7)))].map(m=>{const x=datosResumen(m);return x&&[x.series,x.fechas.length,x.prs,x.racha,x.mo]})}}"""
    def textos(g):
        out = {}
        for k, v in (('hoy', "pestana='entreno'"), ('resumen', "pestana='progreso';progTiempo='resumen';progPer='todo'"), ('fuerza', "pestana='progreso';progTiempo='fuerza'"),
                     ('historial', "pestana='progreso';progTiempo='historial'"), ('logros', "pestana='progreso';progTiempo='logros'"), ('perfil', "pestana='mas'")):
            g.evaluate(v + ";pintar()"); g.wait_for_timeout(200)
            out[k] = g.evaluate("(()=>{const a=document.querySelector('#app').cloneNode(true); a.querySelectorAll('.pg-nuevo,.tio,.c3d').forEach(x=>x.remove()); document.body.append(a); const t=a.innerText.replace(' y las repeticiones que te quedaban',''); a.remove(); return t})()")
        return out

    if parte == 'a':
        # los mismos datos con calentamientos por todas partes: ni una cifra cambia
        conC = json.loads(json.dumps(BASICOS))
        for r in conC: r['series'] = [S(200, 20, tipo='c')] + r['series'] + [S(1, 1, tipo='c')]
        conC += [reg(3, 'press_banca', [S(300, 30, tipo='c')]), reg(2, 'curl_barra', [S(90, 30, tipo='c')])]
        d2 = datos(conC); d2['sesiones'] = datos(BASICOS)['sesiones']
        g1 = abre(datos(BASICOS)); g2 = abre(d2)
        for g in (g1, g2): g.evaluate("recalcularRecords();D.logrosV=0;D.logros={};revisarLogros(true);pintar()")
        c1, c2 = g1.evaluate(CIFRAS), g2.evaluate(CIFRAS)
        ok('calentamientos: ninguna cifra cambia (kilos, series, récords, fuerza, músculos, logros, puntos, sugerencia, última vez)', c1 == c2, str([(k, c1[k], c2[k]) for k in c1 if c1[k] != c2[k]])[:600])
        ok('cifras esperadas', c1['vol'] == 3837.5 and c1['series'] == 12 and len(c1['fechas']) == 3, f"vol {c1['vol']} series {c1['series']} fechas {len(c1['fechas'])}")
        t1, t2 = textos(g1), textos(g2)
        ok('calentamientos: las pantallas dicen lo mismo', t1 == t2, str([k for k in t1 if t1[k] != t2[k]]))
        g2.evaluate("hojaEjercicio('press_banca','Press banca')"); g2.wait_for_timeout(300)
        ok('historial del ejercicio: se ven con C y apagados', g2.locator('#hoja .ser.cal').count() >= 6 and g2.locator('#hoja .ser.cal').first.inner_text().startswith('C '), g2.locator('#hoja .lista .item').first.inner_text().replace('\n', ' '))
        g2.evaluate("hojaSesion('%s')" % D_(3)); g2.wait_for_timeout(300)
        ok('día con solo calentamiento: no es ejercicio hecho', '0 ejercicios · 0 series' in g2.inner_text('#hoja'))

        # en el entreno
        g = abre(datos(BASICOS)); clic(g, '#empezar', 700)
        card = g.locator('.ej[data-ej=press_banca]'); hechas = lambda: g.evaluate("hechasDe({id:'press_banca'})")
        card.locator('button.n').first.click(); g.wait_for_timeout(200)
        ok('tocar el número: tres opciones', card.locator('.tmenu button').all_inner_texts() == ['Normal', 'Calentamiento', 'Al fallo'])
        alto = card.locator('.tmenu button').first.bounding_box(); nb = card.locator('button.n').first.bounding_box()
        ok('zonas de 44 px', alto['height'] >= 44 and nb['height'] >= 44 and nb['width'] + 18 >= 44, f"{alto['height']} {nb['width']}")
        card.locator('[data-tp=c]').click(); g.wait_for_timeout(300)
        f0 = card.locator('.fila').first
        ok('pasa a C, con la mitad y 10 reps, y no gasta serie', f0.locator('.n').inner_text() == 'C' and [f0.locator('input').nth(i).input_value() for i in (0, 1)] == ['30', '10'] and card.locator('.fila').count() == 3,
           str([card.locator('.fila .n').all_inner_texts(), f0.locator('input').first.input_value()]))
        card.locator('[data-ok="0"]').click(); g.wait_for_timeout(600)
        ok('marcada: no cuenta', hechas() == 0 and card.locator('.cuenta').inner_text() == '0/2' and g.evaluate("volumen(D.regs.filter(r=>r.fecha===hoy()))") == 0 and g.evaluate("regHoy('press_banca').series[0].tipo") == 'c')
        # al fallo, antes de marcar
        card.locator('.fila.sig button.n').click(); card.locator('[data-tp=f]').click(); g.wait_for_timeout(300)
        card.locator('.fila.sig .ok').click(); g.wait_for_timeout(600)
        ok('al fallo cuenta como normal y se ve F', hechas() == 1 and card.locator('.fila.hecha .n').nth(1).inner_text().endswith('F') and g.evaluate("regHoy('press_banca').series[1].tipo") == 'f')
        # cambiar después: normal -> calentamiento -> normal
        card.locator('.fila[data-i="1"] button.n').click(); card.locator('[data-tp=c]').click(); g.wait_for_timeout(300); a1 = hechas()
        card.locator('.fila[data-i="1"] button.n').click(); card.locator('[data-tp=n]').click(); g.wait_for_timeout(300)
        ok('se cambia también después de marcar', a1 == 0 and hechas() == 1 and g.evaluate("'tipo' in regHoy('press_banca').series[1]") is False)
        # serie de calentamiento desde Más, en otro ejercicio
        c2_ = g.locator('.ej[data-ej=curl_barra]'); c2_.locator('.fila.sig .ok').click(); g.wait_for_timeout(600)
        c2_.locator('[data-otros]').click(); g.wait_for_timeout(300); clic(g, '#hoja [data-op=cal]', 500)
        f0 = c2_.locator('.fila').first
        ok('Más > calentamiento: la primera, 12,5 kg x 10', f0.locator('.n').inner_text() == 'C' and [f0.locator('input').nth(i).input_value() for i in (0, 1)] == ['12,5', '10'] and c2_.locator('.cuenta').inner_text() == '1/2' and c2_.locator('.fila').count() == 3,
           str([c2_.locator('.fila .n').all_inner_texts(), f0.locator('input').first.input_value()]))
        recarga(g); c2_ = g.locator('.ej[data-ej=curl_barra]')
        ok('recarga: sigue pendiente', c2_.locator('.fila').first.locator('.n').inner_text() == 'C')
        c2_.locator('[data-ok=c0]').click(); g.wait_for_timeout(600)
        ok('al marcarla queda delante y no cuenta', g.evaluate("regHoy('curl_barra').series.map(s=>s.tipo||'n').join()") == 'c,n' and c2_.locator('.cuenta').inner_text() == '1/2' and not g.evaluate("regHoy('curl_barra').series[0].pr"))
        c2_.locator('.fila[data-i="0"] .ok').click(); g.wait_for_timeout(600)
        ok('deshacer: vuelve delante', g.evaluate("[regHoy('curl_barra').series.length,pendCal.curl_barra].join()") == '1,1' and c2_.locator('.fila').first.locator('.n').inner_text() == 'C')
        c2_.locator('.fila').first.locator('button.n').click(); c2_.locator('[data-tp=x]').click(); g.wait_for_timeout(400)
        ok('y se puede quitar', c2_.locator('.fila').count() == 2)
        g.context.close()
        g = abre(datos(BASICOS)); clic(g, '#empezar', 700); card = g.locator('.ej[data-ej=press_banca]')
        card.locator('[data-otros]').click(); clic(g, '#hoja [data-op=cal]', 400); card.locator('[data-ok=c0]').click(); g.wait_for_timeout(500)
        ok('solo calentamientos: ni hecho ni «Guardar entreno»', g.locator('#guardarEnt').count() == 0 and g.inner_text('#terminar') == 'Cancelar' and g.evaluate("fechasEntreno().length") == 3)
        clic(g, '#terminar'); ok('Cancelar no crea entreno', g.evaluate("D.sesiones.length") == 3)

    if parte == 'b':
        g = abre(datos(BASICOS)); clic(g, '#empezar', 700); card = g.locator('.ej[data-ej=press_banca]')
        card.locator('.fila.sig .ok').click(); g.wait_for_timeout(600)
        ok('RIR apagado de serie: no sale', g.locator('.rir').count() == 0)
        card.locator('.fila[data-i="0"] .ok').click(); g.wait_for_timeout(500)
        g.evaluate("cerrarD();D.activa=null;guardar();pestana='mas';pintar()"); clic(g, '[data-aj=ajustes]')
        sw = g.locator('#hoja [data-rir]')
        ok('interruptor en Ajustes con su línea', sw.inner_text().split('\n')[:2] == ['Repeticiones en reserva', 'Al marcar una serie, apunta cuántas te quedaban'] and sw.get_attribute('aria-checked') == 'false')
        sw.click(); g.wait_for_timeout(200); ok('encendido', sw.get_attribute('aria-checked') == 'true' and g.evaluate("D.aj.rir") is True)
        clic(g, '#hoja [data-cerrar]'); clic(g, 'nav [data-t=entreno]', 500); clic(g, '#empezar', 700)
        card = g.locator('.ej[data-ej=press_banca]'); antes = card.locator('.fila[data-i="0"]').bounding_box()
        card.locator('.fila.sig .ok').click(); g.wait_for_timeout(700)
        despues = card.locator('.fila[data-i="0"]').bounding_box(); rir = card.locator('.rir').bounding_box(); sig = card.locator('.fila.sig .ok').bounding_box(); des = g.locator('#descanso').bounding_box()
        ok('sale debajo: 0 1 2 3+', card.locator('.rir [data-rv]').all_inner_texts() == ['0', '1', '2', '3+'])
        ok('la fila tocada no se mueve', abs(antes['y'] - despues['y']) < 2, f"{antes['y']:.0f} {despues['y']:.0f}")
        ok('no tapa el siguiente ✓ y el descanso no lo tapa', rir['y'] + rir['height'] <= sig['y'] + 1 and sig['y'] + sig['height'] <= des['y'], f"rir {rir['y']+rir['height']:.0f} sig {sig['y']:.0f} desc {des['y']:.0f}")
        ok('nada bajo el ✓ (un doble toque no apunta un RIR)', max(x['x'] + x['width'] for x in [card.locator('.rir [data-rv]').nth(3).bounding_box()]) <= card.locator('.fila[data-i="0"] .ok').bounding_box()['x'])
        ok('44 px', card.locator('.rir [data-rv]').first.bounding_box()['width'] >= 44 and rir['height'] >= 44, str(card.locator('.rir [data-rv]').first.bounding_box()['width']))
        card.locator('[data-rv="2"]').click(); g.wait_for_timeout(200)
        ok('guarda rir 2', g.evaluate("regHoy('press_banca').series[0].rir") == 2)
        card.locator('.fila.sig .ok').click(); g.wait_for_timeout(700)
        ok('ignorarlo: no guarda nada', g.evaluate("'rir' in regHoy('press_banca').series[1]") is False and g.locator('.rir').count() == 1)
        g.evaluate("hojaEjercicio('press_banca','Press banca')"); g.wait_for_timeout(300)
        ok('historial: RIR 2', 'RIR 2' in g.inner_text('#hoja .lista .item >> nth=0')); clic(g, '#hoja [data-cerrar]')
        sug = lambda rir, **k: g.evaluate("s=>sugerir({id:'press_banca',reps:'6-10'},{series:[s]})", dict(kg=60, reps=8, **k, **({} if rir is None else {'rir': rir})))
        ok('sugerencia: sin RIR igual que antes', sug(None) == dict(kg=60, reps=10, subir=False), str(sug(None)))
        ok('sugerencia: 8 reps + 2 en reserva llegan al tope y sube', sug(2)['subir'] and sug(2)['kg'] == 65, str(sug(2)))
        ok('sugerencia: con 1 no llega', sug(1) == sug(None)); ok('al fallo = RIR 0', sug(None, tipo='f') == sug(None))
        ok('calentamiento no lleva RIR', g.evaluate("(()=>{const s=sugerir({id:'press_banca',reps:'6-10'},{series:[{kg:100,reps:20,tipo:'c'},{kg:60,reps:8}]});return s.kg})()") == 60)
        # descanso y subida de peso por ejercicio
        card = g.locator('.ej[data-ej=curl_barra]'); card.locator('[data-otros]').click(); g.wait_for_timeout(300)
        g.select_option('#ejDesc', '60'); g.select_option('#ejPaso', '5'); g.wait_for_timeout(300)
        ok('se guarda por ejercicio', g.evaluate("D.porEj.curl_barra") == dict(desc=60, paso=5))
        clic(g, '#hoja [data-cerrar]')
        card.locator('.fila.sig .ok').click(); g.wait_for_timeout(500)
        ok('el reloj usa el del ejercicio marcado', g.inner_text('#dt') in ('1:00', '0:59'), g.inner_text('#dt'))
        card.locator('.rir [data-rv="0"]').click()
        g.evaluate("cerrarD()"); c1_ = g.locator('.ej[data-ej=press_banca]'); c1_.locator('[data-mas]').click(); g.wait_for_timeout(300); c1_.locator('.fila.sig .ok').click(); g.wait_for_timeout(500)
        ok('los demás, el general', g.inner_text('#dt') in ('3:00', '2:59'), g.inner_text('#dt'))
        ok('subida de peso elegida', g.evaluate("sugerir({id:'curl_barra',reps:'8-12'},{series:[{kg:20,reps:12}]}).kg") == 25 and g.evaluate("subirPeso(20,'press_banca')") == 22.5)
        recarga(g)
        ok('todo sigue tras recargar', g.evaluate("[D.porEj.curl_barra.desc,D.porEj.curl_barra.paso,D.aj.rir,regHoy('press_banca').series[0].rir,regHoy('curl_barra').series[0].rir].join()") == '60,5,true,2,0')
        card = g.locator('.ej[data-ej=curl_barra]'); card.locator('[data-otros]').click(); g.wait_for_timeout(300)
        ok('la hoja lo enseña puesto', g.input_value('#ejDesc') == '60' and g.input_value('#ejPaso') == '5')
        g.select_option('#ejDesc', ''); g.select_option('#ejPaso', ''); ok('volver a normal lo borra', g.evaluate("'curl_barra' in D.porEj") is False)
        g.context.close()
        # un solo ejercicio abierto: no salta mientras contestas
        g = abre(datos(BASICOS, rir=True, unAbierto=True)); clic(g, '#empezar', 700)
        a = g.locator('.ej.toca'); a.locator('.fila.sig .ok').click(); g.wait_for_timeout(600); a.locator('.fila.sig .ok').click(); g.wait_for_timeout(900)
        ok('el último se queda para contestar', g.locator('.ej.toca').get_attribute('data-ej') == 'press_banca' and g.locator('.rir').count() == 1)
        g.click('.rir [data-rv="1"]'); g.click('.rir-ok'); g.wait_for_timeout(600)
        ok('y al contestar pasa al siguiente', g.locator('.ej.toca').get_attribute('data-ej') == 'curl_barra' and g.evaluate("regHoy('press_banca').series[1].rir") == 1)
        g.locator('.ej.toca .fila.sig .ok').click(); g.wait_for_timeout(600); g.locator('.ej.toca .fila.sig .ok').click(); g.wait_for_timeout(600)
        g.click('#guardarEnt'); g.wait_for_timeout(700); ok('guardar entreno con RIR a medias', g.evaluate("D.sesiones.at(-1).series") == 4)

    if parte == 'c':
        g = abre(datos(BASICOS)); g.evaluate("recalcularRecords();D.logrosV=0;D.logros={};revisarLogros(true);guardar();pestana='progreso';progTiempo='historial';pintar()")
        foto_ = lambda: g.evaluate("JSON.stringify([D.regs,D.sesiones,D.logros])")
        prs = lambda: g.evaluate("D.regs.flatMap(r=>r.series.filter(s=>s.pr).map(s=>r.fecha+' '+r.ej+' '+s.kg+'x'+s.reps))")
        kg = lambda k, j: f'#edCuerpo .ed[data-k="{k}"] .fila[data-j="{j}"] input[data-c=kg]'
        rp = lambda k, j: f'#edCuerpo .ed[data-k="{k}"] .fila[data-j="{j}"] input[data-c=reps]'
        antes = foto_(); p0 = prs()
        g.evaluate("hojaSesion('%s')" % D_(14)); g.wait_for_timeout(300); clic(g, '#editarSes')
        ok('editor con sus series', g.locator('#edCuerpo .ed').count() == 2 and g.input_value(kg(0, 0)) == '55' and g.locator('#hoja [data-volver]').count() == 1)
        g.fill(kg(0, 0), '99'); clic(g, '#edNo'); ok('descartar pregunta', g.locator('#preg').count() == 1); clic(g, '#preg .si')
        ok('descartar no cambia nada y vuelve al detalle', foto_() == antes and g.locator('#editarSes').count() == 1)
        clic(g, '#editarSes'); g.fill(kg(0, 0), 'abc'); clic(g, '#edSi')
        ok('kilos no válidos', g.locator('#edCuerpo input[aria-invalid=true]').count() == 1 and foto_() == antes, g.inner_text('#toast'))
        g.fill(kg(0, 0), '55'); g.fill(rp(0, 0), '8,5'); clic(g, '#edSi'); ok('reps enteras', foto_() == antes and 'entero' in g.inner_text('#toast'))
        g.fill(rp(0, 0), '0'); clic(g, '#edSi'); ok('reps de 1 en adelante', foto_() == antes)
        # récord: 72,5 en el día de hace 14 quita el de hace 7 (60)
        g.fill(rp(0, 0), '8'); g.fill(kg(0, 0), '72,5'); clic(g, '#edSi', 700)
        p1 = prs()
        ok('récord recalculado', f'{D_(14)} press_banca 72.5x8' in p1 and not any(x.startswith(f'{D_(7)} press_banca') for x in p1), str(p1))
        ok('sesión recalculada, sin duplicar', g.evaluate("D.sesiones.length") == 3 and g.evaluate("D.sesiones.find(s=>s.fecha==='%s').vol" % D_(14)) == int(72.5*8 + 55*7 + 22.5*19 + .5), str(g.evaluate("D.sesiones.map(s=>[s.fecha,s.vol,s.prs])")))
        ok('gráficas: entra en la fuerza', abs(g.evaluate("analisis().ejs.find(e=>e.id==='press_banca').kgMax") - 72.5) < .01)
        # quitar y añadir series, y un calentamiento
        g.evaluate("cerrarHoja();editarEntreno('%s')" % D_(7)); g.wait_for_timeout(300)
        g.click('#edCuerpo .ed[data-k="1"] .fila[data-j="1"] [data-quita]'); g.click('#edCuerpo .ed[data-k="0"] [data-otra]'); g.fill(kg(0, 2), '40'); g.fill(rp(0, 2), '12')
        g.click('#edCuerpo .ed[data-k="0"] .fila[data-j="2"] button.n'); g.click('#edCuerpo .tmenu [data-tp=c]'); clic(g, '#edSi', 700)
        ok('quitar y añadir series', g.evaluate("D.regs.filter(r=>r.fecha==='%s').map(r=>r.series.length).join()" % D_(7)) == '3,1' and g.evaluate("D.sesiones.find(s=>s.fecha==='%s').series" % D_(7)) == 3)
        # logro que solo daba un dedazo
        g.evaluate("cerrarHoja();editarEntreno('%s')" % D_(14)); g.fill(kg(0, 0), '55'); clic(g, '#edSi', 700)
        ok('al corregir, los récords vuelven', sorted(prs()) == sorted(x for x in p0 if not x.endswith('25x8')), str(prs()))
        g.evaluate("cerrarHoja();pestana='progreso';progTiempo='historial';pintar()")
        antes = foto_(); clic(g, '[data-pg=nuevo]')
        ok('Añadir entreno: fecha y día, nunca futura', g.get_attribute('#neF', 'max') == D_(0) and g.locator('#neD [data-ne]').count() == 1)
        g.fill('#neF', D_(-3)); clic(g, '#neD [data-ne]'); ok('futura rechazada', g.locator('#edCuerpo').count() == 0 and 'futura' in g.inner_text('#toast'))
        g.fill('#neF', D_(7)); clic(g, '#neD [data-ne]'); ok('duplicado: avisa', g.locator('#preg h2').inner_text() == 'Ya hay un entreno ese día'); clic(g, '#preg .si')
        ok('y abre el que ya existe', g.inner_text('#hoja h1') == 'Editar entreno' and g.input_value('#edF') == D_(7)); clic(g, '#edNo')
        g.evaluate("cerrarHoja()"); g.wait_for_timeout(300); clic(g, '[data-pg=nuevo]')
        g.fill('#neF', D_(10)); clic(g, '#neD [data-ne]')
        ok('mismo editor con sus ejercicios', g.locator('#edCuerpo .ed').count() == 2 and g.locator('#edCuerpo .fila').count() == 4 and g.input_value(kg(0, 0)) == '' and g.get_attribute(kg(0, 0), 'placeholder') == '55')
        clic(g, '#hoja [data-volver]'); ok('volver sin cambios no crea nada', foto_() == antes and g.locator('#neF').count() == 1)
        g.fill('#neF', D_(10)); clic(g, '#neD [data-ne]'); g.fill(kg(0, 0), '75'); g.fill(rp(0, 0), '6'); g.fill(kg(0, 1), '57.5'); g.fill(rp(0, 1), '8')
        g.fill('#edF', D_(7)); g.dispatch_event('#edF', 'change'); clic(g, '#edSi')
        ok('cambiar la fecha a un día ocupado: avisa', g.locator('#preg').count() == 1); clic(g, '#preg .no'); ok('y no guarda', foto_() == antes)
        g.fill('#edF', D_(10)); g.dispatch_event('#edF', 'change'); clic(g, '#edSi', 700)
        ok('guardado, en orden y una sesión', g.evaluate("D.regs.map(r=>r.fecha).join()===D.regs.map(r=>r.fecha).sort().join()") and g.evaluate("D.sesiones.length") == 4 and g.evaluate("D.sesiones.filter(s=>s.fecha==='%s').length" % D_(10)) == 1)
        ok('récord del añadido recalculado', f'{D_(10)} press_banca 75x6' in prs(), str(prs()))
        ok('puntos cuentan el entreno nuevo', g.evaluate("etapaMascota(D).entrenos") == 4)
        # cambiar fecha de uno existente
        g.evaluate("cerrarHoja();editarEntreno('%s')" % D_(10)); g.fill('#edF', D_(17)); g.dispatch_event('#edF', 'change'); clic(g, '#edSi', 700)
        ok('cambiar la fecha', g.evaluate("D.sesiones.map(s=>s.fecha).join()") == ','.join([D_(21), D_(17), D_(14), D_(7)]), g.evaluate("D.sesiones.map(s=>s.fecha).join()"))
        f2 = foto_(); recarga(g); ok('tras recargar, igual', foto_() == f2)

    if parte == 'd':
        d = datos([reg(7, 'press_banca', [S(30, 10, tipo='c'), S(62.5, 8, rir=2), S(62.5, 6, tipo='f'), S(40, 8, drop=True)]), reg(14, 'press_banca', [S(55, 8)])], rir=True)
        d['porEj'] = {'press_banca': {'desc': 90, 'paso': 1}}
        g = abre(d); g.evaluate("recalcularRecords();guardar()")
        ok('pide almacenamiento persistente una vez', g.evaluate("window.__persist") == 1)
        g.evaluate("abrirAjuste('copia')"); g.wait_for_timeout(300)
        ok('botón CSV donde la copia', g.inner_text('#csv') == 'Exportar a Excel (CSV)')
        with g.expect_download() as dl: g.click('#csv')
        raw = open(dl.value.path(), 'rb').read(); L = raw.decode('utf-8-sig').strip().split('\r\n')
        fe = lambda n: '/'.join(reversed(D_(n).split('-')))
        ok('BOM y ; ', raw[:3] == b'\xef\xbb\xbf' and L[0] == 'Fecha;Día;Ejercicio;Serie;Tipo;Kg;Reps;RIR;Récord', L[0])
        esperado = [f'{fe(14)};Día de prueba;Press banca;1;Normal;55;8;;', f'{fe(7)};Día de prueba;Press banca;1;Calentamiento;30;10;;', f'{fe(7)};Día de prueba;Press banca;2;Normal;62,5;8;2;Sí',
                    f'{fe(7)};Día de prueba;Press banca;3;Al fallo;62,5;6;0;Sí', f'{fe(7)};Día de prueba;Press banca;4;Bajada;40;8;;']
        ok('una fila por serie', L[1:] == esperado, '\n' + '\n'.join(L[1:]))
        with g.expect_download() as dl: g.click('#exp')
        copia = dl.value.path(); o = json.load(open(copia, encoding='utf-8'))
        ok('la copia lleva tipo, rir, porEj y el interruptor', o['porEj'] == d['porEj'] and o['aj']['rir'] is True and o['regs'][1]['series'][0]['tipo'] == 'c' and o['regs'][1]['series'][1]['rir'] == 2)
        g.evaluate("D.porEj={};D.regs=[];D.sesiones=[];D.aj.rir=false;guardar()")
        g.set_input_files('#impf', copia); g.wait_for_timeout(400); clic(g, '#preg .si', 700)
        ok('restaurada', g.evaluate("[D.regs.length,D.porEj.press_banca.desc,D.porEj.press_banca.paso,D.aj.rir].join()") == '2,90,1,true')
        recarga(g); ok('y sigue tras recargar', g.evaluate("[D.regs.length,D.porEj.press_banca.desc,D.aj.rir,D.regs[1].series[2].tipo].join()") == '2,90,true,f')
        g.context.close()
        for w in (360, 430):
            g = abre(datos(BASICOS, rir=True), w=w)
            def ancho(n):
                x = g.evaluate("(()=>{const h=document.querySelector('#hoja.on');return Math.max(document.documentElement.scrollWidth-innerWidth, h?h.scrollWidth-h.clientWidth:0)})()"); ok(f'sin desbordes {w} {n}', x <= 0, str(x))
            clic(g, '#empezar', 700); g.locator('.ej[data-ej=press_banca] .fila.sig .ok').click(); g.wait_for_timeout(600); ancho('entreno+rir')
            r = g.locator('.rir [data-rv]').first.bounding_box(); ok(f'RIR 44 px a {w}', r['width'] >= 43.5, str(r['width']))
            g.locator('.ej[data-ej=press_banca] .fila.sig button.n').click(); g.wait_for_timeout(200); ancho('menu tipo')
            ok(f'menú entero a {w}', g.evaluate("[...document.querySelectorAll('.tmenu button')].every(b=>b.scrollWidth<=b.clientWidth)"))
            g.evaluate("cierraTipo();hojaMas(diaPorId('X').ejercicios[0])"); g.wait_for_timeout(300); ancho('más')
            g.evaluate("editarEntreno('%s')" % D_(7)); g.wait_for_timeout(300); ancho('editor')
            g.context.close()

    ok('sin errores de consola', not errs, errs[:5])
    b.close()
