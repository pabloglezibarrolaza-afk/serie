/* ================= LA ESCULTURA SE MUEVE =================
   La imagen de siempre, deformada en un lienzo solo mientras dura el gesto: parpadea, gira la cabeza, coge aire, da un salto.
   Al tocarla responde; quieta, hace un gesto de vez en cuando. En reposo se ve la imagen original y no gasta nada. */
'use strict';
/* por nivel: ancho/alto, altura del cuello, centro y medio ancho de la cabeza, y el borde de arriba y de abajo del ojo (medidos en la imagen) */
const GEO_M = [[0.6396,0.51,0.0,0.319,0.022,0.299,[0.273,0.279,0.284,0.293,0.302,0.312,0.324,0.336,0.347,0.352,0.349,0.339,0.319],[0.278,0.307,0.327,0.342,0.353,0.36,0.367,0.37,0.372,0.371,0.367,0.354,0.325]],[0.6458,0.475,-0.01,0.312,0.021,0.284,[0.267,0.271,0.277,0.284,0.289,0.298,0.308,0.321,0.33,0.332,0.328,0.318,0.302],[0.272,0.289,0.308,0.321,0.331,0.339,0.345,0.349,0.352,0.353,0.351,0.341,0.307]],[0.6542,0.458,-0.023,0.303,0.022,0.262,[0.245,0.249,0.254,0.259,0.266,0.273,0.282,0.293,0.301,0.306,0.302,0.294,0.285],[0.253,0.275,0.29,0.3,0.307,0.314,0.318,0.322,0.324,0.325,0.323,0.316,0.294]],[0.6438,0.432,-0.029,0.293,0.017,0.25,[0.235,0.24,0.245,0.25,0.256,0.262,0.271,0.283,0.292,0.297,0.293,0.284,0.271],[0.241,0.264,0.278,0.289,0.297,0.302,0.307,0.31,0.314,0.314,0.31,0.302,0.279]],[0.6344,0.425,-0.029,0.287,0.033,0.246,[0.234,0.236,0.241,0.245,0.251,0.258,0.265,0.274,0.285,0.293,0.289,0.28,0.27],[0.241,0.26,0.274,0.284,0.292,0.297,0.301,0.304,0.306,0.307,0.304,0.295,0.275]],[0.6562,0.408,-0.04,0.289,0.016,0.234,[0.226,0.229,0.233,0.239,0.246,0.253,0.261,0.27,0.279,0.288,0.282,0.276,0.266],[0.231,0.251,0.267,0.277,0.285,0.292,0.297,0.3,0.302,0.303,0.301,0.293,0.272]],[0.6531,0.417,-0.034,0.292,0.026,0.243,[0.239,0.243,0.249,0.254,0.262,0.268,0.276,0.289,0.296,0.299,0.293,0.284,0.272],[0.244,0.264,0.279,0.29,0.298,0.304,0.308,0.311,0.314,0.312,0.309,0.3,0.278]]];
const GESTOS = {
  parpadeo: { d: 300, ojo: [[0, 0], [.4, 1], [.55, 1], [1, 0]] },
  doble: { d: 620, ojo: [[0, 0], [.2, 1], [.28, 1], [.46, 0], [.56, 0], [.74, 1], [.8, 1], [1, 0]] },
  mira: { d: 2300, giro: [[0, 0], [.18, -1], [.42, -1], [.62, .8], [.82, .8], [1, 0]], ladea: [[0, 0], [.2, -.35], [.42, -.35], [.62, .3], [.82, .3], [1, 0]], ojo: [[0, 0], [.46, 0], [.51, 1], [.57, 0], [1, 0]] },
  curiosa: { d: 1700, ladea: [[0, 0], [.22, 1], [.72, 1], [1, 0]], giro: [[0, 0], [.22, .4], [.72, .4], [1, 0]], ojo: [[0, 0], [.4, 0], [.48, 1], [.56, 0], [1, 0]] },
  aire: { d: 2000, pecho: [[0, 0], [.42, 1], [.6, 1], [1, 0]], alto: [[0, 0], [.42, .5], [.6, .5], [1, 0]], ladea: [[0, 0], [.42, -.3], [.6, -.3], [1, 0]] },
  asiente: { d: 900, baja: [[0, 0], [.25, 1], [.48, 0], [.72, .7], [1, 0]], ojo: [[0, 0], [.18, 1], [.32, 0], [1, 0]] },
  salto: { d: 900, alto: [[0, 0], [.2, -1.3], [.4, 1.2], [.6, .3], [.72, -1], [.86, .35], [1, 0]], sube: [[0, 0], [.22, 0], [.45, 1], [.68, 0], [1, 0]], ojo: [[0, 0], [.62, 0], [.7, 1], [.82, 0], [1, 0]] },
  niega: { d: 1000, giro: [[0, 0], [.17, -.9], [.38, .9], [.58, -.7], [.78, .4], [1, 0]], ladea: [[0, 0], [.17, -.3], [.38, .3], [.58, -.2], [1, 0]] },
};
const AL_TOCAR = ['salto', 'curiosa', 'aire', 'niega', 'asiente'], AL_RATO = ['parpadeo', 'mira', 'doble', 'curiosa', 'parpadeo', 'aire'];
const valorEn = (p, t) => { if (!p) return 0; let i = 1; while (i < p.length - 1 && t > p[i][0]) i++; const [a, x] = p[i - 1], [b, y] = p[i], k = Math.max(0, Math.min(1, (t - a) / (b - a))); return x + (y - x) * k * k * (3 - 2 * k); };
const vida = {
  cv: null, gl: null, u: {}, host: null, et: 0, g: null, t0: 0, raf: 0, turno: 0, rato: 0, tRato: 0, cola: null, roto: false, lista: '',
  prepara() {
    if (this.gl || this.roto) return !!this.gl;
    const c = document.createElement('canvas'); c.className = 'vida'; c.setAttribute('aria-hidden', 'true');
    const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) { this.roto = true; return false; }
    const V = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
    // p: x centrada e y hacia abajo, en altos de figura. Se va de lo que se ve a dónde estaba en la imagen
    const F = `precision highp float;varying vec2 v;uniform sampler2D im;uniform float ar,cuello,cx,rx,x0,x1,giro,ladea,ojo,pecho,alto,sube,baja;uniform vec2 bordes[13];
      void main(){vec2 p=vec2((v.x-.5)*ar*1.4,v.y*1.2-.2);
        p.y+=sube*.075;float s=alto*.045;p.y=1.-(1.-p.y)/(1.+s);p.x/=1.-s*.7;
        vec2 cp=vec2(.02,cuello+.13);vec2 dp=(p-cp)/vec2(.24,.15);p.x-=(p.x-cp.x)*pecho*.085*exp(-dot(dp,dp));p.y-=(p.y-cp.y)*pecho*.05*exp(-dot(dp,dp));
        float w=1.-smoothstep(cuello-.05,cuello+.06,p.y);float an=-ladea*.125*w;vec2 q=p-vec2(cx,cuello);q=vec2(q.x*cos(an)-q.y*sin(an),q.x*sin(an)+q.y*cos(an));p=q+vec2(cx,cuello);
        vec2 c=vec2(cx,cuello*.52);vec2 r=(p-c)/vec2(rx,cuello*.5);float dentro=max(0.,1.-dot(r,r));p.x-=giro*.055*dentro;p.y-=baja*.07*dentro;
        if(ojo>0.&&p.x>x0&&p.x<x1){float k=(p.x-x0)/(x1-x0)*12.;vec2 b=vec2(0.);for(int i=0;i<12;i++){float f=float(i);if(k>=f&&k<=f+1.)b=mix(bordes[i],bordes[i+1],k-f);}
          float m=(b.x+b.y)*.5,h=(b.y-b.x)*.5+.004,d=p.y-m,R=.075;float e=smoothstep(0.,.8,k)*(1.-smoothstep(11.4,12.,k));
          if(abs(d)<R)p.y=mix(p.y,m+(d<0.?-1.:1.)*(h*ojo+abs(d)*(R-h*ojo)/R),e);}
        vec2 t=vec2(p.x/ar+.5,p.y);if(t.x<0.||t.x>1.||t.y<0.||t.y>1.){gl_FragColor=vec4(0.);return;}gl_FragColor=texture2D(im,t);}`;
    const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, V)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { this.roto = true; return false; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); const la = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (const k of ['ar', 'cuello', 'cx', 'rx', 'x0', 'x1', 'giro', 'ladea', 'ojo', 'pecho', 'alto', 'sube', 'baja', 'bordes']) this.u[k] = gl.getUniformLocation(pr, k);
    // si el móvil retira el lienzo, se vuelve a crear la próxima vez
    c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.para(); this.cv?.remove(); this.cv = null; this.gl = null; this.lista = ''; });
    this.cv = c; this.gl = gl; return true;
  },
  /* coloca el lienzo justo encima de la imagen, con sitio para inclinarse y saltar */
  viste(m) {
    const fig = m.querySelector('.v-mascot__figure'), img = fig?.querySelector('img'); if (!img || !img.complete || !img.naturalWidth || !fig.clientWidth) return false;
    const e = ARCHIVOS_M.findIndex((a) => img.src.includes(a)); if (e < 0) return false;
    const G = GEO_M[e], ar = img.naturalWidth / img.naturalHeight, s = parseFloat(m.style.getPropertyValue('--v-level-scale')) || 1, W = fig.clientWidth, H = fig.clientHeight, ih = Math.min(H, W / ar) * s;
    const dpr = Math.min(3, devicePixelRatio || 1), w = ih * ar * 1.4, h = ih * 1.2, c = this.cv, gl = this.gl, clave = `${e}|${Math.round(ih * dpr)}`;
    c.style.cssText = `width:${w}px;height:${h}px;left:${(W - w) / 2}px;bottom:0`; if (c.parentNode !== fig) fig.append(c);
    if (clave !== this.lista) {
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); gl.viewport(0, 0, c.width, c.height);
      const t = document.createElement('canvas'); t.width = Math.max(1, Math.round(ih * ar * dpr)); t.height = Math.max(1, Math.round(ih * dpr)); const x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, t.width, t.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t);
      const u = this.u; gl.uniform1f(u.ar, ar); gl.uniform1f(u.cuello, G[1]); gl.uniform1f(u.cx, G[2]); gl.uniform1f(u.rx, G[3]); gl.uniform1f(u.x0, G[4]); gl.uniform1f(u.x1, G[5]);
      gl.uniform2fv(u.bordes, new Float32Array(G[6].flatMap((a, i) => [a, G[7][i]]))); this.lista = clave;
    }
    return true;
  },
  pinta(t) { const gl = this.gl, g = GESTOS[this.g]; for (const k of ['giro', 'ladea', 'ojo', 'pecho', 'alto', 'sube', 'baja']) gl.uniform1f(this.u[k], valorEn(g[k], t)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); },
  gesto(m, n) {
    if (_quieto() || !m?.isConnected || !this.prepara()) return false;
    this.para(); if (!this.viste(m)) return false;
    this.host = m; this.g = n; this.t0 = 0; this.pinta(0); m.classList.add('en-gesto'); m.dataset.gesto = n;
    const paso = (t) => { if (this.host !== m) return; this.t0 ||= t; const p = (t - this.t0) / GESTOS[n].d; if (p >= 1 || !m.isConnected) { this.para(); return; } this.pinta(p); this.raf = requestAnimationFrame(paso); };
    this.raf = requestAnimationFrame(paso); return true;
  },
  para() { cancelAnimationFrame(this.raf); if (this.host) { this.host.classList.remove('en-gesto'); delete this.host.dataset.gesto; } this.host = null; this.g = null; },
  toca(m) { const n = AL_TOCAR[this.turno++ % AL_TOCAR.length]; vibrar(8); if (this.gesto(m, n)) this.espera(); },
  /* cada 5-9 s, si se ve y no hay nada encima */
  espera() {
    clearTimeout(this.tRato); this.tRato = setTimeout(() => {
      const m = document.querySelector('#app .figura .v-mascot'), r = m?.getBoundingClientRect();
      if (m && !document.hidden && !this.host && r.bottom > 80 && r.top < innerHeight - 120 && !document.querySelector('#hoja.on,.pantalla,.entrada')) this.gesto(m, AL_RATO[this.rato++ % AL_RATO.length]);
      this.espera(); }, 5000 + Math.random() * 4000);
  },
};
document.addEventListener('click', (e) => { const f = e.target.closest('[data-toca]'); if (f) vida.toca(f.querySelector('.v-mascot')); });
