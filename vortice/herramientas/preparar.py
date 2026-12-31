"""Se lanza antes de publicar:  python herramientas/preparar.py 28
1. pone el número de versión en app.html y sw.js
2. rehace la lista de archivos que se guardan para usar la app sin conexión
3. rehace ../desierto: la misma app entrando con el estilo Desierto (solo la puerta de entrada, sin copiar código)"""
import json, re, shutil, sys
from pathlib import Path
V = Path(__file__).resolve().parents[1]; D = V.parent / 'desierto'; P = V / 'herramientas/desierto'
ver = sys.argv[1]
lee = lambda p: p.read_text(encoding='utf8').replace('\r\n', '\n')
esc = lambda p, s: p.write_text(s, encoding='utf8', newline='\n')
def cambia(s, *pares):
    for a, b in pares:
        assert a in s, a
        s = s.replace(a, b)
    return s
app = re.sub(r'\?v=\d+', f'?v={ver}', lee(V / 'app.html')); esc(V / 'app.html', app)

# --- sin conexión: todo menos lo que solo es para compartir o para trabajar
FUERA = ('sw.js', 'sw-comun.js', 'README.md', 'portada/compartir.jpg', 'marca/icono-1024.png')
fs = sorted(p.relative_to(V).as_posix() for p in V.rglob('*') if p.is_file())
fs = [f for f in fs if f not in FUERA and not f.startswith(('herramientas/', 'pruebas/')) and '__pycache__' not in f]
lista = lambda l: '[\n' + ''.join(f'  {json.dumps(x)},\n' for x in l) + ']'
SW = """/* Generado por herramientas/preparar.py: no editar a mano. Lo que hace está en vortice/sw-comun.js */
const PREFIJO = '%s-';
const VERSION = PREFIJO + 'v%s';
const COMUN = '%s';
const ARCHIVOS = %s;
importScripts('%ssw-comun.js');
"""
esc(V / 'sw.js', SW % ('vortice', ver, './', lista(['./'] + fs), ''))

# --- la puerta del desierto
if D.exists(): shutil.rmtree(D)
shutil.copytree(P, D)
a = cambia(app, ('<html lang="es">', '<html lang="es" data-piel-base="desierto" data-piel="desierto">'),
           ('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../vortice/">'),
           ('content="#171513"', 'content="#11181C"'), ('apple-mobile-web-app-title" content="Ayron"', 'apple-mobile-web-app-title" content="Ayron 2"'),
           ('href="manifest.webmanifest"', 'href="../desierto/manifest.webmanifest"'), ('href="marca/icono-', 'href="../desierto/marca/icono-'), ('letras/sora', 'letras/space-grotesk'))
esc(D / 'app.html', a)
i = lee(V / 'index.html')
i = re.sub(r'((?:href|src|srcset)=")((?:marca/(?!icono)|portada\.)[^"]+)', r'\1../vortice/\2', i)
i = cambia(i, ('<html lang="es">', '<html lang="es" data-piel="desierto">'), ('content="#171513"', 'content="#11181C"'), ('/serie/vortice/', '/serie/desierto/'), ('letras/sora', 'letras/space-grotesk'),
           ('portada/roca-pc.webp', '../vortice/marca/desierto/abierto-pc.webp'), ('portada/roca-movil.webp', '../vortice/marca/desierto/abierto.webp'),
           ('</head>', '<link rel="stylesheet" href="../vortice/marca/desierto.css">\n<link rel="stylesheet" href="../vortice/desierto-portada.css">\n</head>'))
esc(D / 'index.html', i)
m = json.loads(lee(V / 'manifest.webmanifest')); m.update(name='AYRON Desierto', short_name='Ayron 2', background_color='#11181C', theme_color='#11181C'); esc(D / 'manifest.webmanifest', json.dumps(m, ensure_ascii=False, indent=1))
propios = sorted(p.relative_to(D).as_posix() for p in D.rglob('*') if p.is_file())
propios = [f for f in propios if f not in FUERA]
sobra = {'app.html', 'index.html', 'manifest.webmanifest'}
comunes = ['../vortice/' + f for f in fs if f not in sobra and not f.startswith(('portada/', 'marca/icono-'))]
esc(D / 'sw.js', SW % ('desierto', ver, '../vortice/', lista(['./'] + propios + comunes), '../vortice/'))
print('versión', ver, '·', len(fs), 'archivos sin conexión · desierto', sum(p.stat().st_size for p in D.rglob('*') if p.is_file()) // 1024, 'KB')
