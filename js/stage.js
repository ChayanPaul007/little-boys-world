/* stage.js
 * A small WebGL2 painter. World units: the screen is always 1000 tall,
 * x = 0 is the middle, y runs downwards. No libraries.
 */
(function () {
  'use strict';
  const VS = `#version 300 es
  in vec2 p; in vec2 t; uniform vec4 V; uniform vec3 C; out vec2 uv; out vec2 w;
  void main(){ w=p; vec2 q=(p-vec2(C.x,C.y))*C.z; uv=t; gl_Position=vec4(q.x*V.x, -q.y*V.y*V.z, 0., 1.); }`;
  const HEAD = `#version 300 es
  precision highp float; in vec2 uv; in vec2 w; out vec4 o; uniform float T;
  float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }`;
  const FS = {
    /* plain sprite; R = horizon, strength and frequency of painted-water shimmer; F = fade to paper */
    sprite: `uniform sampler2D A; uniform vec4 K; uniform vec4 R; uniform vec4 G;
    void main(){ vec2 q=uv; if(R.y>0.){ float d=max(0.,uv.y-R.x); q.x+=sin(uv.y*R.z*(1.-d*.55)+T*1.7)*R.y*smoothstep(0.,.09,d)*(1.+d*2.); }
      vec4 c=texture(A,q); c.rgb*=K.rgb; if(G.a>0.) c.rgb=mix(c.rgb,G.rgb*c.a,G.a); o=c*K.a; }`,
    /* soft round light or shadow */
    glow: `uniform vec4 K; uniform float E; void main(){ float d=length(uv-.5)*2.; float a=pow(max(0.,1.-d),E); o=vec4(K.rgb*K.a*a,K.a*a); }`,
    /* change picture A into picture B with crayon strokes */
    change: `uniform sampler2D A; uniform sampler2D B; uniform sampler2D N; uniform sampler2D M; uniform float t; uniform int mode; uniform vec4 Q; uniform vec4 E; uniform float asp;
    void main(){ vec4 a=texture(A,uv), b=texture(B,uv); vec2 p=vec2(uv.x*asp,uv.y); float n=texture(N,p*1.9).r, n2=texture(N,p.yx*.7+.3).r, r=0., e=0.;
      if(mode==0){ float c=cos(Q.x),s=sin(Q.x); vec2 q=mat2(c,-s,s,c)*(p-vec2(asp*.5,.5)); float L=abs(asp*c)+abs(s), H=abs(asp*s)+abs(c); q=vec2(q.x/L+.5,q.y/H+.5);
        q.y+=(vn(vec2(q.x*3.,2.))-.5)*.05+(vn(q*vec2(9.,4.))-.5)*.02; float y=q.y*Q.y, k=floor(y), f=fract(y), x=mod(k,2.)<.5?q.x:1.-q.x; float g=(k+x)/(Q.y+.0); float age=(t*(1.+Q.z)-g)/Q.z; float gap=abs(f-.5)*1.1*.5+n*.42+n2*.16; r=smoothstep(gap-.05,gap+.09,age); e=r*(1.-smoothstep(.7,1.05,age)); }
      else if(mode==1){ float wv=sin(p.x*7.+T*1.6)*.014+sin(p.x*15.-T*2.3)*.007+(n2-.5)*.03; float d=t*1.12-(1.-p.y)+wv-.04; r=smoothstep(-.004,.006,d+(n-.5)*.02); e=smoothstep(.05,.0,abs(d-.012))*r; }
      else if(mode==2){ float d=length((p-vec2(Q.x*asp,Q.y))/vec2(1.,Q.w))-t*Q.z; r=smoothstep(.012,-.012,d+(n-.5)*.07+(n2-.5)*.05); e=smoothstep(.07,0.,abs(d+.02))*r; }
      else { float m=texture(M,uv).a; float gap=n*.62+n2*.2+.06; r=smoothstep(gap-.06,gap+.08,m*1.06); e=r*(1.-smoothstep(.72,1.,m)); }
      vec4 c=mix(a,b,r); c.rgb=mix(c.rgb,E.rgb*c.a*(.8+n*.4),e*E.a); o=c; }`,
    /* water seen through its surface */
    water: `uniform float lv; uniform vec4 K; uniform sampler2D N;
    float ca(vec2 p){ float t=T*.55; vec2 i=p; float c=1.; for(int n=0;n<4;n++){ float s=t*(1.-(3.5/float(n+1))); i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x)); c+=1./length(vec2(p.x/(sin(i.x+s)/.005),p.y/(cos(i.y+s)/.005))); } c/=4.; c=1.17-pow(c,1.4); return pow(abs(c),8.); }
    void main(){ float s=lv+sin(w.x*.013+T*1.5)*9.+sin(w.x*.031-T*2.1)*4.5+sin(w.x*.007-T*.8)*8.; float d=w.y-s; if(d<0.){ o=vec4(0.); return; }
      float n=texture(N,w*.0016).r; float dd=clamp(d/900.,0.,1.);
      vec3 c=mix(vec3(.42,.88,.90),vec3(.07,.55,.78),smoothstep(0.,.34,dd)); c=mix(c,vec3(.03,.27,.56),smoothstep(.3,1.,dd)); c+=(n-.5)*.075;
      float k=ca(mod(w*.0115+vec2(0.,d*.002),6.2831)-250.)*exp(-dd*2.); 
      float a=w.x*.004+(w.y-lv)*.0012; float ry=(vn(vec2(a*5.+T*.12,1.))*.6+vn(vec2(a*13.-T*.2,7.))*.4); ry=smoothstep(.5,.95,ry)*exp(-dd*2.2);
      float ln=smoothstep(9.,0.,abs(d-4.)); float sh=exp(-d*.03);
      if(K.w<.5){ c+=k*.34*vec3(.8,1.,.95)+ry*.30*vec3(1.,.98,.8)+sh*.22; c=mix(c,vec3(.95,1.,1.),ln*(.6+.4*n)); o=vec4(c,1.); }
      else { float v=.06+dd*.10; vec3 l=vec3(.7,1.,.95)*(k*.26+ry*.10)+vec3(1.)*ln*.5; o=vec4(vec3(.05,.46,.72)*v+l,v); } }`
  };
  let gl, cv, prog = {}, buf, ibuf, W = 1000, target = null, dpr = 1, cur = null, T = 0, white;
  const texs = {}, S = { cam: { x: 0, y: 500, z: 1 }, tex: texs, get W() { return W; }, get gl() { return gl; } };
  let queue = [], active = 0; S.base = 'assets/';

  function program(fs) {
    const mk = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, HEAD + fs)); gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 1, 't'); gl.linkProgram(p);
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u };
  }
  S.init = function (canvas) {
    cv = canvas; gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!S.keep }); if (!gl) return false;
    setup(); return true;
  };
  function setup() {
    for (const k in FS) prog[k] = program(FS[k]);
    buf = gl.createBuffer(); ibuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    white = mkTex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])); fbos.length = 0; for (const k in slots) delete slots[k];
  }
  S.restore = function () { for (const k in texs) delete texs[k]; setup(); };
  S.resize = function (w, h, ratio) { dpr = ratio; cv.width = Math.round(w * ratio); cv.height = Math.round(h * ratio); W = 1000 * w / h; for (const f of fbos) if (f) { gl.deleteFramebuffer(f.f); gl.deleteTexture(f.t.t); } fbos.length = 0; };
  S.time = t => { T = t; };
  function mkTex(rep) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rep === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t; }
  /* ---- pictures: fetched only when their scene is near, dropped when it is far ---- */
  S.load = function (names) { return Promise.all(names.map(n => { const have = texs[n]; if (have) return have.done; const e = texs[n] = { ok: false }; e.done = new Promise(res => { queue.push({ n, e, res }); pump(); }); return e.done; })); };
  function pump() {
    while (active < 4 && queue.length) {
      const j = queue.shift(); active++; const im = new Image(); im.decoding = 'async';
      const end = () => { active--; j.res(); pump(); };
      im.onload = () => { if (texs[j.n] === j.e && !gl.isContextLost()) { const file = j.n, rep = file === 'tooth.webp' ? 2 : 1; j.e.t = mkTex(rep); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); j.e.w = im.naturalWidth; j.e.h = im.naturalHeight; j.e.ok = true; } end(); };
      im.onerror = end; im.src = (S.inline && S.inline[j.n]) || S.base + j.n;
    }
  }
  S.drop = function (keep) { for (const n in texs) if (texs[n].ok && !keep.has(n)) { gl.deleteTexture(texs[n].t); delete texs[n]; } };
  const get = n => typeof n === 'string' ? (texs[n + '.webp'] || texs[n]) : n;
  S.size = n => { const t = get(n); return t && t.ok ? [t.w, t.h] : null; };

  /* ---- drawing ---- */
  function use(n) { const P = prog[n]; if (cur !== P) { gl.useProgram(P.p); cur = P; } const c = S.cam; gl.uniform4f(P.u.V, 2 / W, .002, target ? -1 : 1, 1); gl.uniform3f(P.u.C, c.x, c.y, c.z); if (P.u.T) gl.uniform1f(P.u.T, T); return P.u; }
  const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t && t.t ? t.t : white); };
  const vq = new Float32Array(16);
  function quad(x0, y0, x1, y1, x2, y2, x3, y3, a) { vq.set([x0, y0, a[0], a[1], x1, y1, a[2], a[1], x2, y2, a[0], a[3], x3, y3, a[2], a[3]]); gl.bufferData(gl.ARRAY_BUFFER, vq, gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  function place(x, y, w, h, o) { const ax = o.ax == null ? .5 : o.ax, ay = o.ay == null ? .5 : o.ay, r = (o.rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), f = o.flip ? -1 : 1, X0 = -ax * w * f, X1 = (1 - ax) * w * f, Y0 = -ay * h, Y1 = (1 - ay) * h, P = (a, b) => [x + a * c - b * s, y + a * s + b * c]; return [...P(X0, Y0), ...P(X1, Y0), ...P(X0, Y1), ...P(X1, Y1)]; }
  const ONE = [1, 1, 1], UV = [0, 0, 1, 1];
  function setK(u, o) { const t = o.tint || ONE, a = o.alpha == null ? 1 : o.alpha; gl.uniform4f(u.K, t[0], t[1], t[2], a); const r = o.ripple; gl.uniform4f(u.R, r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0, 0); const g = o.fade; gl.uniform4f(u.G, g ? g[0] : 0, g ? g[1] : 0, g ? g[2] : 0, g ? g[3] : 0); }
  S.sprite = function (n, x, y, w, h, o) { o = o || {}; const t = get(n); if (!t || !t.ok || o.alpha === 0) return; if (h == null) h = w * t.h / t.w; const u = use('sprite'); bind(0, t); gl.uniform1i(u.A, 0); setK(u, o); if (o.add) gl.blendFunc(gl.ONE, gl.ONE); quad(...place(x, y, w, h, o), o.uv || UV); if (o.add) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
  /* A strip that repeats sideways for ever. */
  S.strip = function (n, y, h, shift, o) { const t = get(n); if (!t || !t.ok) return; const w = h * t.w / t.h, X = W * .5 / S.cam.z + 60, x0 = S.cam.x - X, x1 = S.cam.x + X; o = Object.assign({}, o); o.uv = [(x0 + shift) / w, 0, (x1 + shift) / w, 1]; o.ax = o.ay = 0; if (o.sway) { const k = o.sway; S.mesh(n, x0, y, x1 - x0, h, 24, 1, (a, b) => [(1 - b) * Math.sin(T * 1.6 + a * 9) * k, 0], o); } else S.sprite(n, x0, y, x1 - x0, h, o); };
  /* A picture on a bendable grid: this is how the painted animals move. */
  const grids = {};
  S.mesh = function (n, x, y, w, h, nx, ny, fn, o) {
    const t = get(n); if (!t || !t.ok) return; o = o || {}; const key = nx + '_' + ny; let g = grids[key];
    if (!g) { const ix = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ix.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); } g = grids[key] = { v: new Float32Array((nx + 1) * (ny + 1) * 4), i: new Uint16Array(ix) }; }
    const uv = o.uv || UV; let k = 0; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i / nx, b = j / ny, d = fn(a, b); g.v[k++] = x + a * w + d[0]; g.v[k++] = y + b * h + d[1]; g.v[k++] = uv[0] + (uv[2] - uv[0]) * a; g.v[k++] = uv[1] + (uv[3] - uv[1]) * b; }
    const u = use('sprite'); bind(0, t); gl.uniform1i(u.A, 0); setK(u, o); gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STREAM_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.i, gl.STREAM_DRAW); gl.drawElements(gl.TRIANGLES, g.i.length, gl.UNSIGNED_SHORT, 0);
  };
  S.glow = function (x, y, w, h, c, a, o) { if (a <= 0) return; o = o || {}; const u = use('glow'); gl.uniform4f(u.K, c[0], c[1], c[2], a); gl.uniform1f(u.E, o.pow || 1.7); if (o.add) gl.blendFunc(gl.ONE, gl.ONE); quad(...place(x, y, w, h, o), UV); if (o.add) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
  S.fill = function (c, a) { const s = S.cam; S.cam = { x: 0, y: 500, z: 1 }; const u = use('sprite'); bind(0, { t: white }); gl.uniform1i(u.A, 0); setK(u, { tint: c, alpha: a == null ? 1 : a }); quad(-W, -10, W, -10, -W, 1010, W, 1010, UV); S.cam = s; };
  S.rect = function (x, y, w, h, c, a, o) { S.sprite({ ok: true, t: white, w: 1, h: 1 }, x, y, w, h, Object.assign({ tint: c, alpha: a }, o)); };
  S.water = function (level, front) { const u = use('water'); gl.uniform1f(u.lv, level); gl.uniform4f(u.K, 0, 0, 0, front ? 1 : 0); bind(0, get('tooth')); gl.uniform1i(u.N, 0); quad(-W, -400, W, -400, -W, 1400, W, 1400, UV); };
  /* ---- off-screen pictures and changes between them ---- */
  const fbos = [];
  S.into = function (i, w, h) { // returns a texture handle; draw, then call S.out()
    let f = fbos[i]; const pw = w ? Math.round(w) : cv.width, ph = h ? Math.round(h) : cv.height;
    if (!f || f.pw !== pw || f.ph !== ph) { if (f) { gl.deleteFramebuffer(f.f); gl.deleteTexture(f.t.t); } const t = mkTex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, pw, ph, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); f = fbos[i] = { f: fb, t: { ok: true, t, w: pw, h: ph }, pw, ph }; }
    f.prev = target; f.W = W; f.cam = S.cam; f.up = stack[stack.length - 1]; stack.push(f); target = f; W = 1000 * pw / ph; S.cam = { x: 0, y: 500, z: 1 }; gl.bindFramebuffer(gl.FRAMEBUFFER, f.f); gl.viewport(0, 0, pw, ph); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return f.t;
  };
  const stack = [];
  S.out = function () { const f = stack.pop(), p = f.prev; target = p; W = f.W; S.cam = f.cam; gl.bindFramebuffer(gl.FRAMEBUFFER, p ? p.f : null); gl.viewport(0, 0, p ? p.pw : cv.width, p ? p.ph : cv.height); };
  S.begin = function () { stack.length = 0; target = null; cur = null; W = 1000 * cv.width / cv.height; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.16, .3, .3, 1); gl.clear(gl.COLOR_BUFFER_BIT); };
  /* mode 0 scribble [angle, rows, softness], 1 rising wave, 2 opening circle [x, y, reach, squash], 3 painted mask */
  S.change = function (a, b, t, mode, Q, edge, rect, mask) {
    const u = use('change'), r = rect, w = r ? r[2] : W, h = r ? r[3] : 1000; bind(0, get(a)); bind(1, get(b)); bind(2, get('tooth')); bind(3, mask); gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.uniform1i(u.N, 2); gl.uniform1i(u.M, 3); gl.uniform1f(u.t, t); gl.uniform1i(u.mode, mode); gl.uniform4f(u.Q, ...(Q || [0, 0, 0, 0])); gl.uniform4f(u.E, ...(edge || [0, 0, 0, 0])); gl.uniform1f(u.asp, w / h);
    if (r) quad(...place(r[0], r[1], w, h, { rot: r[4] || 0 }), UV); else { const c = S.cam; S.cam = { x: 0, y: 500, z: 1 }; use('change'); quad(-W / 2, 0, W / 2, 0, -W / 2, 1000, W / 2, 1000, UV); S.cam = c; }
  };
  /* ---- 2D canvases used as pictures (the drawn figures, the paint mask) ---- */
  const slots = {};
  S.canvas = function (key, w, h, draw) { let s = slots[key]; if (!s) { const c = document.createElement('canvas'); s = slots[key] = { c, g: c.getContext('2d'), t: mkTex(), ok: true }; } if (s.c.width !== w || s.c.height !== h) { s.c.width = w; s.c.height = h; } else { s.g.setTransform(1, 0, 0, 1, 0, 0); s.g.clearRect(0, 0, w, h); } draw(s.g, w, h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.c); s.w = w; s.h = h; return s; };
  S.px = () => cv.height / 1000;
  window.Stage = S;
})();
