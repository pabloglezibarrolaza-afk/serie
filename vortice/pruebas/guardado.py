"""Guardado: datos dañados, copia del día, poner y deshacer una copia, sin sitio y cambio de estilo.
Uso: python pruebas/guardado.py   (con la carpeta de encima servida en localhost:8765)"""
import tempfile, os
from ejemplo import copia
import json,sys
from playwright.sync_api import sync_playwright
K='serie.prueba.vortice'; D=copia(quien='P'); N=len(D['regs'])
MALO=dict(fecha='2026-11-09',dia='X',ej='extensiones_triceps',nombre='Extensiones',series=[dict(kg=10,reps=15),dict(kg=12.5,reps=14)])
VIEJA=os.path.join(tempfile.mkdtemp(),'copia.json'); json.dump({**copia(quien='Otra'),'regs':D['regs']+[MALO]},open(VIEJA,'w',encoding='utf8'))
SAL=tempfile.mkdtemp()
def ok(n,c,x=''): print('OK' if c else 'NO',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    for V in ('vortice','desierto'):
        c=b.new_context(viewport={'width':390,'height':844},service_workers='block'); g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); U=f'http://localhost:8765/{V}/app.html'
        g.goto(U); g.wait_for_timeout(700); ok(V+' vacía arranca',g.evaluate("D.regs.length")==0 and g.evaluate(f"localStorage.getItem('{K}.copia')") is None)
        g.evaluate("([k,d])=>localStorage.setItem(k,d)",[K,json.dumps(D)]); g.reload(); g.wait_for_timeout(700)
        ok('copia del día',g.evaluate(f"JSON.parse(localStorage.getItem('{K}.copia')).regs.length")==N)
        for roto in ('{"v":1,"rutina":{"dias"','null','[]','{"regs":5}'):
            g.evaluate("([k,d])=>localStorage.setItem(k,d)",[K,roto]); g.reload(); g.wait_for_timeout(1300)
            ok('dañado '+roto[:10],g.evaluate("D.regs.length")==N and g.evaluate(f"localStorage.getItem('{K}.rota')")==roto,g.inner_text('#toast')); g.evaluate("guardar()")
        # ajustes -> copia vieja con triceps
        g.evaluate("abrirAjuste('copia')"); g.wait_for_timeout(200); ok('sin deshacer al principio',g.locator('#deshaz').count()==0)
        o=json.load(open(VIEJA,encoding='utf8')); g.set_input_files('#impf',VIEJA); g.wait_for_timeout(300); g.locator('button:visible',has_text='Poner la copia').last.click(); g.wait_for_timeout(500)
        ok('copia vieja puesta, sin el triceps malo',g.evaluate("D.regs.length")==len(o['regs'])-1,[len(o['regs']),g.evaluate("D.regs.length")])
        g.evaluate("abrirAjuste('copia')"); g.wait_for_timeout(200); ok('se puede deshacer',g.locator('#deshaz').count()==1); g.click('#deshaz'); g.wait_for_timeout(300); g.locator('button:visible',has_text='Volver a lo de antes').last.click(); g.wait_for_timeout(500)
        ok('deshecho',g.evaluate("D.quien")=='P' and g.evaluate("D.regs.length")==N)
        g.evaluate("abrirAjuste('copia')"); g.wait_for_timeout(200); g.set_input_files('#impf',{'name':'x.json','mimeType':'application/json','buffer':b'{"rutina":{},"regs":[]}'}); g.wait_for_timeout(400); ok('copia mala rechazada',g.evaluate("D.regs.length")==N,g.inner_text('#toast')); g.evaluate("cerrarHoja()")
        # sin sitio
        r=g.evaluate("""()=>{const s=Storage.prototype.setItem;let n=0;Storage.prototype.setItem=function(k,v){if(k===CLAVE&&localStorage.getItem(COPIA))throw new DOMException('x','QuotaExceededError');return s.call(this,k,v)};const x=guardar();const c=localStorage.getItem(COPIA);Storage.prototype.setItem=s;return [x,c]}"""); ok('sin sitio: guarda y suelta la copia',r==[True,None])
        # estilos
        base=g.evaluate("document.documentElement.dataset.piel||'roca'"); ok('estilo de entrada',base==('desierto' if V=='desierto' else 'roca'),base); otro='desierto' if base=='roca' else 'roca'
        g.evaluate("abrirAjuste('tema')"); g.wait_for_timeout(300); g.screenshot(path=f'{SAL}/tema_{V}.png'); g.click(f'[data-piel-op={otro}]'); g.wait_for_timeout(400); g.reload(); g.wait_for_timeout(800)
        ok('estilo cambiado y guardado',g.evaluate("document.documentElement.dataset.piel||'roca'")==otro,g.evaluate("_css('--bg')+' '+document.querySelector('meta[name=theme-color]').content")); g.screenshot(path=f'{SAL}/otro_{V}.png')
        ok('portada desde Ajustes',g.evaluate("(()=>{abrirAjuste('ajustes');return document.querySelector('#hoja a.item')?.href})()").endswith(f'/{V}/index.html') if g.evaluate("!!HOJAS.ajustes") else False)
        ok('sin errores',not er,er[:2]); c.close()
    b.close()
