/* ================= EL MUÑECO =================
   Un cuerpo en 3D hecho músculo a músculo (la malla, cuerpo.bin, la esculpe un programa nuestro). Cada músculo coge
   el color de su rango y crece con él. Se gira con el dedo y, al tocar un músculo, se acerca.
   Hay uno solo y va pasando de sitio, como el orbe. Si el móvil no puede con el 3D, sale el dibujo de puntos. */
'use strict';
const cuerpo3d = (() => {
  const GR = ['', 'pecho', 'espalda', 'hombro', 'biceps', 'triceps', 'pierna', 'core', 'ante', 'ropa', 'hierro', 'zapa'];
  // hacia dónde mira la cámara al elegir cada músculo: giro, altura y zoom
  const FOCO = { '': [0, 90, 1], pecho: [.32, 133, 2.1], espalda: [Math.PI - .3, 128, 1.75], hombro: [.75, 139, 2.2], biceps: [.6, 124, 2.1], triceps: [Math.PI - .75, 126, 2.1], pierna: [.45, 60, 1.35], core: [.2, 110, 2.1] };
  const cv = document.createElement('canvas'); cv.className = 'cuerpo-cv'; cv.setAttribute('role', 'img');
  let gl, pr, U = {}, nT = 0, V = null, listo = false, falla = false, pedido = null, W = 0, H = 0, raf = 0, ult = 0;
  let marca = [1, .8, .5], def = .8, giro = 0, vg = 0, girA = 0, alt = 90, zoom = 1, foco = '', tocado = 0, alTocar = null, arr = null, sucio = 0;
  const col = GR.map(() => [.2, .27, .35]), colA = GR.map(() => [.2, .27, .35]), gor = GR.map(() => 0), gorA = GR.map(() => 0), luz = GR.map(() => 0), luzA = GR.map(() => 0);
  const VS = `#version 300 es
  layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 k;layout(location=3) in float vi;
  uniform float lado,giro,alt,zoom,asp,t,borde,gor[12];out vec3 N,Q;out vec4 A;flat out int G_;
  void main(){int g=int(k.y*255.+.5);G_=g;A=vec4(k.x,vi,k.z,0);vec3 q=p/150.;Q=q;
   q+=n*vi*vi*(3.-2.*vi)*gor[g];float r=sin(t*1.5)*.5+.5;q+=n*smoothstep(24.,0.,abs(q.y-131.))*smoothstep(19.,9.,q.x)*r*.4;
   q.x=mix(Q.x,q.x,smoothstep(.2,2.2,Q.x));q+=n*borde*(.22+.30/zoom);q.x*=lado;vec3 m=n;m.x*=lado;float c=cos(giro),s=sin(giro);q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);N=vec3(m.x*c+m.z*s,m.y,-m.x*s+m.z*c);
   float d=1.-q.z/420.;gl_Position=vec4(q.x*zoom/(93.*asp),(q.y-alt)*zoom/93.,-q.z/60.*d,d);}`;
  // dibujo de cómic: piel gris, tres tonos, surcos a tinta y el color del rango por debajo de la piel
  const FS = `#version 300 es
  precision highp float;in vec3 N,Q;in vec4 A;flat in int G_;uniform vec3 col[12],marca;uniform float luz[12],t,borde,def;out vec4 o;
  void main(){int G=G_;bool pant=Q.y>71.&&Q.y<103.2&&Q.x<26.&&G!=10;if(pant)G=9;else if(G==9)G=0;if(G<9&&Q.y<10.5)G=11;if(borde>.5){if(Q.x<1.6)discard;o=vec4(.035,.05,.075,1);return;}
   vec3 n=normalize(N),K=normalize(vec3(-.5,.72,.62));float ao=A.x,v=A.y,kd=dot(n,K)*.5+.5,brillo=26.,ks=.22;vec3 b;float em=0.;
   if(G<9){vec3 piel=vec3(.56,.60,.65);float w=G>0?smoothstep(.0,.85,v):0.;b=mix(piel,mix(piel*.9,col[G]*1.06,mix(.62,.92,luz[G])),w*w*.35+w*.62);b*=1.-.62*def*smoothstep(.45,1.,A.z)*step(Q.y,153.);em=G>0?luz[G]*w*(.045+.035*sin(t*3.2)):0.;
    vec2 e=vec2(Q.x-3.05,Q.y-163.25);e=vec2(e.x*.94+e.y*.34,-e.x*.34+e.y*.94);float oj=length(e/vec2(1.95,.72));if(Q.z>4.&&oj<1.45){float d=1.-smoothstep(.82,1.,oj);b=mix(b*.12,vec3(0),0.);o=vec4(mix(vec3(.03,.04,.06),mix(marca,vec3(1),.55*(1.-smoothstep(.0,.8,oj))),d),1);return;}
    if(Q.y>153.)b*=mix(1.,.93,step(Q.y,155.2));}
   else if(G==9){b=vec3(.085,.10,.13);float an=Q.x-10.;if(Q.y>99.8)b=vec3(.05,.06,.08);if((Q.y>98.6&&Q.y<99.8)||Q.y<73.4)b=marca*.85;if(Q.x>15.2&&abs(Q.z+.4)<1.5+.06*(99.-Q.y))b=marca*.85;if(Q.z>4.){vec2 l=abs(vec2(abs(Q.x-11.4)-1.25,Q.y-81.))-vec2(.0,1.);if(length(max(l,0.))<.55)b=marca;}ks=.10;brillo=9.;}
   else if(G==10){b=vec3(.13,.15,.18);if(abs(abs(Q.z-4.)-6.3)<.35&&length(Q.xy-vec2(34.4,86.6))>2.)b=marca*.8;ks=.5;brillo=34.;}
   else{b=Q.y<2.1?marca*.8:vec3(.10,.12,.15);if(Q.y>9.5)b=vec3(.75,.77,.78);ks=.18;}
   float s=kd*mix(ao,1.,.25);float to=mix(.30,.62,smoothstep(.30,.42,s));to=mix(to,1.,smoothstep(.56,.70,s));to=mix(to,.34+.78*s,.45);
   vec3 c=b*to;c*=mix(.45,1.,smoothstep(.10,.75,ao));c+=b*em*2.6;c+=vec3(1.)*ks*smoothstep(.35,.75,pow(max(dot(n,normalize(K+vec3(0,0,1))),0.),brillo));
   float rim=pow(1.-max(n.z,0.),3.);c+=mix(vec3(.55,.68,.82),marca,.45)*rim*.42*(.3+.7*ao)*smoothstep(-.4,.5,n.x+.3*n.y);o=vec4(min(c,1.),1.);}`;
  function monta() {
    gl = cv.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: true }); if (!gl) return false;
    pr = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(x)); return false; } gl.attachShader(pr, x); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; for (const k of ['lado', 'giro', 'alt', 'zoom', 'asp', 't', 'gor', 'col', 'luz', 'borde', 'def', 'marca']) U[k] = gl.getUniformLocation(pr, k); sube(); return true;
  }
  function sube() {
    const n = V.n, b = V.buf, mete = (loc, dat, tam, tipo, norm) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, dat, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, tam, tipo, norm, 0, 0); };
    gl.bindVertexArray(gl.createVertexArray()); mete(0, V.p, 3, gl.SHORT, false); mete(1, V.nr, 3, gl.BYTE, true); const k = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { k[i * 4] = V.ao[i]; k[i * 4 + 1] = V.g[i]; k[i * 4 + 2] = V.cav[i]; } mete(2, k, 4, gl.UNSIGNED_BYTE, true); mete(3, V.vi, 1, gl.UNSIGNED_BYTE, true);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, V.t, gl.STATIC_DRAW); nT = V.t.length;
  }
  function carga() {
    return pedido ||= fetch('cuerpo.bin').then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => {
      const [n, t] = new Uint32Array(b, 0, 2); let o = 8; const u = (l) => { const x = new Uint8Array(b, o, l); o += l; return x; };
      V = { n, p: new Int16Array(b, o, n * 3) }; o += n * 6; V.nr = new Int8Array(b, o, n * 3); o += n * 3; V.ao = u(n); V.g = u(n); V.cav = u(n); V.vi = u(n); o += (4 - o % 4) % 4; V.t = new Uint16Array(b, o, t * 3);
      if (!monta()) throw 0; listo = true;
    }).catch(() => { falla = true; pedido = null; });
  }
  const cerca = (a, b) => b + Math.round((a - b) / (2 * Math.PI)) * 2 * Math.PI; // la vuelta más corta
  function paso(dt) {
    const q = 1 - Math.exp(-dt * 6), q2 = 1 - Math.exp(-dt * 4.2);
    if (arr) { giro = arr.g; } else if (foco) { giro += (cerca(giro, FOCO[foco][0]) + Math.sin(ult / 1700) * .1 - giro) * q2; vg = 0; }
    else { giro += vg * dt; vg *= Math.exp(-dt * 2.4); const libre = Math.min(1, Math.max(0, (performance.now() - tocado) / 1000 - 2.2)); if (!_quieto()) giro += dt * .42 * libre; }
    alt += (FOCO[foco][1] - alt) * q2; zoom += (FOCO[foco][2] - zoom) * q2;
    for (let i = 0; i < 12; i++) { gor[i] += (gorA[i] - gor[i]) * q; luz[i] += (luzA[i] - luz[i]) * q; for (let j = 0; j < 3; j++) col[i][j] += (colA[i][j] - col[i][j]) * q; }
  }
  function pinta(ms) {
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.useProgram(pr);
    gl.uniform1f(U.giro, giro); gl.uniform1f(U.alt, alt); gl.uniform1f(U.zoom, zoom); gl.uniform1f(U.asp, cv.width / cv.height); gl.uniform1f(U.t, _quieto() ? 0 : ms / 1000); gl.uniform1fv(U.gor, gor); gl.uniform1fv(U.luz, luz); gl.uniform3fv(U.col, col.flat()); gl.uniform3fv(U.marca, marca); gl.uniform1f(U.def, def);
    gl.enable(gl.CULL_FACE); for (const b of [1, 0]) for (const l of [1, -1]) { gl.uniform1f(U.borde, b); gl.uniform1f(U.lado, l); gl.cullFace((l > 0) === !b ? gl.BACK : gl.FRONT); gl.drawElements(gl.TRIANGLES, nT, gl.UNSIGNED_SHORT, 0); }
  }
  function medir() { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (w !== W || h !== H) { W = w; H = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); } }
  function bucle(ms) { raf = requestAnimationFrame(bucle); if (!cv.isConnected || document.hidden) { ult = ms; return; } const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { ult = ms; return; } medir(); if (!W) return; const dt = Math.min(.05, (ms - ult) / 1000); ult = ms; paso(dt); pinta(ms); }
  /* qué músculo hay debajo del dedo: el vértice más cercano a la cámara cerca del toque */
  function queHay(x, y) {
    const c = Math.cos(giro), s = Math.sin(giro), asp = W / H; let mz = -1e9, g = 0;
    for (const R of [5, 16]) { for (let i = 0; i < V.n; i += 1) for (const l of [1, -1]) { const px = V.p[i * 3] / 150 * l, py = V.p[i * 3 + 1] / 150, pz = V.p[i * 3 + 2] / 150, X = px * c + pz * s, Z = -px * s + pz * c, d = 1 - Z / 420, sx = (X * zoom / (93 * asp) / d + 1) / 2 * W, sy = (1 - (py - alt) * zoom / 93 / d) / 2 * H; if (Math.abs(sx - x) < R && Math.abs(sy - y) < R && Z > mz && (R < 9 || (V.g[i] && V.g[i] < 8))) { mz = Z; g = V.g[i]; } } if (g && g < 8) break; }
    return GR[g] && g < 8 ? GR[g] : '';
  }
  cv.addEventListener('pointerdown', (e) => { arr = { x: e.clientX, y: e.clientY, g: giro, g0: giro, t: performance.now(), m: false, ux: e.clientX, ut: performance.now(), v: 0 }; try { cv.setPointerCapture(e.pointerId); } catch { } });
  cv.addEventListener('pointermove', (e) => { if (!arr) return; const dx = e.clientX - arr.x; if (Math.abs(dx) > 7) arr.m = true; if (arr.m) { arr.g = arr.g0 + dx / Math.max(180, W) * 4.2; const n = performance.now(); arr.v = .6 * arr.v + .4 * ((e.clientX - arr.ux) / Math.max(180, W) * 4.2 / Math.max(.008, (n - arr.ut) / 1000)); arr.ux = e.clientX; arr.ut = n; } });
  const suelta = (e) => { if (!arr) return; const a = arr; arr = null; tocado = performance.now(); if (a.m) { vg = performance.now() - a.ut > 90 ? 0 : Math.max(-9, Math.min(9, a.v)); if (foco) pon(''); return; } if (e.type === 'pointerup' && listo && Math.abs(e.clientY - a.y) < 9) { const r = cv.getBoundingClientRect(), g = queHay(e.clientX - r.left, e.clientY - r.top); if (alTocar) alTocar(g); } };
  cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); listo = false; }); cv.addEventListener('webglcontextrestored', () => { listo = monta(); });
  const lin = (c) => _rgb(c).map((x) => Math.pow(x / 255, 1.12));
  function pon(g) { foco = FOCO[g] ? g : ''; luzA.fill(0); if (foco) luzA[GR.indexOf(foco)] = 1; tocado = performance.now(); }
  const api = {
    cv, GR, get foco() { return foco; }, get listo() { return listo; },
    /* el = hueco; colorDe(grupo) → '#rrggbb'; volumen(grupo) → 0..1; tocar(grupo) */
    montar(el, { colorDe, volumen, tocar, nombre = 'Tu cuerpo, músculo a músculo', foco: fo = '', giro: gi } = {}) {
      alTocar = tocar; cv.setAttribute('aria-label', nombre); if (falla) { api.plano(el, colorDe, tocar, nombre); return; }
      const nuevo = cv.parentNode !== el; if (nuevo) { el.append(cv); foco = ''; luzA.fill(0); zoom = 1; alt = 90; vg = 0; tocado = performance.now(); if (gi != null) giro = gi; }
      api.pinta(colorDe, volumen, nuevo); if (fo !== foco) pon(fo);
      carga().then(() => { if (falla) { if (cv.parentNode === el) api.plano(el, colorDe, tocar, nombre); return; } if (!raf) { ult = performance.now(); raf = requestAnimationFrame(bucle); } cv.classList.add('on'); });
    },
    /* volumen 0 = flojo, 1 = mazado: el músculo se hincha y los surcos se marcan más */
    pinta(colorDe, volumen, ya) { const vol = (g) => volumen ? volumen(g) : .45, em = (v) => -1 + 2.2 * v; marca = lin(getComputedStyle(document.documentElement).getPropertyValue('--ac').trim() || '#E3B66E'); def = .45 + .75 * GR.slice(1, 8).reduce((a, g) => a + vol(g), 0) / 7;
      GR.forEach((g, i) => { const mus = i > 0 && i < 8; colA[i] = lin(mus ? colorDe(g) : '#8F99A6'); gorA[i] = mus ? em(vol(g)) : g === 'ante' ? em((vol('biceps') + vol('triceps')) / 2) * .7 : 0; if (ya) { col[i] = [...colA[i]]; gor[i] = mus ? em(0) : gorA[i]; } }); },
    enfocar: pon, cargar: carga,
    /* la silueta en puntos, para el resumen: [x, y, músculo, luz] en el mismo tamaño que el dibujo plano */
    puntos(vista) { if (!V) return null; const m = new Map(), s = vista === 'detras' ? -1 : 1; for (let i = 0; i < V.n; i++) { if (V.g[i] === 10) continue; const x = V.p[i * 3] / 150, y = V.p[i * 3 + 1] / 150, z = V.p[i * 3 + 2] / 150 * s; if (V.nr[i * 3 + 2] * s < 0) continue; for (const l of [1, -1]) { const X = 50 + x * l * 1.18, Y = 211 - y * 1.18, f = Math.round(Y / 2.8), c = Math.round((X - (f % 2 ? 1.6 : 0)) / 3.2), k = f * 100 + c, v = m.get(k); if (!v || z > v[4]) m.set(k, [c * 3.2 + (f % 2 ? 1.6 : 0), f * 2.8, V.g[i] > 0 && V.g[i] < 8 ? GR[V.g[i]] : '', V.ao[i] / 255, z]); } } return [...m.values()]; }, plano(el, colorDe, tocar, nombre) { cv.remove(); el.innerHTML = cuerpoSVG(colorDe, nombre); if (tocar) tocarCuerpo(el.querySelector('svg'), tocar); },
    _pose(g, z = 1, a = 90) { giro = g; zoom = z; alt = a; tocado = performance.now() + 1e6; vg = 0; },
  };
  return api;
})();
