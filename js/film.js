/* film.js
 * The story. Every scene is a function of p (how far the visitor has scrolled into it,
 * in screen heights) and T (seconds), so scrolling back plays it backwards.
 */
(function () {
  'use strict';
  const S = Stage, F = Figure;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lin = (a, b, x) => clamp((x - a) / (b - a), 0, 1), sm = (a, b, x) => { x = lin(a, b, x); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
  const out = x => 1 - Math.pow(1 - x, 3), back = x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
  /* value along a list of [time, value] keys */
  const key = (p, k) => { if (p <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (p <= k[i][0]) return lerp(k[i - 1][1], k[i][1], sm(k[i - 1][0], k[i][0], p)); return k[k.length - 1][1]; };
  const rnd = i => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  let T = 0, W = 462, move = 1, beat = 0;
  const wide = () => clamp((W - 460) / 800, 0, 1);

  /* ---- shared drawing ---------------------------------------------------------------- */
  function backdrop(n, dx) { const h = Math.max(1000, W * 1.03 * 1300 / 1920), w = h * 1920 / 1300; S.sprite(n, dx || 0, 500, w, h); }
  const BOX = { boy: [560, 600, 280, 500], swim: [760, 640, 330, 330], father: [560, 800, 280, 740], mother: [520, 760, 260, 700] };
  function fig(slot, p, x, y, s, o) {
    o = o || {}; const b = BOX[o.box || o.kind || 'boy'], z = o.px || S.px() * S.cam.z, k = Math.min(Math.ceil(s * z * 10) / 10, 1500 / b[1]), w = Math.ceil(b[0] * k), h = Math.ceil(b[1] * k);
    p.t = T; if (p.y == null) p.y = -F.sole(p, o.kind);
    let J; const c = S.canvas(slot, w, h, g => { g.setTransform(k, 0, 0, k, b[2] * k, b[3] * k); J = F.draw(g, p, o); if (o.over) o.over(g, J, p); F.finish(g, w, h, o.light); });
    if (o.shadow !== 0 && o.shadow != null) S.glow(x, y + 3, 190 * s, 40 * s, [0, 0, 0], o.shadow);
    S.sprite(c, x, y, b[0] * s, b[1] * s, { ax: b[2] / b[0], ay: b[3] / b[1], alpha: o.alpha, flip: o.flip }); return J;
  }
  const alive = p => { p.breath = Math.sin(T * 2.1); p.blink = Math.max(p.blink || 0, F.blinkAt(T)); return p; };
  /* The hummingbird he painted. (x, y) is its middle, s its size in world units per painting pixel. */
  function bird(x, y, s, o) {
    o = o || {}; const f = o.face === -1 ? 1 : -1, r = (o.rot || 0) * Math.PI / 180, fl = o.flap == null ? 1 : o.flap, a = o.alpha == null ? 1 : o.alpha, c = Math.cos(r), n = Math.sin(r);
    const at = (px, py) => { const X = (px - 960) * s * f, Y = (py - 330) * s; return [x + X * c - Y * n, y + X * n + Y * c]; };
    const wv = Math.sin(T * 46) * fl, wing = (off, tint) => { const q = at(1112, 262), sy = 1 - fl * (.5 - .5 * wv) * 1.15, rot = (-10 * fl + wv * 26 + off) * (f > 0 ? 1 : -1) + (o.rot || 0); S.sprite('cut-bird-wing', q[0], q[1], 384 * s, 335 * s * sy, { ax: 38 / 384, ay: 260 / 335, rot, flip: f < 0, alpha: a, tint, fade: o.fade }); };
    if (fl > .05) wing(-46 * fl, [.72, .76, .86]);
    const b = at(1005, 486.5); S.sprite('cut-bird-body', b[0], b[1], 806 * s, 859 * s, { rot: o.rot || 0, flip: f < 0, alpha: a, fade: o.fade });
    wing(0);
  }
  const hover = (x, y, k) => [x + Math.sin(T * 1.7) * 7 * (k || 1), y + Math.sin(T * 2.6 + 1) * 9 * (k || 1)];
  function print(tex, x, y, w, h, o) { // a paper print with a white edge and a soft shadow
    o = o || {}; const b = o.border == null ? 13 : o.border; S.glow(x + 8, y + 14, w * 1.42 + 40, h * 1.3 + 40, [.02, .05, .06], (o.shadow == null ? .5 : o.shadow), { pow: 1.2, rot: o.rot }); S.rect(x, y, w + b * 2, h + b * 2, [.985, .97, .93], 1, { rot: o.rot }); if (tex) S.sprite(tex, x, y, w, h, { rot: o.rot });
  }
  const run = (slot, x, y, s, o) => { const ph = T * 1.45 + beat * 1.3, p = F.gait(ph, o && o.k != null ? o.k : 1, T); p.blink = F.blinkAt(T); return fig(slot, p, x, y, s, Object.assign({ shadow: .3 }, o)); };
  const RUNX = () => (T * 1.45 + beat * 1.3) * 430;
  /* taps leave dabs of pastel; in the painted world they grow into flowers */
  const taps = []; const DAB = [[.93, .28, .2], [.98, .75, .2], [.2, .6, .9], [.45, .75, .3], [.62, .4, .85], [.98, .5, .7]];

  /* ==== Chapter 1: out of the photograph ==================================================== */
  const PH = 500, PW = PH * 963 / 1546, PT = 324, U = PH / 1546;            // print size on the wall
  function lawn(p, boy) { // the drawn version of his photograph
    const t = S.into(2, 620, 620 * 1546 / 963), w = S.W, u = 1000 / 1546, X = q => q * u - w / 2, Y = q => q * u; S.sprite('lawn', 0, 500, w, 1000);
    const wave = sm(3.0, 3.3, p) * (1 - sm(4.6, 5.2, p)), aw = Math.sin(T * 7) * 15 * wave + 26 * wave;
    S.sprite('rhinoarm', X(446), Y(812), 420 * u, 420 * u, { ax: .97, ay: .52, rot: aw });
    const nod = Math.sin(T * 1.9) * 5 * wave; S.mesh('rhino', X(0), 0, w, 1200 * u, 8, 12, (a, b) => [(1 - b) * (1 - b) * (nod + Math.sin(T * 1.3) * 3), Math.sin(T * 2.2) * 1.6 * (1 - b)]);
    if (boy) boy(X(429), Y(1268), 935 * u / 400); S.out(); return t;
  }
  function room(p) {
    const z = key(p, [[.35, 1], [1.5, 1.3], [4.2, 1.3], [5.0, 1]]), cy = key(p, [[.35, 500], [1.5, 566], [4.2, 590], [5.0, 500]]), pan = sm(5.9, 7.2, p) * W * .42;
    S.cam = { x: pan * .55, y: cy, z };
    backdrop('room', pan * .18);
    S.glow(-W * .2, 250, 900, 800, [1, .84, .55], .13 + .03 * Math.sin(T * .7), { add: true, pow: 1.4 });
    const drawn = sm(1.7, 3.0, p), hop = lin(4.35, 4.95, p), inside = p < 4.35;
    /* what he is doing */
    const look = key(p, [[3.0, 0], [3.22, -.75], [3.45, -.75], [3.72, .75], [3.95, .75], [4.12, 0], [5.0, 0], [5.25, .62], [6, .7]]);
    let ps = F.pose({ hyaw: look, gaze: [look * .8, key(p, [[3, 0], [3.3, -.4], [3.8, .2], [4.1, .7], [4.3, .7], [5, 0], [5.3, -.7]])], smile: key(p, [[3.0, .15], [3.8, .5], [4.3, .9], [5.2, .8]]), brow: key(p, [[3.0, -.7], [3.3, .6]]), pitch: key(p, [[4.0, 0], [4.15, -.3], [4.35, -.3], [4.6, 0], [5.0, 0], [5.3, .2]]), open: key(p, [[4.2, 0], [4.6, .8], [5.0, .5], [5.3, .35], [5.9, .2]]), yaw: key(p, [[4.9, 0], [5.6, .25], [5.9, .5]]), armB: [key(p, [[0, 12], [3.5, 12], [3.9, 12]]), 6], armA: [-12, -5] });
    const lift = sm(4.12, 4.35, p) * (1 - sm(4.8, 4.95, p)), air = Math.sin(hop * Math.PI), land = Math.sin(lin(4.9, 5.12, p) * Math.PI);
    ps.legB = [lerp(3, 52, lift), lerp(2, -34, lift)]; ps.legA = [lerp(-3, -30, air) - land * 24, lerp(-2, -44, air) + land * 18]; ps.legB[0] += land * 26; ps.legB[1] -= land * 20; ps.armA = [lerp(-12, -112, Math.max(air, lift * .5)), lerp(-5, -138, Math.max(air, lift * .5))]; ps.armB = [lerp(ps.armB[0], 112, Math.max(air, lift * .5)), lerp(6, 138, Math.max(air, lift * .5))]; ps.squash = 1 - land * .12; ps.lean = lift * 5 * (1 - hop);
    const wk = sm(5.95, 6.15, p); if (wk > 0) { const g = F.gait((p - 5.95) * 2.6, 0, T); ps = F.blend(ps, g, wk * lerp(.25, 1, move)); ps.y = null; }
    alive(ps);
    const s0 = 935 * U / 400, x0 = -PW / 2 + 429 * U, y0 = PT + 1268 * U, e = hop, X = lerp(x0, 26, e) + sm(5.95, 7.3, p) * (W * .5 + 210), Y = lerp(y0, 912, e * e * .4 + e * .6) - air * 96, sc = lerp(s0, .98, e);
    /* the photograph, exactly as it is, then crayoned over */
    const cx = 0, cyy = PT + PH / 2;
    if (drawn <= 0) print('photo-boy.jpg', cx, cyy, PW, PH);
    else { const L = lawn(p, inside ? (x, y, s) => fig('boyIn', Object.assign({}, ps, { y: null }), x, y, s, { px: 1.0, shadow: .28 }) : null); print(null, cx, cyy, PW, PH); S.change('photo-boy.jpg', L, drawn, 0, [-.62, 15, .22, 0], [1, .82, .5, .35], [cx, cyy, PW, PH]); }
    if (!inside) fig('boy', ps, X, Y, sc, { shadow: .34 * (1 - air * .7), light: { rim: 'rgba(255,214,140,.30)', dir: -1 } });
    /* the hummingbird that will lead him */
    const b = lin(4.95, 5.45, p); if (b > 0) { const o2 = out(b), h = hover(lerp(-W * .7, W * .24, o2) + sm(5.95, 7.1, p) * W * .75, lerp(240, 470, o2) - Math.sin(b * 3.1) * 90 - sm(6, 7, p) * 60); bird(h[0], h[1], .15, { rot: -8 }); }
    S.cam = { x: 0, y: 500, z: 1 };
  }

  /* ==== Chapter 2: yoga, study, swim, run ===================================================== */
  const SUN = p => [0, key(p, [[0, 640], [3.6, 300]])];
  function garden(p) {
    backdrop('dawn'); const q = SUN(p), n = sm(0, 3.4, p);
    S.glow(q[0], q[1], 1500, 1500, [1, .78, .42], .42 + .14 * n, { add: true, pow: 2 }); for (let i = 0; i < 12; i++) S.glow(q[0], q[1], 1500, 70, [1, .9, .6], .15 * n, { add: true, rot: i * 15 + T * 1.6, pow: 1.3 }); S.glow(q[0], q[1], 190, 190, [1, .95, .76], 1, { pow: .22 });
    S.strip('dawnhill', 520 + (1 - n) * 14, 400, p * 34);
    S.strip('garden', 690, 354, p * 70, { sway: 3 });
    /* mountain, arms to the sky, then the tree */
    const st = F.pose({ smile: .5 }), nam = F.pose({ armA: [-30, 112], armB: [30, -112], armAFront: true, smile: .6, blink: .2 }), up = F.pose({ armA: [-156, -184, 1.2, 1.3], armB: [156, 184, 1.2, 1.3], armsOverHead: true, smile: .7, pitch: .12 }), tr = F.pose({ armA: [-152, -196, 1.22, 1.34], armB: [152, 196, 1.22, 1.34], legB: [66, -58], footB: -58, legBLate: true, armsOverHead: true, smile: .85, legA: [2, 0] });
    const wa = F.pose({ armA: [-90, -92], armB: [90, 92], legA: [-46, -24], legB: [54, 4], footB: 6, footA: -8, hyaw: .72, smile: .5 });
    let ps = F.blend(st, nam, sm(.75, 1.05, p)); ps = F.blend(ps, up, sm(1.15, 1.5, p)); ps = F.blend(ps, tr, sm(1.6, 2.0, p)); ps = F.blend(ps, wa, sm(2.75, 3.1, p)); ps.armsOverHead = p > 1.15; ps.armAFront = p < 1.3; ps.legBLate = p > 1.6 && p < 2.95;
    const sw = sm(1.9, 2.1, p) * (1 - sm(2.7, 2.9, p)); ps.lean += Math.sin(T * 1.5) * 1.6 * sw; ps.roll = Math.sin(T * 1.5 + 1) * 2 * sw; ps.breath = Math.sin(T * 1.4) * 1.6;
    const inw = 1 - sm(.35, .7, p); if (inw > 0) { ps = F.blend(ps, F.gait(p * 2.6, 0, T), inw * lerp(.3, 1, move)); ps.y = null; } else ps.blink = Math.max(ps.blink, sm(1.9, 2.0, p) * (1 - sm(2.6, 2.7, p)), F.blinkAt(T));
    const x = lerp(-W * .62, 0, out(lin(0, .75, p)));
    S.glow(x, 640, 520, 620, [1, .86, .5], .22 * n, { add: true });
    fig('boy', ps, x, 905, .96, { outfit: 'yoga', shadow: .36, light: { rim: 'rgba(255,196,92,.55)', dir: -1, tint: '#ff9a4a', tintA: .10 } });
    S.sprite('bough', -W / 2 - 60 + Math.sin(T * .8) * 3, -24, Math.min(760, Math.max(560, W * .62)), null, { ax: 0, ay: 0, rot: Math.sin(T * .9) * .7 });
    if (W > 900) S.sprite('bough', W / 2 + 60, -24, 640, null, { ax: 0, ay: 0, flip: true, rot: -Math.sin(T * .9) * .7 });
    const pe = lin(2.0, 2.6, p), h = hover(lerp(W * .30, 92, out(pe)), lerp(430, 372, out(pe))); bird(h[0], h[1], .125, { face: pe > .1 ? -1 : 1, rot: 6 });
    for (let i = 0; i < 9; i++) { const f = (T * .055 + rnd(i)) % 1, xx = (rnd(i + 20) - .5) * W * 1.2 + Math.sin(T + i) * 24; S.sprite('dab', xx, 160 + f * 800, 13, 9, { rot: T * 60 + i * 50, tint: i % 2 ? [1, .72, .8] : [1, .95, .9], alpha: Math.min(1, (1 - f) * 4) * .95 }); }
  }
  function study(p) {
    backdrop('study', 0); S.glow(0, 330, 900, 900, [1, .92, .66], .22 + .03 * Math.sin(T), { add: true });
    for (let i = 0; i < 14; i++) { const f = (T * .02 + rnd(i)) % 1; S.glow((rnd(i + 5) - .5) * Math.min(W, 800) + Math.sin(T * .4 + i) * 20, 300 + f * 460, 7, 7, [1, .95, .75], .7 * Math.sin(f * 3.14), { add: true }); }
    const am = sm(.9, 1.25, p), rd = 1 - am; let ps = F.pose({ armA: [-26, 6], armB: [26, -6], pitch: -.34 * rd + .2 * am, gaze: [Math.sin(T * .9) * .35 * rd + Math.sin(p * 4) * .5 * am, .8 * rd - .6 * am], smile: .5 + .4 * am, open: .55 * am, brow: .5 * am, hyaw: Math.sin(p * 3.2) * .42 * am }); const pt = sm(1.7, 2.0, p) * (1 - sm(2.8, 3.1, p)); ps.armB = [lerp(26, 118, pt), lerp(-6, 158 + Math.sin(T * 3) * 5, pt), 1, 1]; ps.y = 0; alive(ps);
    /* drawings leave the page and fill the room */
    const M = Math.min(W * .5, 420), D = [['d_star', -.62, 250, 92, .75], ['d_rocket', .60, 300, 150, .95], ['d_planet', -.56, 420, 168, 1.15], ['d_star', .22, 150, 70, 1.3], ['d_dino', .60, 520, 170, 1.45], ['d_star', -.86, 560, 60, 1.6]];
    D.forEach((d, i) => { const t = lin(d[4], d[4] + .75, p); if (t <= 0) return; const e = out(t), sp = (1 - e) * 5 + T * .25 + i, ex = d[1] * M + Math.cos(sp) * 10, ey = d[2] + Math.sin(sp * 1.3) * 10; S.glow(lerp(0, ex, e), lerp(752, ey, e), d[3] * 2, d[3] * 2, [1, .95, .7], .2, { add: true }); S.sprite(d[0], lerp(0, ex, e) + Math.sin(e * 6) * 46 * (1 - e), lerp(752, ey, e), d[3] * back(Math.min(1, t * 1.5)), null, { rot: Math.sin(T * 1.1 + i * 2) * 7 + (1 - e) * 160 }); });
    const w = lin(2.1, 3.7, p); if (w > 0) { const x = lerp(0, -W * .10, w) + Math.sin(w * 6.3) * Math.min(W * .34, 260), y = lerp(750, 250, out(w)); whale(x, y, lerp(20, 400, out(w)), -6 + Math.sin(w * 6) * 12); }
    S.glow(0, 640, 560, 460, [1, .86, .46], .55 * am, { add: true });
    fig('boy', ps, 0, 822, 1.16, { light: { rim: 'rgba(255,226,160,.35)', dir: -1 } });
    S.strip('desk', 772, 331, 0); S.sprite('books', -Math.min(W * .37, 300), 806, 170, null, { ay: 1 });
    S.glow(0, 846, 380, 56, [.1, .03, 0], .45);
    S.sprite('book', 0, 858, 300, null, { ay: 1 }); S.glow(0, 770, 300, 120, [1, .95, .7], .5 * am, { add: true });
    const h = hover(W * .3, 610); if (p < 1.4) bird(h[0] + sm(1, 1.4, p) * W * .5, h[1] - sm(1, 1.4, p) * 200, .11, { face: p > 1 ? 1 : -1 });
  }
  function whale(x, y, w, rot, tint) { const h = w * 260 / 580; S.mesh('d_whale', x - w / 2, y - h / 2, w, h, 16, 6, (a, b) => { const k = Math.max(0, a - .45) * 1.8, r = Math.sin(T * 2.4 - a * 3) * .17 * k * k * w, q = rot * Math.PI / 180, X = (a - .5) * w, Y = (b - .5) * h + r; return [X * Math.cos(q) - Y * Math.sin(q) - X, X * Math.sin(q) + Y * Math.cos(q) - (b - .5) * h]; }, { tint }); }
  const LEVEL = p => key(p, [[0, -140], [2.05, -140], [2.95, 440]]);
  function sea(p) {
    const lv = LEVEL(p), up = sm(2.05, 2.95, p); if (lv > -60) { backdrop('day'); S.glow(W * .2, 90, 700, 700, [1, .97, .8], .5, { add: true }); }
    S.water(lv, false); const dy = up * 330;
    S.strip('reef', 700 + dy, 354, RUNX() * .12, { sway: 5 });
    whale(lerp(W * .2, -W * .15, lin(0, 3, p)) + Math.sin(T * .3) * 20, 300 + dy * .7, 330 + 60 * wide(), 4, [1.45, 1.4, 1.22]);
    for (let i = 0; i < 9; i++) { const v = .5 + rnd(i) * .6, span = W + 260, x = span / 2 - ((T * 34 * v + p * 130 * v + rnd(i + 9) * span) % span), y = 420 + rnd(i + 30) * 330 + Math.sin(T * 1.3 + i) * 12 + dy * .85, w = 44 + rnd(i + 3) * 34; S.mesh(i % 2 ? 'fish1' : 'fish2', x - w / 2, y, w, w * .625, 8, 2, a => [0, Math.sin(T * 9 + i - a * 4) * w * .09 * a]); }
    /* dive, glide, then crawl along the surface */
    const d = lin(-.1, .75, p), sf = sm(2.55, 3.0, p), c = T * .62 + p * .7, k = c % 1, pull = key(k, [[0, 176], [.12, 176], [.40, 60], [.55, 14], [.66, 40], [.84, 150], [1, 176]]), kk = Math.sin(c * Math.PI * 6);
    const crawl = a => 180 - ((a % 1) + 1) % 1 * 360; const ca = crawl(c * 1.35), cb = crawl(c * 1.35 + .5);
    let ps = F.pose({ rot: lerp(lerp(150, 80, sm(.1, 1, d)), 84, sf) + Math.sin(c * 6.28) * 3 * (1 - sf), yaw: 1.3, hyaw: .95, headRot: lerp(lerp(70, 6, sm(.2, 1, d)), 2, sf), wind: .5, smile: .9, open: .25 + .5 * sf, armA: [lerp(pull, ca, sf), lerp(pull + (pull < 150 ? 24 : 0), ca + 22, sf)], armB: [lerp(pull - 6, cb, sf), lerp(pull + (pull < 150 ? 30 : 0), cb + 22, sf)], legA: [-4 + kk * 14, -16 + kk * 16], legB: [-4 - kk * 14, -16 - kk * 16], footA: -50, footB: -50 }); ps.y = 0; ps.blink = F.blinkAt(T);
    const x = lerp(-W * .32, -10, out(d)), y = lerp(lerp(-160, 505, out(d)), lv + 30, sf) + Math.sin(c * 6.28) * 9;
    for (let i = 0; i < 22; i++) { const f = (T * .33 * (1 + rnd(i)) + rnd(i + 7)) % 1, r = 6 + rnd(i + 2) * 13, bx = x + 40 + (rnd(i + 11) - .5) * lerp(260, 150, d) - f * 60 + Math.sin(T * 4 + i) * 6, by = y - f * 330; if (by > lv + 14) { S.glow(bx, by, r * 1.5, r * 1.5, [.86, 1, 1], .55 * (1 - f), { pow: .35 }); } }
    fig('boy', ps, x, y, .92, { box: 'swim', outfit: 'swim', light: { tint: '#3fb4d8', tintA: lerp(.06, .04, sf), rim: 'rgba(190,255,250,.45)', dir: 1 } });
    S.water(lv, true);
    if (sf > 0) { for (let i = 0; i < 12; i++) { const f = (T * 1.6 + rnd(i)) % 1; S.glow(x + 120 + (rnd(i + 4) - .3) * 80 * f, lv + 6 - Math.sin(f * 3.14) * (30 + 46 * rnd(i + 8)), 10, 10, [1, 1, 1], .9 * sf * (1 - f), { pow: .5 }); } const h = hover(W * .22, lv - 190); bird(h[0] + (1 - sf) * 200, h[1] - (1 - sf) * 160, .14, { rot: -6 }); }
  }
  function field(p) {
    const dr = sm(2.5, 3.3, p), fd = [.965, .94, .885, dr * .96], X = RUNX();
    backdrop('day', -p * 14); if (dr > 0) S.fill([.965, .94, .885], dr * .92);
    S.strip('hills', 470, 431, X * .05, { fade: fd }); S.strip('trees', 380, 477, X * .22, { fade: fd, sway: 4 });
    S.strip('meadow', 730, 323, X * .8, { fade: fd, sway: 5 });
    run('boy', key(p, [[0, -W * .16], [3.4, -W * .02]]), 892, .92, { light: { rim: 'rgba(255,250,200,.35)', dir: 1 } });
    for (let i = 0; i < 12; i++) { const v = 1 + rnd(i), sp = W + 200, x = sp / 2 - ((T * 170 * v + p * 260 * v + rnd(i + 5) * sp) % sp); S.sprite('dab', x, 330 + rnd(i + 40) * 420 + Math.sin(T * 3 + i) * 26, 13, 9, { rot: T * 200 + i * 70, tint: DAB[i % 6], alpha: .9 * (1 - dr) }); }
    S.strip('fore', 905, 200, X * 1.25, { tint: [.30, .56, .17], fade: fd, sway: 7 });
    const h = hover(W * .27, 420 + Math.sin(p * 3) * 40); bird(h[0], h[1], .15, { rot: -10 + Math.sin(T * 2) * 5, fade: [.93, .9, .84, dr * .5] });
  }

  /* ==== Chapter 3: the page he paints ============================================================ */
  const BR = () => { const w = Math.min(W * .9, 640), h = w * 1090 / 1500; return { x: 0, y: 238 + h / 2 - wide() * 34, w, h, s: w / 1500 }; };
  const restBird = R => [R.x + (960 - 750) * R.s, R.y + (330 - 545) * R.s];
  const GROUND = { bird: [.07, .44, .36], moon: [.13, .20, .56], giraffe: [.38, .25, .66], deer: [.40, .28, .05], elephant: [.28, .43, .10], pier: [.22, .21, .25] };
  function ground(c, X, a) { S.strip('fore', 838, 230, X * .9, { tint: c.map(v => v * .92), sway: 5, alpha: a }); }
  function groundFront(c, X, a) { S.strip('fore', 912, 200, X * 1.25, { tint: c.map(v => v * .55), sway: 8, alpha: a }); }
  /* The brush: first across his picture, then out over the edges of the page. */
  function brushPath(R) { const P = [], L = R.x - R.w / 2, r = R.x + R.w / 2, n = 6; for (let i = 0; i < n; i++) { const y = R.y - R.h / 2 + (i + .5) * R.h / n; P.push(i % 2 ? [r, y] : [L, y], i % 2 ? [L, y] : [r, y]); } const E = W / 2 + 40; [[E, 120], [-E, 190], [-E, 30], [E, 20], [E, 640], [-E, 700], [-E, 560], [E, 850], [-E, 960], [E, 1000]].forEach(q => P.push(q)); return { P, split: n * 2 }; }
  function along(B, t) { const i = Math.min(B.P.length - 2, Math.floor(t * (B.P.length - 1))), f = t * (B.P.length - 1) - i; const a = B.P[i], b = B.P[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), i]; }
  function maskTex(R, t) {
    const B = brushPath(R), h = 420, w = Math.round(h * W / 1000), k = h / 1000, N = B.P.length - 1;
    return S.canvas('mask', w, h, g => { g.setTransform(k, 0, 0, k, w / 2, 0); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#000'; const u = t * N, sp = B.split - 1; const draw = (a, b, lw) => { if (u <= a) return; g.lineWidth = lw; for (const [m, al] of [[1.0, .55], [.74, .75], [.5, 1]]) { g.globalAlpha = al; g.lineWidth = lw * m; g.beginPath(); g.moveTo(...B.P[a]); for (let i = a; i < b && i < u; i++) { const f = Math.min(1, u - i); g.lineTo(lerp(B.P[i][0], B.P[i + 1][0], f), lerp(B.P[i][1], B.P[i + 1][1], f)); } g.stroke(); } }; draw(0, sp, R.h / 6 * 1.75); draw(sp, N, 330); });
  }
  function birdWorld(p, live) { // the green dream behind his hummingbird
    const h = Math.max(1080, W * 1.02 * 1090 / 1500), w = h * 1500 / 1090; S.sprite('plate-bird', w * .5 - W * .5 - (w - W) * .62 - Math.sin(T * .2) * 6, 500, w, h);
  }
  const GROW = [['cloud', -.30, 118, 230, 3.95, 0], ['cloud', .36, 60, 180, 4.15, 0], ['treeA', -.42, 880, 330, 4.0, 1], ['treeB', .46, 870, 280, 4.2, 1], ['bloomC', -.16, 930, 92, 4.3, 1], ['bloomA', .30, 950, 120, 4.4, 1], ['bloomB', -.40, 968, 118, 4.55, 1], ['bloomC', .12, 965, 80, 4.7, 1], ['bloomA', -.02, 940, 70, 4.8, 1]];
  function grown(p, dx) { for (const g of GROW) { const t = lin(g[4], g[4] + .35, p); if (t <= 0) continue; const X = g[1] * Math.min(W, 900) + (g[5] ? dx : dx * .3), w = g[3], sz = S.size(g[0]); if (!sz || X < -W / 2 - w || X > W / 2 + w) continue; const k = Math.max(.01, back(t)), h = w * sz[1] / sz[0]; if (g[5]) S.mesh(g[0], X - w / 2 * k, g[2] - h * k, w * k, h * k, 4, 8, (a, b) => [(1 - b) * (1 - b) * Math.sin(T * 1.7 + g[1] * 9) * 9, 0]); else S.sprite(g[0], X + Math.sin(T * .3) * 9, g[2], w * k, h * k); } }
  function page(p) {
    const R = BR(), t = lin(1.25, 3.35, p), X = RUNX(), done = p > 3.4, fly = sm(4.0, 4.5, p);
    const pageArt = () => { const h = Math.max(1000, W * 1500 / 1100); S.sprite('page', 0, 500, h * 1100 / 1500 * Math.max(1, W / (h * .733)), h); S.sprite('sketch-bird', R.x, R.y, R.w, R.h, { alpha: .8 * sm(.35, .9, p) }); };
    const world = () => { birdWorld(p); if (p < 5.3) { const a = 1 - sm(4.7, 5.2, p), k = 1 + sm(4.6, 5.3, p) * .2; if (a > 0) { S.glow(R.x, R.y + 8, R.w * 1.5, R.h * 1.5, [0, .1, .08], .5 * a, { pow: 1.2 }); S.rect(R.x, R.y, R.w * k + 16, R.h * k + 16, [.98, .97, .93], a); S.sprite(p < 3.98 ? 'art-bird' : 'plate-bird', R.x, R.y, R.w * k, R.h * k, { alpha: a }); } } const mv = sm(5.25, 5.55, p); if (mv < 1) ground(GROUND.bird, 0, 1); if (mv > 0) ground(GROUND.bird, X, mv); };
    if (t <= 0) pageArt(); else if (done) world(); else { const a = S.into(2); pageArt(); S.out(); const b = S.into(3); world(); S.out(); S.change(a, b, 1, 3, null, [1, 1, 1, .18], null, maskTex(R, t)); }
    grown(p, 0);
    /* his signature, in his own hand */
    const sg = lin(3.45, 3.95, p), sa = 1 - sm(4.7, 5.1, p); if (sg > 0 && sa > 0) { const w = Math.min(190, W * .42), sx = R.x + R.w / 2 - w, sy = R.y + R.h / 2 + 34; S.sprite('signature.png', sx, sy, w * sg, w * 255 / 756, { ax: 0, ay: 0, uv: [0, 0, sg, 1], alpha: sa, tint: [1, .98, .92] }); }
    /* the boy and his brush */
    const x0 = lerp(-W * .16, -(R.w / 2 + 110), wide()), x = key(p, [[0, -W * .7], [.6, x0], [1.2, x0], [3.4, x0 + W * .06], [4.4, -W * .12], [5.9, -W * .12]]), y = 915, s = .88; let ps, brush = null;
    if (p > 5.25) { run('boy', x, y, s, { k: sm(5.25, 5.6, p), light: { rim: 'rgba(200,255,170,.3)', dir: 1 } }); }
    else {
      ps = F.pose({ yaw: .55, hyaw: .6, smile: .7 }); const bend = sm(.62, .8, p) * (1 - sm(.92, 1.1, p)); ps.lean = bend * 44; ps.legA = [-4 + bend * 26, -bend * 34]; ps.legB = [6 + bend * 34, -bend * 26]; ps.pitch = -bend * .3; const hold = p > .8 && p < 4.75; ps.y = -F.sole(ps); ps.gripB = hold;
      const J = F.joints(ps, F.BODY.boy), sh = J.shB; let tip;
      if (!hold) { ps.armB = [lerp(14, 60, bend), lerp(10, 40, bend)]; }
      else { let q; const raise = sm(.92, 1.25, p), rest = sm(3.4, 3.7, p); if (t > 0 && t < 1) q = along(brushPath(R), t); else q = t <= 0 ? [lerp(x + 150, brushPath(R).P[0][0], raise), lerp(890, brushPath(R).P[0][1], raise)] : [lerp(brushPath(R).P[21] ? brushPath(R).P[21][0] : 0, x + 190, 1), 900]; if (rest > 0) q = [x + lerp(180, 150, rest), lerp(900, 850 + Math.sin(T * 2) * 5, rest)];
        const dx = (clamp(q[0], -W * .5, W * .5) - x) / s, dy = (q[1] - y) / s - ps.y, a0 = Math.atan2(dy - sh[1], dx - sh[0]), rc = Math.min(98, Math.hypot(dx - sh[0], dy - sh[1]) * .6); ps.handB = [sh[0] + Math.cos(a0) * rc, sh[1] + Math.sin(a0) * rc]; ps.bendB = 1; tip = [dx, dy]; ps.hyaw = clamp((dx - 0) / 160, -.8, .8); ps.pitch = clamp(-(dy + 160) / 500, -.3, .5) * -1 * -1; ps.gaze = [clamp(dx / 200, -.9, .9), clamp((dy + 160) / 260, -.9, .6)]; brush = { h: ps.handB, tip, a: 1 - sm(4.6, 4.75, p) };
        if (dx < 0) ps.yaw = .15; ps.lean = clamp(dx / 40, -7, 9); ps.open = .3 * lin(0, .1, t) * (t < 1 ? 1 : 1); ps.armA = [-34, -10 + Math.sin(T * 3) * 6]; ps.smile = .9; }
      const wk = 1 - sm(.45, .62, p); if (wk > 0) { ps = F.blend(ps, F.gait(p * 2.8, 0, T), wk * lerp(.3, 1, move)); ps.y = null; } alive(ps);
      if (p > .25 && p < .82) { S.glow(x0 + 116, y + 4, 280, 34, [0, 0, 0], .2); S.sprite('brush', x0 + 120, y - 10, 270, null, { rot: 184, alpha: sm(.25, .4, p) }); }
      if (brush && brush.a > 0) { const h = brush.h, d = Math.atan2(brush.tip[1] - h[1], brush.tip[0] - h[0]), hx = x + h[0] * s, hy = y + (ps.y + h[1]) * s, tx = x + brush.tip[0] * s, ty = y + (ps.y + brush.tip[1]) * s; const L = clamp(Math.hypot(tx - hx, ty - hy) / .9, 170, 620); fig('boy', ps, x, y, s, { shadow: .28 }); S.sprite('brush', hx + Math.cos(d) * L * .9, hy + Math.sin(d) * L * .9, L, 46 + L * .03, { ax: 0, rot: d * 180 / Math.PI + 180, alpha: brush.a }); if (t > 0 && t < 1) for (let i = 0; i < 9; i++) { const f = (T * 1.3 + rnd(i)) % 1; S.sprite('dab', tx + (rnd(i + 3) - .5) * 130 * f, ty + f * f * 170, 16 * (1 - f) + 5, null, { tint: DAB[i % 6], alpha: 1 - f }); } }
      else fig('boy', ps, x, y, s, { shadow: .28 });
    }
    /* the bird: it lands on the page as a drawing, he paints it, and it flies again */
    const rb = restBird(R);
    if (p < .75) { const k = sm(.1, .62, p), h = hover(lerp(W * .3, rb[0], k), lerp(400, rb[1], k), 1 - k); bird(h[0], h[1], lerp(.15, R.s, k), { face: k > .45 ? -1 : 1, rot: -8 * (1 - k), flap: 1 - k, alpha: 1 - sm(.55, .74, p), fade: [.97, .95, .9, .4 * k] }); }
    if (p > 3.98) { const k = fly, c = Math.sin(k * Math.PI), h = hover(lerp(rb[0], W * .25, k) - c * W * .24, lerp(rb[1], 470, k) + c * 60, k); bird(h[0], h[1], lerp(R.s, .17, k) * (1 + c * .5), { face: k > .5 ? 1 : -1, flap: sm(3.98, 4.12, p), rot: c * 16 - 8 * k }); }
    const mv = sm(5.25, 5.55, p), gf = sm(3.6, 4.2, p); if (mv < 1) groundFront(GROUND.bird, 0, gf); if (mv > 0) groundFront(GROUND.bird, X, mv);
  }

  /* ==== Chapter 4: running through his paintings =================================================== */
  const ART = [
    { n: 'moon', w: 1000, h: 1520, fx: .42, rip: [.585, .0035, 95], light: { tint: '#3b56c8', tintA: .22, rim: 'rgba(190,220,255,.5)', dir: -1 } },
    { n: 'giraffe', w: 1500, h: 1110, fx: .60, light: { tint: '#b58ad0', tintA: .12, rim: 'rgba(255,230,190,.45)', dir: -1 } },
    { n: 'deer', w: 1000, h: 1480, fx: .16, zoom: 1.28, cy: 405, light: { tint: '#e0a800', tintA: .16, rim: 'rgba(255,240,130,.5)', dir: -1 } },
    { n: 'elephant', w: 1000, h: 1500, fx: .5, rip: [.80, .003, 80], light: { tint: '#c8c020', tintA: .08, rim: 'rgba(255,240,120,.4)', dir: 1 } },
    { n: 'pier', w: 1000, h: 1500, fx: .5, rip: [.475, .0028, 90], light: { tint: '#e0461e', tintA: .20, rim: 'rgba(255,200,90,.6)', dir: 1 } }];
  const STEP = 2.6, FRAME = a => { const land = a.w > a.h, m = Math.min(W * .84, 640); return land ? { w: Math.min(m, 560), h: Math.min(m, 560) * a.h / a.w } : { h: Math.min(m * a.h / a.w, 520), w: Math.min(m * a.h / a.w, 520) * a.w / a.h }; };
  function cover(a, q) { const r = a.h / a.w, h = a.w > a.h ? Math.max(1050, W * 1.06 * r) : clamp(W * .72, 1050, 1160) * (W < 900 && a.zoom || 1), w = h / r, slack = Math.max(0, w - W * 1.02), x = w > W ? clamp((.5 - a.fx) * w, -slack / 2, slack / 2) : 0; return { x: x - (q || 0), y: W < 900 && a.cy ? a.cy : 500 - (h - 1000) * .3, w, h }; }
  /* a painting as a place, with its animal awake. t = seconds of story since we stepped in */
  function place(a, c, p) {
    const n = a.n, plate = { deer: 1, elephant: 1, giraffe: 1, bird: 1 }[n], tex = plate ? 'plate-' + n : 'art-' + n, o = a.rip ? { ripple: a.rip } : null, u = c.h / a.h, X = q => c.x - c.w / 2 + q * u, Y = q => c.y - c.h / 2 + q * u, k = sm(0, .5, p);
    S.sprite(tex, c.x, c.y, c.w, c.h, o);
    /* on wide screens the painting carries on sideways, mirrored, without a second sun or moon */
    const side = S.size('side-' + n) ? 'side-' + n : tex, g = c.w * .97; for (const q of [-1, 1]) for (let i = 1; i < 4; i++) { const X0 = c.x + q * (c.w * .985 - (c.w - g) / 2 + (i - 1) * g); if (q * X0 - g / 2 < W * .52) S.sprite(side, X0, c.y, g + 1, c.h, Object.assign({ flip: i % 2 === 1, uv: [.015, 0, .985, 1] }, o)); else break; }
    if (n === 'moon') { S.glow(X(287), Y(400), 460, 460, [.75, .88, 1], .20 + .06 * Math.sin(T * 1.1), { add: true }); for (let i = 0; i < 26; i++) { const tw = Math.max(0, Math.sin(T * (1.2 + rnd(i)) + i * 2.1)); S.glow(X(230 + rnd(i) * 200), Y(930 + rnd(i + 50) * 420), 26, 6, [1, 1, 1], .75 * tw * k, { add: true }); } for (let i = 0; i < 12; i++) S.glow(X(60 + rnd(i + 70) * 880), Y(40 + rnd(i + 90) * 380), 12, 12, [1, 1, 1], .8 * Math.max(0, Math.sin(T * 1.6 + i * 1.7)) * k, { add: true }); }
    if (n === 'giraffe') { const w = 852 * u, h = 1087 * u, g = (Math.sin(T * .8) * .035 + .16 * sm(.35, 1.0, p) * (1 - sm(1.35, 1.8, p)) * -1 - .02) * k, ear = Math.sin(T * 5) * Math.max(0, Math.sin(T * .9)) * 7 * k; S.mesh('cut-giraffe', X(648), Y(0), w, h, 18, 18, (A, B) => { const m = Math.pow(clamp(1.06 - A * .9 - B * .22, 0, 1), 1.25), t = g * m * 1.6, px = w * .98, py = h * .8, dx = A * w - px, dy = B * h - py, c2 = Math.cos(t), s2 = Math.sin(t); const e = A > .4 && A < .68 && B < .3 && B > .1 ? ear * (1 - Math.abs(A - .54) * 7) : 0; return [dx * c2 - dy * s2 - dx + e, dx * s2 + dy * c2 - dy]; }); }
    if (n === 'deer') { const w = 366 * u, h = 310 * u, g = (Math.sin(T * .9) * .03 + .22 * sm(.4, .75, p) * (1 - sm(1.2, 1.6, p))) * k; S.mesh('cut-deer', X(204), Y(785), w, h, 14, 14, (A, B) => { const m = sm(.68, .42, B + Math.max(0, A - .62) * 1.2) * (A < .97 ? 1 : .8), t = g * m, px = w * .52, py = h * .66, dx = A * w - px, dy = B * h - py, c2 = Math.cos(t), s2 = Math.sin(t), tail = A > .9 && B > .6 ? Math.sin(T * 9) * 3 * k : 0; return [dx * c2 - dy * s2 - dx, dx * s2 + dy * c2 - dy + tail]; }); for (let i = 0; i < 16; i++) { const f = (T * .06 * (1 + rnd(i)) + rnd(i + 5)) % 1; S.sprite('dab', X(rnd(i + 12) * 1000) + Math.sin(T * 1.2 + i) * 30, Y(120) + f * 760, 17, 11, { rot: T * 70 + i * 40, tint: [.45, .27, .08], alpha: k * .85 * Math.min(1, (1 - f) * 5) }); } S.glow(X(150), Y(400), 420, 420, [1, 1, .7], .25 + .05 * Math.sin(T), { add: true }); }
    if (n === 'elephant') { const st = 1 + .10 * sm(.2, 1.9, p), w = 912 * u, h = 984 * u, bx = X(34), by = Y(256), wk = T * 2.1, bob = Math.abs(Math.sin(wk)) * 7 * k; S.glow(X(470), Y(1236), 560 * u, 90 * u, [.1, .05, 0], .35 * k); S.mesh('cut-elephant', bx, by, w, h, 22, 24, (A, B) => { let dx = 0, dy = -bob * (1 - B); const L = sm(.40, .30, A) * sm(.42, .34, B), Rr = sm(.62, .72, A) * sm(.44, .36, B), fl = (.5 - .5 * Math.cos(T * 2.3)) * k * .20; dx += L * (.40 - A) * w * fl; dx -= Rr * (A - .60) * w * fl; dy += (L + Rr) * fl * 24; const tr = Math.exp(-Math.pow((A - .49) / .085, 2)) * Math.pow(clamp((B - .30) / .6, 0, 1), 1.6); dx += tr * Math.sin(T * 1.5) * 46 * k; dy -= tr * (.5 + .5 * Math.sin(T * 1.5 + 1)) * 26 * k; const la = sm(.44, .40, A) * sm(.55, .95, B), lb = sm(.56, .60, A) * sm(.55, .95, B); dy -= la * Math.max(0, Math.sin(wk)) * 26 * k + lb * Math.max(0, -Math.sin(wk)) * 26 * k; const X1 = A * w, Y1 = B * h, cx = w * .48, cy = h; return [dx + (X1 - cx) * (st - 1), dy + (Y1 - cy) * (st - 1) + 30 * (st - 1)]; }); for (let i = 0; i < 18; i++) { const f = (T * .1 + rnd(i)) % 1; S.glow(X(rnd(i + 3) * 1000) + Math.sin(T + i) * 22, Y(1300 - f * 900), 13, 13, [1, .97, .6], .8 * Math.sin(f * 3.14) * k, { add: true }); } }
    if (n === 'pier') { S.glow(X(452), Y(560), 700, 700, [1, .8, .35], .22 + .04 * Math.sin(T), { add: true }); for (let i = 0; i < 22; i++) { const tw = Math.max(0, Math.sin(T * (1 + rnd(i)) + i * 1.9)); S.glow(X(300 + rnd(i) * 330), Y(740 + rnd(i + 50) * 320), 40, 6, [1, .93, .6], .6 * tw * k, { add: true }); } }
  }
  const mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  function frames(p) { // returns the ground colour; p counts from the first frame
    let i = Math.floor(p / STEP), q = p - i * STEP; if (i >= ART.length) { i = ART.length - 1; q = STEP; }
    const next = ART[i], cur = i > 0 ? ART[i - 1] : null, z = sm(1.65, 2.25, q), e = Math.pow(z, 1.5);
    const cq = q0 => (q0) * 16;
    if (cur) place(cur, cover(cur, cq(q + STEP - 2.25)), q + STEP - 2.25); else { birdWorld(5); grown(9, -sm(0, 1.2, p) * W * 1.3 - p * 60); }
    const f = FRAME(next), c = cover(next, cq(Math.max(0, q - 2.25))), en = out(lin(.42, 1.0, q)), x0 = lerp(W * .5 + f.w * .75, 0, en), y0 = (next.w > next.h ? 330 : 350) + Math.sin(T * 1.1) * 7 * (1 - z), r = (lerp(9, 0, en) + Math.sin(T * .9) * 1.1) * (1 - z);
    if (q > .42 && z < 1) { const w = lerp(f.w, c.w, e), h = lerp(f.h, c.h, e), x = lerp(x0, c.x, z), y = lerp(y0, c.y, z); print('art-' + next.n, x, y, w, h, { rot: r, border: 11 + 8 * z, shadow: .55 * (1 - z * .6) }); }
    else if (z >= 1) place(next, c, q - 2.25);
    const g0 = GROUND[cur ? cur.n : 'bird'], g1 = GROUND[next.n], l0 = cur ? cur.light : { rim: 'rgba(200,255,170,.3)', dir: 1 };
    const away = a => a && (a.n === 'deer' || a.n === 'elephant') ? 1 : 0; return { away: lerp(away(cur), away(next), z), g: mix3(g0, g1, z), light: z > .5 ? next.light : l0, last: next.n === 'pier' ? z : 0, z };
  }
  function memories(p) {
    const s = frames(p), X = RUNX(), ga = 1 - s.last; if (ga > .01) ground(s.g, X, ga);
    const x = -W * .12 - s.last * W * .06 - s.away * Math.min(W * .1, 90); run('boy', x, lerp(915, 930, s.last), .88, { light: s.light });
    const h = hover(W * .27, lerp(470, 640, sm(0, .6, p)) + s.away * 150 + Math.sin(p * 2.3) * 26 * (1 - s.last) * sm(0, .6, p)); bird(h[0], h[1], lerp(.17, .15, sm(0, .6, p)), { rot: -8 });
    if (ga > .01) groundFront(s.g, X, ga);
  }

  /* ==== Chapter 5: home ================================================================================ */
  function pandal(p, boy) { // the drawn version of the family photograph
    const t = S.into(3, 760, 760 * 1800 / 1350), w = S.W, u = 1000 / 1800, X = q => q * u - w / 2, Y = q => q * u, come = 1 - sm(3.0, 3.5, p), hug = sm(3.2, 3.7, p); S.sprite('pandal', 0, 500, w, 1000);
    for (let i = 0; i < 12; i++) S.glow(X(820 + i * 13), Y(10 + i * 24), 26, 26, [1, .9, .55], .8 + .2 * Math.sin(T * 3 + i), { add: true });
    const wv = Math.sin(T * 5) * 10; const fa = F.pose({ armA: [lerp(-12, -64, come), lerp(-6, -96 + wv, come)], armB: [lerp(20, 34, hug), lerp(6, 52, come * .5 + hug * .3)], hyaw: .28 * come + .25 * hug * (1 - sm(3.9, 4.3, p)), roll: 3 * hug, smile: 1, brow: .5 }), mo = F.pose({ armA: [lerp(-14, -52, come), lerp(-4, -70, come)], armB: [lerp(12, 66, come), lerp(-28, 112 - wv, come)], hyaw: -.28 * come - .25 * hug * (1 - sm(3.9, 4.3, p)), roll: -3 * hug, smile: 1, open: .35 * come, sway: Math.sin(T * 1.2) });
    fa.breath = Math.sin(T * 1.8); fa.blink = F.blinkAt(T + 1.3); mo.breath = Math.sin(T * 2); mo.blink = F.blinkAt(T + 2.4);
    fig('father', fa, X(372), Y(1700), 1.84 * u, { kind: 'father', px: 1.05, shadow: .4 }); fig('mother', mo, X(935), Y(1716), 1.96 * u, { kind: 'mother', px: 1.05, shadow: .4 }); if (boy) boy(X(655), Y(1722), 2.36 * u); S.out(); return t;
  }
  function home(p) {
    const a = ART[4], h1 = Math.min(560, W * .84 / .75), w1 = h1 * .75, U5 = h1 / 1800, enter = out(lin(1.55, 2.35, p)), px = lerp(W * .5 + w1 * .8, 0, enter), bottom = 936, pan = enter * W * .55, end = sm(3.35, 4.0, p), zz = lerp(1, Math.min(W * .93 / (w1 + 26), (750 + 40 * wide()) / (h1 + 26)), end), pyc = bottom - 13 - h1 / 2, night = sm(3.4, 4.4, p);
    S.cam = { x: 0, y: lerp(500, pyc + 62 / zz + wide() * 10, end), z: zz };
    const c = cover(a, p * 16 + 5.6 + pan); const cs = S.cam; S.cam = { x: 0, y: 500 + end * 30, z: 1 + end * .08 }; W /= S.cam.z; place(a, c, 1 + p); W = S.W; S.cam = cs;
    if (night > 0) S.fill([.16, .05, .07], .52 * night);
    /* a string of lights over the jetty */
    const li = sm(1.7, 2.5, p); if (li > 0) { const sc = S.cam; S.cam = { x: 0, y: 500, z: 1 }; const n = Math.round(15 + 16 * wide()); for (let i = 0; i <= n; i++) { const t = i / n, x = (t - .5) * W * 1.1, y = 40 + Math.sin(t * Math.PI * 2 % Math.PI) * 74 + Math.sin(T * .8 + i * .4) * 3, on = clamp(li * (n + 4) - i, 0, 1); S.glow(x, y, 92, 92, [1, .72, .3], .34 * on * (.85 + .15 * Math.sin(T * 2.2 + i * 1.3)), { add: true }); S.glow(x, y, 17, 17, [1, .95, .75], on, { pow: .5 }); } S.cam = sc; }
    const hop = lin(2.62, 3.1, p), inn = hop >= 1, back2 = sm(3.75, 4.75, p), air = Math.sin(hop * Math.PI);
    /* he slows, looks at the evening, sees them, and runs */
    let ps; const walk = 1 - sm(.3, 1.0, p), go = sm(2.1, 2.35, p) * (1 - sm(2.55, 2.66, p));
    ps = F.pose({ yaw: .5, hyaw: key(p, [[.9, .5], [1.6, .55], [1.9, .8]]), pitch: key(p, [[.8, 0], [1.2, .22], [1.7, .1]]), smile: key(p, [[.8, .4], [1.6, .3], [2, 1]]), open: key(p, [[1.8, 0], [2.0, .8], [3.2, .4], [3.6, 0]]), brow: key(p, [[1.8, 0], [2, .8]]), armA: [-14, -6], armB: [14, 10] });
    if (walk > 0) { ps = F.blend(ps, F.gait(T * lerp(.55, 1.45, sm(1, .5, 1 - walk + .5)) + beat * 1.3, clamp(walk * 1.4 - .4, 0, 1), T), Math.min(1, walk * 1.6)); ps.y = null; }
    if (go > 0) { ps = F.blend(ps, F.gait(T * 1.5 + beat * 1.3, 1, T), go); ps.y = null; }
    if (hop > 0) { const st = F.pose({ smile: .9, open: .3 * (1 - sm(3.3, 3.6, p)), armA: [-8, -3], armB: [8, 3] }), jp = F.pose({ yaw: .5, hyaw: .5, smile: 1, open: .9, armA: [-120, -150], armB: [120, 150], legA: [-34, -70], legB: [40, -40], footB: 10, footA: -30 }); ps = hop < .5 ? F.blend(ps, jp, sm(0, .4, hop)) : F.blend(jp, st, sm(.55, 1, hop)); ps.y = null; }
    ps.blink = Math.max(ps.blink || 0, F.blinkAt(T)); ps.breath = Math.sin(T * 2);
    const L = pandal(p, inn ? (x, y, s) => fig('boyIn', Object.assign({}, ps, { y: null }), x, y, s, { px: 1.05, outfit: 'hoodie', shadow: .35 }) : null);
    if (enter > 0) { S.glow(px, pyc, w1 * 2.6, h1 * 2, [1, .74, .36], .34 + .14 * end, { add: true, pow: 1.5 }); print(null, px, pyc, w1, h1, { shadow: .5 }); if (back2 >= 1) S.sprite('photo-family.jpg', px, pyc, w1, h1); else S.change(L, 'photo-family.jpg', back2, 0, [.62, 15, .22, 0], [1, .86, .6, .35], [px, pyc, w1, h1]); }
    if (!inn) { const x0 = key(p, [[0, -W * .18], [1.2, -W * .2], [2.1, -W * .24], [2.62, -W * .16]]), xi = px + (655 / 1350 - .5) * w1, yi = pyc - h1 / 2 + 1722 * U5; fig('boy', ps, lerp(x0, xi, sm(0, 1, hop)), lerp(930, yi, hop) - air * 120, lerp(.88, 2.36 * U5, hop), { outfit: hop > .5 ? 'hoodie' : 'day', shadow: .35 * (1 - air), light: hop > .5 ? null : a.light }); if (hop > .3 && hop < .8) for (let i = 0; i < 16; i++) { const q = i / 16 * 6.283, r = (hop - .3) * 420; S.sprite('dab', lerp(x0, xi, .6) + Math.cos(q) * r, 640 + Math.sin(q) * r, 20, null, { tint: DAB[i % 6], alpha: 1 - (hop - .3) * 2 }); } }
    const bf = sm(2.6, 3.4, p), h = hover(lerp(W * .26, px + w1 * .33, bf), lerp(lerp(640, pyc - h1 / 2 - 60, enter), pyc - h1 / 2 - 12, bf), 1 - bf * .75); if (p < 3.9) bird(h[0], h[1], lerp(.15, .11, bf), { rot: -6, face: bf > .5 ? -1 : 1, alpha: 1 - sm(3.6, 3.9, p) });
    if (night > 0) for (let i = 0; i < 20; i++) { const f = (T * .03 + rnd(i)) % 1, x = (rnd(i + 8) - .5) * W / zz, y = 1000 - f * 1000; if (Math.abs(x) > w1 / 2 + 20 || y > bottom + 14) S.glow(x + Math.sin(T * .6 + i) * 14, y, 15, 15, [1, .8, .4], .8 * night * Math.sin(f * 3.14), { add: true }); }
    S.cam = { x: 0, y: 500, z: 1 };
  }

  /* ---- the running order ------------------------------------------------------------------------------- */
  const f = n => n.includes('.') ? n : n + '.webp', L = s => s.split(' ').map(f), BIRD = 'cut-bird-body cut-bird-wing dab tooth ';
  const SC = [
    { id: 'room', a: 0, b: 7.3, draw: room, tex: L(BIRD + 'room lawn rhino rhinoarm photo-boy.jpg') },
    { id: 'garden', a: 6.65, b: 10.55, draw: garden, tex: L(BIRD + 'dawn dawnhill garden bough'), via: [0, [-.5, 11, .3, 0], [1, .85, .5, .3]] },
    { id: 'study', a: 10.0, b: 14.0, draw: study, tex: L(BIRD + 'study desk book books d_star d_rocket d_planet d_dino d_whale'), via: [2, null, [1, .96, .75, .9]] },
    { id: 'sea', a: 13.3, b: 17.2, draw: sea, tex: L(BIRD + 'day reef fish1 fish2 d_whale'), via: [1, null, [.92, 1, 1, .8]] },
    { id: 'field', a: 16.6, b: 20.1, draw: field, tex: L(BIRD + 'day hills trees meadow fore'), via: [1, null, [.66, .84, .3, .9]] },
    { id: 'page', a: 19.5, b: 25.3, draw: page, tex: L(BIRD + 'page sketch-bird art-bird plate-bird brush fore cloud treeA treeB bloomA bloomB bloomC signature.png'), via: [0, [.4, 9, .3, 0], [1, 1, 1, .2]] },
    { id: 'memories', a: 25.3, b: 25.3 + STEP * 5, draw: memories, tex: L(BIRD + 'plate-bird fore cloud treeA treeB bloomA bloomB bloomC art-moon side-moon art-giraffe plate-giraffe cut-giraffe art-deer plate-deer side-deer cut-deer art-elephant plate-elephant cut-elephant art-pier side-pier') }];
  const H0 = SC[6].b; SC.push({ id: 'home', a: H0, b: H0 + 6.2, draw: home, tex: L(BIRD + 'art-pier side-pier pandal photo-family.jpg') });
  const END = H0 + 5.4;
  const CAPTIONS = [
    [5.15, 6.45, 'What shall I discover today?', 'low'], [8.1, 9.8, 'How still can I be?', 'top'], [11.0, 12.7, 'What is hiding in here?', 'top'], [14.3, 15.6, 'How deep does the blue go?', 'top'],
    [17.4, 18.9, 'How fast is the wind?', 'top'], [20.0, 21.1, 'What if I paint it myself?', 'top'], [27.45, 28.35, 'So I ran right through the night,', 'top'], [30.05, 30.95, 'said good morning to a giraffe,', 'top'], [32.65, 33.55, 'shared the woods with a deer,', 'top'], [35.25, 36.15, 'and walked with an elephant.', 'top'],
    [H0 + .5, H0 + 1.6, 'Then the day grew quiet.', 'top'], [H0 + 4.8, H0 + 99, 'Of all the worlds I explore, my favourite is the one where you are.', 'end']];
  const CHAPTERS = [[0, 'A little boy with big dreams'], [7.0, 'Exploring his world'], [19.9, 'A world of imagination'], [25.5, 'Memories come alive'], [H0 + .1, 'Home, where love begins']];

  let ready = -1;
  function prepare(b) { // fetch what is near, let go of what is far
    const want = new Set(), order = []; SC.forEach((s, i) => { if (b > s.a - 7 && b < s.b + 3) order.push([b >= s.a - .2 && b <= s.b ? 0 : Math.abs(s.a - b), s]); if (b > s.a - 11 && b < s.b + 6) s.tex.forEach(t => want.add(t)); });
    order.sort((x, y) => x[0] - y[0]); order.forEach(o => S.load(o[1].tex)); S.drop(want);
  }
  function has(s) { return s.tex.every(t => S.tex[t] && S.tex[t].ok); }
  function render(b, t, o) {
    T = t; beat = clamp(b, 0, END); move = o && o.move != null ? o.move : 1; S.time(t); S.begin(); W = S.W; S.cam = { x: 0, y: 500, z: 1 };
    let i = SC.length - 1; while (i > 0 && beat < SC[i].a) i--; const A = SC[i], P = i > 0 && beat < SC[i - 1].b ? SC[i - 1] : null;
    if (P && A.via) { const v = lin(A.a, P.b, beat), v2 = A.via[0] === 0 ? v : v * v * (3 - 2 * v); const a = S.into(0); P.draw(beat - P.a); S.out(); const c = S.into(1); A.draw(beat - A.a); S.out(); let Q = A.via[1]; if (A.via[0] === 2) { const s = SUN(beat - P.a); Q = [s[0] / W + .5, s[1] / 1000, 1.3 + W / 1400, 1]; } S.change(a, c, v2, A.via[0], Q, A.via[2]); }
    else A.draw(beat - A.a);
    for (const k of taps) { const q = (t - k.t) / 1.6; if (q < 0 || q > 1) continue; const g = out(Math.min(1, q * 2.4)); for (let j = 0; j < 6; j++) { const an = j * 1.05 + k.i, r = j ? 46 * g : 0; S.sprite('dab', k.x + Math.cos(an) * r, k.y + Math.sin(an) * r + q * q * 40 * (j ? 1 : 0), (j ? 26 : 74) * g, null, { tint: DAB[(k.i + (j ? j : 0)) % 6], alpha: (1 - q) * .95, rot: k.i * 40 + j * 30 }); } }
    while (taps.length && t - taps[0].t > 2) taps.shift();
  }
  let ti = 0; const tap = (nx, ny) => { taps.push({ x: (nx - .5) * W, y: ny * 1000, t: T, i: ti++ }); if (taps.length > 24) taps.shift(); };
  window.Film = { render, prepare, has, SC, END, CAPTIONS, CHAPTERS, tap, sceneAt: b => SC.filter(s => b >= s.a && b <= s.b) };
})();
