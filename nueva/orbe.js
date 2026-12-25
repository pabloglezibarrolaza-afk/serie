/* ================= EL ORBE =================
   Una bola hecha de puntos en 3D. Cada rango es un material (barro, bronce martillado, hierro facetado…).
   Los ojos son puntos pegados a la superficie: giran, se estrechan y parpadean con ella.
   Se mueve con muelles: primero van los ojos y la cabeza los sigue. */
'use strict';
function crearOrbe() {
  const cv = document.createElement('canvas'); cv.className = 'orbe-cv'; cv.setAttribute('aria-hidden', 'true');
  const RUIDO = `float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float cel(vec3 x){vec3 i=floor(x),f=fract(x);float m=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){vec3 g=vec3(a,b,c),o=vec3(hh(i+g),hh(i+g+7.3),hh(i+g+3.1));m=min(m,length(g+o-f));}return m;}
  // relieve de cada rango: x = altura, y = brillo propio
  vec2 mat(int r,vec3 d,float t){
   if(r==0){float a=ns(d*2.1+3.+t*.05),b=ns(d*5.+9.);return vec2((a-.5)*.22+(b-.5)*.07,(b-.5)*.5);}
   if(r==1){float c=cel(d*3.1);return vec2(-.085*smoothstep(.62,.05,c),.25*smoothstep(.45,.7,c));}
   if(r==2){float m=0.;const float g=1.618;vec3 a=abs(d);vec3 q=vec3(0,1,g)/1.902;m=max(max(dot(a,q),dot(a,q.yzx)),dot(a,q.zxy));return vec2(.80/m-.93,.7*smoothstep(.885,.80,m));}
   if(r==3){float l=sin(d.y*15.+sin(d.x*2.+t*.35)*1.1);return vec2(.022*l,.42*smoothstep(.35,1.,l));}
   if(r==4){float w=sin(9.*acos(clamp(dot(d,normalize(vec3(sin(t*.23),.7,cos(t*.23)))),-1.,1.))-t*1.7),n=ns(d*3.+t*.12);return vec2(.05*w*n,.85*smoothstep(.55,1.,w)*n);}
   if(r==5){float n=ns(d*2.6+t*.03),k=abs(ns(d*4.2+5.)-.5)*2.,g=smoothstep(.20,.0,k),c=cel(d*2.2+2.);return vec2((n-.5)*.17-.05*g-.05*smoothstep(.4,.1,c),1.7*g*(.75+.25*sin(t*2.+n*9.)));}
   float n=ns(d*2.4+vec3(0,-t*.35,t*.1)),m=ns(d*5.+vec3(t*.3,-t*.5,0)),l=pow(smoothstep(.46,.92,n*.7+m*.3),1.5);return vec2(.5*l*(.6+.4*sin(t*1.3+n*8.)),.35+1.3*m*n);}`;
  const VS = `#version 300 es
  precision highp float;layout(location=0) in vec3 d;layout(location=1) in vec4 z;layout(location=2) in vec4 pa;layout(location=3) in vec4 pb;
  // z: azar, tipo (0 piel, 1 ojo, 2 órbita), orden 0..1, lado
  uniform float t,px,k2,m,ec,oy,sq,frac,rlj,capa,onda,zz,cap,brillo,pens,fr,W;uniform vec2 cab,mira,prop;uniform int ra,rb;uniform float ojo[5];uniform vec3 c0,c1,c2;out vec4 co;
  ${RUIDO}
  mat3 giro(vec2 a){float s=sin(a.x),c=cos(a.x),u=sin(a.y),v=cos(a.y);return mat3(c,0,-s,0,1,0,s,0,c)*mat3(1,0,0,0,v,u,0,-u,v);}
  vec2 rel(vec3 q){vec2 a=mat(ra,q,t);if(fr>0.)a=mix(a,mat(rb,q,t),fr);return a;}
  vec3 tri(float u){u=clamp(u,0.,1.);return u<.5?mix(c0,c1,u*2.):mix(c1,c2,u*2.-1.);}
  vec2 cen(float s){return vec2(s*.33,.09)+mira;}
  vec2 punto(float s,vec2 a){return cen(s)+vec2(a.x*ojo[0]+s*ojo[3]*(.5-abs(a.y)),a.y*ojo[1]+ojo[2]*(1.-a.x*a.x)-ojo[2]*.45+s*ojo[4]*a.x);}
  vec3 enBola(vec2 o){float r=min(length(o),.96);o*=r/max(length(o),1e-4);return vec3(o,sqrt(1.-r*r));}
  void main(){mat3 G=giro(cab);vec3 E=vec3(1.+.55*(1.-sq),sq,1.+.55*(1.-sq))*ec;vec3 LU=normalize(vec3(-.5,.72,.55));float al=1.,ta=1.;vec3 p,c;
   if(z.y>.5&&z.y<1.5){vec3 q=enBola(punto(z.w,d.xy));vec3 n=G*q;p=n*1.015*E;p.y+=oy;al=smoothstep(.02,.22,n.z);c=mix(c2,vec3(1),.62)*(.93+.07*z.x);ta=1.16;gl_Position=vec4(p.xy*.70,0,1);gl_PointSize=max(1.6,px*ta*ec);co=vec4(c,al);return;}
   if(z.y>1.5){float a=z.z*6.28318+t*(.42-.1*z.w),k=z.w;vec2 e=vec2(cos(a)*(1.36+.06*k),sin(a));float ro=k<.5?-.42:k<1.5?.6:1.45;p=vec3(e.x*cos(ro)-e.y*.34*sin(ro),e.x*sin(ro)+e.y*.34*cos(ro),e.y)*ec;p.y+=oy;bool det=p.z<0.&&length(p.xy-vec2(0,oy))<1.0*ec;float g=pow(z.x,7.);ta=.5+1.5*g;al=det?0.:(.22+.78*g)*(.45+.55*smoothstep(-1.,1.,p.z))*cap;c=tri(.45+.5*cos(a));gl_Position=vec4(p.xy*.70,0,1);gl_PointSize=max(1.,px*ta);co=vec4(c,al);return;}
   vec3 q=d;if(pens>0.){float b=floor((q.y+1.)*4.5),a=t*(mod(b,2.)<.5?1.:-1.)*1.1*pens;q=vec3(q.x*cos(a)+q.z*sin(a),q.y,-q.x*sin(a)+q.z*cos(a));}
   vec2 h=rel(q);vec3 ta1=normalize(cross(q,abs(q.y)>.9?vec3(1,0,0):vec3(0,1,0))),bi=cross(q,ta1);float e=.045;vec2 h1=rel(normalize(q+ta1*e)),h2=rel(normalize(q+bi*e));vec3 n=normalize(q-ta1*(h1.x-h.x)/e-bi*(h2.x-h.x)/e);
   float an=acos(clamp(q.z,-1.,1.)),on=exp(-pow((an-onda*3.6)*3.2,2.))*max(0.,1.-onda)*step(.001,onda);
   vec3 sp=G*(q*(1.+h.x+.11*on));vec3 N=G*n;float fz=(G*q).z;sp=sp*E;sp.y+=oy;
   float li=max(dot(N,LU),0.),bo=pow(1.-clamp(N.z,0.,1.),2.5),es=pow(max(dot(N,normalize(LU+vec3(0,0,1))),0.),22.);
   vec3 b=tri(.18+.36*q.y+.30*li+.9*h.x);vec3 cs=b*(.34+.78*li)+c2*es*.55+b*bo*.45+mix(c1,c2,.6)*h.y*.75+c2*on*.7;
   // alrededor de los ojos los puntos se apartan y cogen su luz
   float so=1.,lu=0.;if(q.z>0.)for(float s=-1.;s<2.;s+=2.){vec2 r=vec2(ojo[0]+abs(ojo[3])*.45+.055,max(ojo[1],abs(ojo[2])*.6)+.055),o=(q.xy-cen(s))/r;float D=length(o);so*=smoothstep(.93,1.16,D);lu+=exp(-max(0.,D-1.)*2.6)*.42;}
   cs+=mix(c2,vec3(1),.35)*lu*(.35+.4*li);float as=smoothstep(-.12,.30,fz)*mix(.62,1.,li+bo*.5)*so,ss=(.62+.50*clamp(fz,0.,1.))*(1.+.4*h.y+.5*on)*mix(.35,1.,so)*(.82+.36*z.x);
   vec4 I=mix(pa,pb,smoothstep(0.,1.,k2));float mu=max(pa.w*(1.-k2),pb.w*k2),mm=smoothstep(0.,1.,clamp(m*1.7-z.x*.7,0.,1.))*mu;vec3 ip=I.xyz;
   vec3 ci=tri(.45+.5*ip.y+.25*ip.z);float ai=.55+.45*smoothstep(-.4,.4,ip.z),ti=.82;
   if(rlj>.5){float vivo=step(z.z,frac);ai=mix(.28,1.,vivo);ti=mix(.45,.95,vivo);ci=mix(vec3(.45,.53,.62),tri(.35+.6*z.z),vivo);}
   else if(capa>.5){vec3 w=G*ip;ip=w*vec3(ec,ec,ec);ip.y+=oy;bool de=w.z<0.&&length(w.xy)<.93;ai=de?0.:ai;ci=mix(c1,mix(c2,vec3(1),.35),smoothstep(.8,1.25,I.y))*(.55+.5*smoothstep(-.4,.5,w.z));ti=.95;}
   else if(zz>.5){float f=fract(t*.22+I.w*.0+floor(ip.z+.5)*.333);ip=vec3(ip.xy+vec2(.10*sin(f*6.)+.16*f,.42*f),0.);ai=sin(f*3.1416);ci=c2;}
   else{float s=sin(prop.y),k=cos(prop.y);float g=.38*sin(t*.8);ip=vec3(ip.x*cos(g)+ip.z*sin(g),ip.y,-ip.x*sin(g)+ip.z*cos(g));ci*=.55+.75*smoothstep(-.35,.35,ip.z+ip.y*.8);ip=vec3(ip.x*k-ip.y*s,ip.x*s+ip.y*k+prop.x,ip.z);}
   p=mix(sp,ip,mm);float pi=sin(mm*3.1416);p.xy+=vec2(-p.y,p.x)*.22*pi;c=mix(cs,ci,mm);al=mix(as,ai,mm);ta=mix(ss,ti,mm);
   gl_Position=vec4(p.xy*.70,0,1);gl_PointSize=max(1.,px*ta*mix(ec,1.,.45));co=vec4(c*(1.+.35*brillo),al);}`;
  const FS = `#version 300 es
  precision mediump float;in vec4 co;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q),a=co.a*(1.-smoothstep(.72,1.,r));if(a<.01)discard;o=vec4(min(co.rgb,1.)*a,a);}`;
  // la bola de dentro: da volumen y tapa los puntos de atrás. Alrededor, el halo
  const VB = `#version 300 es
  void main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;gl_Position=vec4(p,0,1);}`;
  const FB = `#version 300 es
  precision highp float;uniform float W,ec,oy,sq,halo,brillo,oc;uniform vec3 c0,c1,c2;out vec4 o;void main(){vec2 p=(gl_FragCoord.xy/W*2.-1.)/.70;p.y-=oy;p/=ec*vec2(1.+.55*(1.-sq),sq);float r=length(p);vec3 L=normalize(vec3(-.5,.72,.55));
   float R=.955,a=1.-smoothstep(R-.02,R+.012,r);vec3 n=vec3(p/R,sqrt(max(0.,1.-r*r/(R*R))));float li=max(dot(n,L),0.),f=pow(1.-n.z,3.);vec3 k=vec3(.062,.088,.122);vec3 c=mix(k,c0*.34,.55)*(.42+.95*li)+c1*f*.30+c2*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),40.)*.12+c1*brillo*.18;
   float g=halo*exp(-max(0.,r-.9)*3.4)*(1.-smoothstep(1.05,1.42,length(p)*ec));float A=a*oc;o=vec4(c*A+c1*g*(1.-A)*.55,A+g*(1.-A)*.42);}`;
  let gl, P, B, UP = {}, UB = {}, tam = 0, N = 0, Nt = 0, vivo = false, bufs = {}, raf = 0, ult = 0, T = Math.random() * 50, rango = 0, rAnt = 0, fr = 0;
  let pal = RANGOS[0].c.map((h) => _rgb(h).map((v) => v / 255)), base = 'esfera', forma = 'esfera', hasta = 0, frac = 1, enfado = 0, cara = 'normal', caraHasta = 0, onda = 0, brillo = 0, propAct = '', propAnt = null, k2 = 1, orb = 0;
  const muelle = (v, k, a) => ({ v, o: v, d: 0, k, a }), S = { m: muelle(0, 60, 15), ec: muelle(1, 90, 13), oy: muelle(0, 90, 13), sq: muelle(1, 260, 13), yaw: muelle(0, 34, 9.5), pit: muelle(0, 34, 9.5), mx: muelle(0, 320, 32), my: muelle(0, 320, 32), o0: muelle(.088, 260, 26), o1: muelle(.175, 260, 26), o2: muelle(0, 260, 26), o3: muelle(0, 260, 26), o4: muelle(0, 260, 26) };
  const CARAS = { normal: [.088, .175, 0, 0, 0], feliz: [.135, .046, .125, 0, 0], dormido: [.125, .026, -.06, 0, 0], fuerza: [.046, .115, 0, .20, 0], sorpresa: [.118, .165, 0, 0, 0], enfado: [.115, .085, 0, 0, .075], picaro: [.105, .095, .02, 0, -.03] };
  // cómo se coloca la bola en cada postura: tamaño, altura y qué parte de los puntos se va al objeto
  const POSE = { esfera: [1, 0], pesa: [.70, -.38], corona: [.78, -.26], reloj: [.66, 0], dormir: [.90, -.14], pensar: [1, 0] }, PARTE = { pesa: .36, corona: .34, reloj: .46, dormir: .16 };
  function compila(v, f) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; }
  function monta() {
    try { gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power', preserveDrawingBuffer: true }); if (!gl) return; P = compila(VS, FS); B = compila(VB, FB); } catch (e) { console.error(e); gl = null; return; }
    for (const [p, U] of [[P, UP], [B, UB]]) { const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); U[a] = gl.getUniformLocation(p, a); } }
    bufs = { vao: gl.createVertexArray(), nada: gl.createVertexArray(), d: gl.createBuffer(), z: gl.createBuffer(), pa: gl.createBuffer(), pb: gl.createBuffer() }; N = 0; vivo = true;
  }
  const llena = (b, loc, dat, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, dat, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); };
  let azar = [];
  function puebla() {
    const n = tam < 100 ? 620 : tam < 190 ? 1900 : 2600; if (n === N) return; N = n; const oj = tam < 100 ? 26 : 72, or = tam < 100 ? 0 : 110; Nt = N + oj * 2 + or * 3; const d = new Float32Array(Nt * 3), z = new Float32Array(Nt * 4); azar = [];
    for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, q = Math.sqrt(1 - y * y), a = i * 2.399963; let r = i + 1831565813; r = Math.imul(r ^ r >>> 15, r | 1); r ^= r + Math.imul(r ^ r >>> 7, r | 61); r = ((r ^ r >>> 14) >>> 0) / 4294967296; azar.push(r); d.set([Math.cos(a) * q, y, Math.sin(a) * q], i * 3); z.set([r, 0, i / N, 0], i * 4); }
    let k = N; for (const s of [-1, 1]) for (let i = 0; i < oj; i++, k++) { const r = Math.sqrt((i + .5) / oj), a = i * 2.399963, x = Math.cos(a) * r, y = Math.sin(a) * r, m = Math.pow(Math.pow(Math.abs(x), 3) + Math.pow(Math.abs(y), 3), 1 / 3) / r || 1; d.set([x / m, y / m, 0], k * 3); z.set([Math.random(), 1, i / oj, s], k * 4); }
    for (let o = 0; o < 3; o++) for (let i = 0; i < or; i++, k++) z.set([Math.random(), 2, i / or, o], k * 4);
    gl.bindVertexArray(bufs.vao); llena(bufs.d, 0, d, 3); llena(bufs.z, 1, z, 4); const c = objeto(propAct); llena(bufs.pa, 2, c, 4); llena(bufs.pb, 3, c, 4); k2 = 1;
  }
  /* los objetos: posiciones a las que se van algunos puntos (w = 1 si ese punto se va) */
  function objeto(q) {
    const o = new Float32Array(Nt * 4), par = PARTE[q]; if (!par) return o; const l = []; for (let i = 0; i < N; i++) if (azar[i] < par) l.push(i); const n = l.length; let zs = null;
    if (q === 'dormir') { zs = []; for (const [s, x, y, k] of [[.42, .52, .62, 0], [.32, .84, .86, 1], [.24, 1.06, 1.0, 2]]) puntosDe((c, w, h) => { c.lineWidth = w * .2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(w * .15, h * .15); c.lineTo(w * .85, h * .15); c.lineTo(w * .15, h * .85); c.lineTo(w * .85, h * .85); c.stroke(); }, 60, 60, tam < 100 ? 10 : 6).forEach(([a, b]) => zs.push([x + (a / 60 - .5) * s, y - (b / 60 - .5) * s, k])); }
    l.forEach((i, j) => { const u = (j + .5) / n, a = j * 2.399963; let p;
      if (q === 'reloj') { const g = i / N * 6.28318, r = 1.20 + .062 * Math.cos(a); p = [Math.sin(g) * r, Math.cos(g) * r, .062 * Math.sin(a)]; }
      else if (q === 'corona') { const f = j % 5, g = u * 6.28318 * 5; if (f < 2) { p = [Math.cos(g) * .60, .84 + (f ? .08 : 0), Math.sin(g) * .60]; } else { const w = Math.abs(((g / 6.28318 * 5) % 1) * 2 - 1), al = .50 * w * Math.sqrt((j * .618) % 1) + .04; p = [Math.cos(g) * (.60 + .2 * al), .88 + al, Math.sin(g) * (.60 + .2 * al)]; } }
      else if (q === 'dormir') { p = zs[j % zs.length]; }
      else { const g = j % 10; if (g < 2) p = [(u - .5) * 2.1, Math.cos(a) * .035, Math.sin(a) * .035]; else { const la = j % 2 ? 1 : -1, gr = g < 7, R = gr ? .40 : .27, canto = (j * .382) % 1 < .5, r = canto ? R : R * Math.sqrt((j * .618) % 1), x = gr ? .80 : .97, an = .06; p = [la * (x + (canto ? ((j * .7548) % 1 - .5) * 2 * an : (g % 2 ? an : -an))), Math.cos(a) * r, Math.sin(a) * r]; } }
      o.set([...p, 1], i * 4); }); return o;
  }
  function coge(q) { if (q === propAct) return; if (!vivo || !N) { propAct = q; return; } gl.bindVertexArray(bufs.vao); if (q) { const c = objeto(q); llena(bufs.pa, 2, S.m.v > .05 && propAct ? objeto(propAct) : c, 4); llena(bufs.pb, 3, c, 4); k2 = S.m.v > .05 && propAct ? 0 : 1; propAct = q; } }
  const mov = (s, dt) => { for (let n = Math.ceil(dt / .008), i = 0, h = dt / n; i < n; i++) { s.d += ((s.o - s.v) * s.k - s.d * s.a) * h; s.v += s.d * h; } };
  let sigMira = 0, parp = 3, pk = 1, fija = 0, saltoV = 0, saltoY = 0;
  function paso(dt) {
    T += dt; const ahora = performance.now(); if (hasta && ahora > hasta) { hasta = 0; forma = base; }
    const [ec, oy] = POSE[forma] || POSE.esfera, pq = PARTE[forma] ? forma : ''; if (pq) coge(pq); S.m.o = pq ? 1 : 0; S.ec.o = ec; S.oy.o = oy; k2 = Math.min(1, k2 + dt * 2.2);
    // mirada: salta a otro punto y la cabeza va detrás
    if (forma === 'dormir') { S.mx.o = 0; S.my.o = -.05; S.yaw.o = .12 * Math.sin(T * .3); S.pit.o = .16; }
    else if (T > sigMira && ahora > fija) { sigMira = T + 1.3 + Math.random() * 2.8; const c = Math.random() < .4, x = c ? 0 : (Math.random() - .5) * 2, y = c ? 0 : (Math.random() - .42) * 1.2; mirarA(x, forma === 'pensar' ? .9 : y); }
    if (forma === 'pesa') { S.pit.o = -.10; S.yaw.o = .15 * Math.sin(T * .8); }
    parp -= dt; if (parp < 0) { parp = Math.random() < .18 ? .22 : 2.2 + Math.random() * 3.4; pk = 0; } pk = Math.min(1, pk + dt / .19); const ab = Math.abs(pk * 2 - 1);
    const ca = ahora < caraHasta ? cara : enfado > .4 ? 'enfado' : forma === 'dormir' ? 'dormido' : forma === 'pesa' ? (Math.sin(T * 2.6) > -.2 ? 'fuerza' : 'normal') : 'normal', c = CARAS[ca] || CARAS.normal; for (let i = 0; i < 5; i++) S['o' + i].o = c[i];
    for (const s of Object.values(S)) mov(s, dt); if (saltoV || saltoY > 0) { saltoV -= 13 * dt; saltoY += saltoV * dt; if (saltoY <= 0) { saltoY = 0; S.sq.d -= Math.min(5, Math.abs(saltoV) * 1.5); saltoV = 0; } }
    if (onda) { onda += dt * 1.25; if (onda >= 1) onda = 0; } brillo *= Math.exp(-dt * 2.6); fr = Math.min(1, fr + dt * 1.1); const obj = RANGOS[rango].c.map((h) => _rgb(h).map((v) => v / 255)), q = 1 - Math.exp(-dt * 4), R = [[.62, .12, .16], [.95, .28, .24], [1, .7, .58]]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const o = obj[i][j] + (R[i][j] - obj[i][j]) * Math.min(1, enfado); pal[i][j] += (o - pal[i][j]) * q; } orb += ((rango >= 4 && forma !== 'reloj' && forma !== 'pesa' ? 1 : 0) - orb) * q;
    return ab;
  }
  function mirarA(x, y) { S.mx.o = x * .10; S.my.o = y * .07; S.yaw.o = x * .52; S.pit.o = -y * .34; }
  function pinta(ab) {
    const W = cv.width, L = rango / 6, res = forma === 'dormir' ? .028 * Math.sin(T * 1.25) : .010 * Math.sin(T * 1.9), sq = Math.max(.6, Math.min(1.3, S.sq.v + res)), oy = S.oy.v + saltoY + (_quieto() ? 0 : .012 * Math.sin(T * 1.1)), sube = .5 + .5 * Math.sin(T * 2.6);
    gl.viewport(0, 0, W, W); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const com = (U) => { gl.uniform1f(U.W, W); gl.uniform1f(U.ec, S.ec.v); gl.uniform1f(U.oy, oy - (forma === 'pesa' ? .05 * (1 - sube) : 0)); gl.uniform1f(U.sq, sq - (forma === 'pesa' ? .05 * (1 - sube) : 0)); gl.uniform1f(U.brillo, brillo); pal.forEach((c, i) => gl.uniform3fv(U['c' + i], c)); };
    gl.useProgram(B); com(UB); gl.uniform1f(UB.halo, .10 + .62 * L * L + .5 * brillo); gl.uniform1f(UB.oc, .96); gl.bindVertexArray(bufs.nada); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(P); com(UP); const u = (k, v) => gl.uniform1f(UP[k], v); u('t', _quieto() ? 7 : T); u('px', Math.max(1.5, W * (tam < 100 ? .031 : tam < 190 ? .0168 : .0142))); u('k2', k2); u('m', Math.max(0, S.m.v)); u('frac', frac); u('rlj', propAct === 'reloj' ? 1 : 0); u('capa', propAct === 'corona' ? 1 : 0); u('zz', propAct === 'dormir' ? 1 : 0); u('cap', orb); u('onda', onda); u('pens', forma === 'pensar' ? 1 : 0); u('fr', fr >= 1 ? 0 : fr);
    gl.uniform1i(UP.ra, fr >= 1 ? rango : rAnt); gl.uniform1i(UP.rb, rango); gl.uniform2f(UP.cab, S.yaw.v, S.pit.v); gl.uniform2f(UP.mira, S.mx.v, S.my.v); gl.uniform2f(UP.prop, .62 + .30 * sube * sube * (3 - 2 * sube), .07 * Math.sin(T * 2.6 + .8));
    const o = [0, 1, 2, 3, 4].map((i) => S['o' + i].v); o[1] = Math.max(.02, o[1] * (.08 + .92 * ab)); o[0] *= 1 + .14 * (1 - ab); gl.uniform1fv(UP.ojo, o);
    gl.bindVertexArray(bufs.vao); gl.drawArrays(gl.POINTS, 0, Nt - (tam < 100 ? 0 : 110 * (3 - Math.max(0, rango - 3))));
  }
  function bucle(ms) { raf = requestAnimationFrame(bucle); const dt = Math.min(.05, (ms - ult) / 1000); ult = ms; if (!vivo || !cv.isConnected || !tam || document.hidden) return; const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; pinta(paso(dt)); }
  monta(); if (vivo) raf = requestAnimationFrame(bucle); else { cv.classList.add('plano'); }
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); vivo = false; }); cv.addEventListener('webglcontextrestored', () => { monta(); if (tam) puebla(); });
  const HECHO = { rayo: 'salta', corazon: 'feliz', check: 'feliz' };
  const api = {
    cv,
    montar(el) { if (!el) { cv.remove(); return; } if (cv.parentNode !== el) el.append(cv); const s = el.clientWidth || 48; if (s !== tam) { tam = s; cv.width = cv.height = Math.round(s * Math.min(tam < 100 ? 3 : 2, devicePixelRatio || 1)); if (vivo) puebla(); } if (!vivo) cv.style.background = `radial-gradient(circle at 35% 30%,${RANGOS[rango].c[2]},${RANGOS[rango].c[1]} 45%,${RANGOS[rango].c[0]})`; },
    rango(r) { r = Math.max(0, Math.min(6, r | 0)); if (r === rango) return; rAnt = rango; rango = r; fr = 0; },
    forma(f, seg) { if (HECHO[f]) { api[HECHO[f] === 'salta' ? 'salta' : 'cara'](HECHO[f] === 'salta' ? undefined : 'feliz', seg); return; } if (seg) { forma = f; hasta = performance.now() + seg * 1000; } else { base = f; if (!hasta) forma = f; } },
    cara(c, seg = 1.6) { cara = c; caraHasta = performance.now() + seg * 1000; }, golpe() { onda = .001; brillo = 1; S.sq.d -= 2.4; }, salta() { if (saltoY > 0) return; S.sq.d -= 3; setTimeout(() => { saltoV = 3; S.sq.d += 3.5; }, 110); cara = 'feliz'; caraHasta = performance.now() + 1500; brillo = .8; },
    /* mira hacia un sitio de la pantalla durante un rato */
    mirar(x, y, seg = 1.6) { const r = cv.getBoundingClientRect(); if (!r.width || forma === 'dormir') return; const lim = (v) => Math.max(-1, Math.min(1, v)); mirarA(lim((x - r.left - r.width / 2) / 170), lim((r.top + r.height / 2 - y) / 170)); fija = performance.now() + seg * 1000; },
    frac(v) { frac = v; }, enfado(n) { enfado = n || 0; }, get base() { return base; },
  };
  return api;
}
