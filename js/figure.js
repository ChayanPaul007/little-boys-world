/* figure.js
 * The drawn people: a small 2D skeleton with a head that turns in 2.5D.
 * Everything is ink outline + oil pastel fill, like the paintings.
 *
 * Angles are absolute screen angles in degrees: 0 points down, +90 points right.
 * A is the limb drawn behind the body, B the limb drawn in front.
 */
(function () {
  'use strict';
  const D = Math.PI / 180, INK = '#1c1411';
  const dir = a => [Math.sin(a * D), Math.cos(a * D)];
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : typeof a === 'number' ? lerp(a, b, t) : (t < .5 ? a : b);

  /* Proportions. The boy stands about 400 units tall. */
  const BODY = {
    boy:    { thigh: 78, shank: 74, foot: 34, torso: 104, sh: 35, hip: 20, ua: 56, fa: 52, neck: 12, R: 50, arm: 10.5, leg: 14 },
    father: { thigh: 142, shank: 140, foot: 48, torso: 178, sh: 66, hip: 33, ua: 100, fa: 92, neck: 24, R: 58, arm: 19, leg: 25 },
    mother: { thigh: 134, shank: 132, foot: 40, torso: 156, sh: 48, hip: 34, ua: 90, fa: 84, neck: 24, R: 55, arm: 14, leg: 22 }
  };
  const OUTFIT = {
    day:    { skin: '#a86d47', skinHi: '#cd9566', top: '#c8602c', sleeve: 'camo', sleeveLen: .8, bottom: '#c05a29', stripe: 'camo', bottomLen: .92, shoe: 'sandal' },
    yoga:   { base: 'day', shoe: 'bare' },
    swim:   { skin: '#a86d47', skinHi: '#cd9566', top: '#f0b323', sleeve: '#1f5fae', sleeveLen: .8, bottom: '#1f5fae', stripe: '#f0b323', bottomLen: .8, shoe: 'bare', goggles: true },
    hoodie: { skin: '#a86d47', skinHi: '#cd9566', top: 'zigzag', sleeve: 'zigzag', sleeveLen: 2, bottom: '#d9c6a8', bottomLen: 2, shoe: '#26232a', hood: '#e9e4da' },
    father: { skin: '#a26a45', skinHi: '#c08a5e', top: 'check', sleeve: 'check', sleeveLen: 2, bottom: '#3c5272', bottomLen: 2, shoe: '#8b8f98', collar: '#e2b54a', beard: true },
    mother: { skin: '#b57c55', skinHi: '#d39c72', top: '#1c4fb8', sleeve: '#1c4fb8', sleeveLen: .95, sari: true, longHair: true, shoe: 'bare' }
  };
  OUTFIT.yoga = Object.assign({}, OUTFIT.day, { shoe: 'bare' });

  /* ---- textures ------------------------------------------------------- */
  let tex = null, patterns = new WeakMap();
  function rnd(s) { s = Math.sin(s * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
  function build() {
    const camo = cv(120, 120, (g, w) => {
      g.fillStyle = '#b9a47c'; g.fillRect(0, 0, w, w);
      [['#6d6a42', 16], ['#4b3a29', 11], ['#8a8256', 13], ['#2f2a22', 7]].forEach(([c, n], k) => {
        g.fillStyle = c;
        for (let i = 0; i < n; i++) {
          const x = rnd(i + k * 40) * w, y = rnd(i * 3 + k * 71) * w, r = 5 + rnd(i * 7 + k) * 7;
          for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) {
            g.beginPath();
            for (let a = 0; a < 7; a++) { const q = a / 7 * 6.283, rr = r * (.6 + .8 * rnd(i * 11 + a + k * 13)); g.lineTo(x + ox + Math.cos(q) * rr * 1.4, y + oy + Math.sin(q) * rr * .8); }
            g.fill();
          }
        }
      });
    });
    const zig = cv(80, 110, (g, w, h) => {
      g.fillStyle = '#efe9dd'; g.fillRect(0, 0, w, h);
      const band = (y, t, c) => { g.fillStyle = c; g.fillRect(0, y, w, t); };
      const z = (y, a, t, c) => { g.strokeStyle = c; g.lineWidth = t; g.beginPath(); for (let i = -1; i <= 9; i++) g.lineTo(i * 10, y + (i & 1 ? a : -a)); g.stroke(); };
      band(0, 9, '#23262e'); band(13, 4, '#23262e'); z(28, 4, 3.4, '#d5a43c'); z(36, 4, 2.6, '#6d7480'); band(45, 5, '#23262e'); band(54, 16, '#2b3240'); z(62, 4, 3.4, '#dcb04a'); band(75, 4, '#23262e'); z(90, 4, 3.4, '#8d8478'); z(98, 4, 2.4, '#d5a43c');
    });
    const chk = cv(96, 96, (g, w) => {
      g.fillStyle = '#25304d'; g.fillRect(0, 0, w, w);
      g.fillStyle = 'rgba(150,155,175,.55)'; g.fillRect(0, 6, w, 20); g.fillStyle = 'rgba(80,95,140,.6)'; g.fillRect(0, 52, w, 22);
      g.strokeStyle = 'rgba(15,20,36,.8)'; g.lineWidth = 3; for (let i = 0; i <= w; i += 24) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.stroke(); }
    });
    /* Oil pastel tooth: streaks and flecks, laid over the finished figure. */
    const grain = cv(256, 256, (g, w) => {
      const im = g.createImageData(w, w), n = new Float32Array(w * w), m = new Float32Array(w * w);
      for (let i = 0; i < n.length; i++) n[i] = Math.random();
      for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
        let s = 0; for (let k = -4; k <= 4; k++) s += n[((y + k + w) % w) * w + ((x - k + w) % w)];
        m[y * w + x] = s / 9 * .7 + n[y * w + x] * .3;
      }
      for (let i = 0; i < m.length; i++) {
        const v = (m[i] - .5) * 4.2, up = v > 0, a = Math.min(1, Math.abs(v)) * (up ? .22 : .15) * 255;
        im.data[i * 4] = up ? 255 : 40; im.data[i * 4 + 1] = up ? 236 : 20; im.data[i * 4 + 2] = up ? 205 : 24; im.data[i * 4 + 3] = a;
      }
      g.putImageData(im, 0, 0);
    });
    return { camo, zigzag: zig, check: chk, grain };
  }
  function paint(g, c) {
    if (!tex) tex = build();
    if (!tex[c]) return c;
    let p = patterns.get(g); if (!p) patterns.set(g, p = {});
    return p[c] || (p[c] = g.createPattern(tex[c], 'repeat'));
  }

  /* ---- drawing helpers -------------------------------------------------- */
  let boil = 0;
  const jig = (i, k) => (rnd(i * 1.7 + k * 9.1 + boil * 3.3) - .5);
  /* A limb: a soft tube through shoulder, elbow and wrist. */
  function tube(p0, p1, p2, r0, r1, r2, t0, t1, k) {
    const L = [], Rr = [], N = 9, P = new Path2D();
    for (let i = 0; i <= N; i++) {
      const t = lerp(t0, t1, i / N) / 2, u = 1 - t;               // t runs 0..2 over both bones
      const c = .82, q = [p1[0] + (p1[0] - (p0[0] + p2[0]) / 2) * c, p1[1] + (p1[1] - (p0[1] + p2[1]) / 2) * c];
      const x = u * u * p0[0] + 2 * u * t * q[0] + t * t * p2[0], y = u * u * p0[1] + 2 * u * t * q[1] + t * t * p2[1];
      let dx = 2 * u * (q[0] - p0[0]) + 2 * t * (p2[0] - q[0]), dy = 2 * u * (q[1] - p0[1]) + 2 * t * (p2[1] - q[1]);
      const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
      const r = (t < .5 ? lerp(r0, r1, t * 2) : lerp(r1, r2, t * 2 - 1)) + jig(i, k) * .8;
      L.push([x - dy * r, y + dx * r]); Rr.push([x + dy * r, y - dx * r]);
    }
    const cap = (A, C, out) => { const m = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2], w = Math.hypot(A[0] - C[0], A[1] - C[1]) / 2, nx = (A[1] - C[1]) / (2 * w || 1), ny = -(A[0] - C[0]) / (2 * w || 1); return [m[0] + nx * w * out, m[1] + ny * w * out]; };
    const a = L[0], b = Rr[0]; L[0] = mix(a, b, .16); Rr[0] = mix(b, a, .16);
    smooth(P, [cap(a, b, .62)].concat(L, Rr.reverse()), true);
    return P;
  }
  function smooth(P, pts, closed) {
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (closed) {
      let m = mid(pts[n - 1], pts[0]); P.moveTo(m[0], m[1]);
      for (let i = 0; i < n; i++) { m = mid(pts[i], pts[(i + 1) % n]); P.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
      P.closePath();
    } else {
      P.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < n - 1; i++) { const m = mid(pts[i], pts[i + 1]); P.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
      P.lineTo(pts[n - 1][0], pts[n - 1][1]);
    }
  }
  const poly = (pts, closed) => { const P = new Path2D(); smooth(P, pts, closed !== false); return P; };
  /* Outline several overlapping shapes as one, then fill them. */
  function group(g, list, w) {
    g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = (w || 3) * 2;
    for (const [p] of list) g.stroke(p);
    for (const [p, c] of list) { g.fillStyle = paint(g, c); g.fill(p); }
  }
  function shade(g, p, c, dx, dy) { g.save(); g.clip(p); g.translate(dx, dy); g.fillStyle = c; g.beginPath(); g.rect(-900, -900, 1800, 1800); const q = new Path2D(); q.addPath(p); g.fill(mergeEO(q)); g.restore(); }
  function mergeEO(q) { const r = new Path2D(); r.rect(-900, -900, 1800, 1800); r.addPath(q); r._eo = 1; return r; }

  /* ---- skeleton ----------------------------------------------------------- */
  function joints(p, B) {
    const rot = (p.rot || 0), up = [Math.sin((p.lean + rot) * D), -Math.cos((p.lean + rot) * D)], side = [-up[1], up[0]];
    const J = { hip: [0, 0] }, cy = Math.cos(p.yaw || 0), sy = Math.sin(p.yaw || 0);
    J.up = up; J.side = side;
    const T = B.torso * (p.squash || 1);
    J.chest = [up[0] * T, up[1] * T];
    const w = B.sh * (.34 + .66 * Math.abs(cy)), hw = B.hip * (.3 + .7 * Math.abs(cy));
    J.w = w; J.hw = hw;
    const rise = p.shrug || 0;
    J.shA = [J.chest[0] - side[0] * w + up[0] * (rise - 6), J.chest[1] - side[1] * w + up[1] * (rise - 6)];
    J.shB = [J.chest[0] + side[0] * w + up[0] * (rise - 6), J.chest[1] + side[1] * w + up[1] * (rise - 6)];
    if (sy > .75) { const m = (sy - .75) * 4; J.shA = mix(J.shA, [J.chest[0] + side[0] * 7 - up[0] * 8, J.chest[1] + side[1] * 7 - up[1] * 8], m); J.shB = mix(J.shB, [J.chest[0] - side[0] * 5 - up[0] * 8, J.chest[1] - side[1] * 5 - up[1] * 8], m); }
    const hr = rot * D, hs = [Math.cos(hr), Math.sin(hr)];
    J.hA = [-hs[0] * hw, -hs[1] * hw]; J.hB = [hs[0] * hw, hs[1] * hw];
    const limb = (o, l1, l2, a) => { const d1 = dir(a[0] - rot), d2 = dir(a[1] - rot), s1 = a[2] == null ? 1 : a[2], s2 = a[3] == null ? 1 : a[3]; const k = [o[0] + d1[0] * l1 * s1, o[1] + d1[1] * l1 * s1]; return [o, k, [k[0] + d2[0] * l2 * s2, k[1] + d2[1] * l2 * s2]]; };
    J.legA = limb(J.hA, B.thigh, B.shank, p.legA); J.legB = limb(J.hB, B.thigh, B.shank, p.legB);
    J.armA = p.handA ? ik(J.shA, p.handA, B.ua, B.fa, p.bendA == null ? 1 : p.bendA) : limb(J.shA, B.ua, B.fa, p.armA);
    J.armB = p.handB ? ik(J.shB, p.handB, B.ua, B.fa, p.bendB == null ? 1 : p.bendB) : limb(J.shB, B.ua, B.fa, p.armB);
    J.head = [J.chest[0] + up[0] * (B.neck + B.R * .82) + (p.hx || 0), J.chest[1] + up[1] * (B.neck + B.R * .82) + (p.hyo || 0)];
    return J;
  }
  function ik(s, t, a, b, bend) {
    let dx = t[0] - s[0], dy = t[1] - s[1], d = Math.hypot(dx, dy) || 1; const m = a + b - .5;
    if (d > m) { dx *= m / d; dy *= m / d; d = m; } if (d < Math.abs(a - b) + 1) d = Math.abs(a - b) + 1;
    const c = (a * a + d * d - b * b) / (2 * a * d), an = Math.acos(Math.max(-1, Math.min(1, c))) * bend, ba = Math.atan2(dy, dx) + an;
    return [s, [s[0] + Math.cos(ba) * a, s[1] + Math.sin(ba) * a], [s[0] + dx, s[1] + dy]];
  }
  /* Height of the lowest sole below the hip, so feet can stay on the ground. */
  function sole(p, kind) { const J = joints(p, BODY[kind || 'boy']); return Math.max(J.legA[2][1], J.legB[2][1]) + 13 * (kind && kind !== 'boy' ? 1.5 : 1); }

  /* ---- parts ----------------------------------------------------------------- */
  function hand(g, J, O, k, B, grip) {
    const e = J[1], h = J[2]; let dx = h[0] - e[0], dy = h[1] - e[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    const s = B.arm / 10.5, c = [h[0] + dx * 8 * s, h[1] + dy * 8 * s];
    g.save(); g.translate(c[0], c[1]); g.rotate(Math.atan2(dy, dx));
    const p = new Path2D();
    if (grip) p.ellipse(0, 0, 11 * s, 10.5 * s, 0, 0, 7);
    else { p.moveTo(-9 * s, -7 * s); p.quadraticCurveTo(6 * s, -11 * s, 14 * s, -5 * s); p.quadraticCurveTo(18 * s, 1 * s, 13 * s, 6 * s); p.quadraticCurveTo(3 * s, 10 * s, -9 * s, 7 * s); p.closePath(); }
    const th = new Path2D(); th.ellipse(1 * s, -8.5 * s * (k ? -1 : 1), 7.5 * s, 3.8 * s, k ? .5 : -.5, 0, 7);
    group(g, [[th, O.skin], [p, O.skin]], 2.4 * Math.sqrt(s));
    if (!grip) { g.strokeStyle = 'rgba(28,20,17,.5)'; g.lineWidth = 1.5 * s; g.beginPath(); g.moveTo(7 * s, -3 * s); g.lineTo(14 * s, -2 * s); g.moveTo(7 * s, 2 * s); g.lineTo(14 * s, 2 * s); g.stroke(); }
    g.restore();
  }
  function arm(g, J, O, k, B, grip) {
    const a = B.arm, sk = tube(J[0], J[1], J[2], a * 1.05, a * .92, a * .74, 0, 2, k + 1);
    group(g, [[sk, O.skin]], 2.8);
    hilite(g, sk, O.skinHi, -a * .7);
    hand(g, J, O, k, B, grip);
    const L = O.sleeveLen, sl = tube(J[0], J[1], J[2], a * 1.22, a * 1.32, a * 1.14, .02, Math.min(L, 1.9), k + 3);
    group(g, [[sl, O.sleeve]], 2.8);
    hilite(g, sl, 'rgba(255,235,200,.24)', -a * .9);
  }
  function hilite(g, p, c, off) { g.save(); g.clip(p); g.translate(off * .6, off); g.globalAlpha = .55; g.fillStyle = c; g.fill(p); g.restore(); g.save(); g.clip(p); g.globalAlpha = .16; g.translate(-off * .5, -off * 1.5); g.fillStyle = '#2a1020'; g.fill(p); g.restore(); }
  function foot(g, J, O, ang, B, yaw) {
    const a = J[2], s = B.foot / 34, side = Math.sin(yaw);
    g.save(); g.translate(a[0], a[1]); g.rotate(-ang * D);
    const L = lerp(17, 34, Math.abs(side)) * s, sgn = side < -.15 ? -1 : 1; if (Math.abs(side) < .3 && J.k === 0) g.scale(-1, 1); else g.scale(sgn, 1);
    const f = new Path2D(); f.moveTo(-10 * s, -5 * s); f.quadraticCurveTo(-13 * s, 10 * s, -8 * s, 12 * s); f.lineTo(L * .75, 12 * s); f.quadraticCurveTo(L * 1.02, 11 * s, L * .94, 4 * s); f.quadraticCurveTo(L * .6, -1 * s, 9 * s, -7 * s); f.closePath();
    const bare = O.shoe === 'bare', sandal = O.shoe === 'sandal';
    if (bare || sandal) {
      group(g, [[f, O.skin]], 2.6);
      g.strokeStyle = 'rgba(28,20,17,.6)'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 3; i++) { const x = L * (.62 + i * .1); g.moveTo(x, 6 * s); g.lineTo(x + 3, 10 * s); } g.stroke();
      if (sandal) {
        const so = new Path2D(); so.moveTo(-11 * s, 9 * s); so.lineTo(L * .98, 9 * s); so.quadraticCurveTo(L * 1.06, 14 * s, L * .9, 15 * s); so.lineTo(-9 * s, 15 * s); so.closePath();
        group(g, [[so, '#33302f']], 2);
        g.lineCap = 'butt'; g.lineWidth = 8 * s; g.strokeStyle = INK; g.beginPath(); g.moveTo(-2 * s, -7 * s); g.lineTo(-7 * s, 9 * s); g.moveTo(6 * s, -6 * s); g.lineTo(L * .5, 9 * s); g.stroke();
        g.lineWidth = 5 * s; g.strokeStyle = '#8f8d86'; g.stroke();
      }
    } else { group(g, [[f, O.shoe]], 2.8); g.strokeStyle = '#efe9dd'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(-8 * s, 11 * s); g.lineTo(L * .86, 11 * s); g.stroke(); }
    g.restore();
  }
  function leg(g, J, O, k, B, p, ang) {
    const a = B.leg; J.k = k;
    if (O.sari) return;
    if (O.bottomLen < 1.6) { const sk = tube(J[0], J[1], J[2], a, a * .82, a * .6, 0, 2, k + 11); group(g, [[sk, O.skin]], 2.8); hilite(g, sk, O.skinHi, -a * .6); g.strokeStyle = 'rgba(28,20,17,.35)'; g.lineWidth = 1.6; g.beginPath(); g.arc(J[1][0], J[1][1] + 2, 5, .5, 2.4); g.stroke(); }
    foot(g, J, O, ang, B, p.yaw || 0);
    const w = O.bottomLen < 1.6 ? [1.42, 1.5, 1.4] : [1.3, 1.06, .92];
    const sh = tube(J[0], J[1], J[2], a * w[0], a * w[1], a * w[2], 0, O.bottomLen, k + 13);
    group(g, [[sh, O.bottom]], 2.8);
    if (O.stripe) { g.save(); g.clip(sh); g.lineWidth = a * .8; g.strokeStyle = paint(g, O.stripe); const e = lerp3(J, O.bottomLen), off = Math.abs(Math.cos(p.yaw || 0)) * a * (k ? 1 : -1) * 1.05; g.beginPath(); g.moveTo(J[0][0] + off, J[0][1]); g.lineTo(e[0] + off, e[1]); g.stroke(); g.restore(); }
    hilite(g, sh, 'rgba(255,225,180,.28)', -a * .8);
  }
  const lerp3 = (J, t) => t < 1 ? mix(J[0], J[1], t) : mix(J[1], J[2], t - 1);

  function torso(g, J, O, B, p) {
    const u = J.up, s = J.side, w = J.w, hw = J.hw + B.leg * .85, T = B.torso, at = (h, x) => [u[0] * h + s[0] * x, u[1] * h + s[1] * x];
    const pel = poly([at(T * .3, -hw * 1.02), at(T * .3, hw * 1.02), at(-B.leg * .5, hw * 1.1), at(-B.leg * .9, 0), at(-B.leg * .5, -hw * 1.1)]);
    if (!O.sari) { g.fillStyle = paint(g, O.bottom); g.strokeStyle = INK; g.lineWidth = 5; g.save(); g.fill(pel); g.restore(); }
    const br = (p.breath || 0) * 1.6, body = poly([at(T + 5, -w * .55), at(T + 5, w * .55), at(T - 4, w * 1.08), at(T * .72, w * 1.02 + br + B.arm * .4), at(T * .35, hw * 1.02), at(T * .06, hw * 1.12), at(T * .04, 0), at(T * .06, -hw * 1.12), at(T * .35, -hw * 1.02), at(T * .72, -w * 1.02 - br - B.arm * .4), at(T - 4, -w * 1.08)]);
    group(g, [[body, O.top]], 3);
    hilite(g, body, 'rgba(255,225,180,.26)', -w * .5);
    if (O.sleeve === 'camo') { // raglan shoulders
      g.save(); g.clip(body); g.fillStyle = paint(g, 'camo'); g.strokeStyle = INK; g.lineWidth = 2;
      for (const q of [-1, 1]) { const r = poly([at(T + 9, q * w * .3), at(T + 9, q * w * 1.6), at(T * .55, q * w * 1.6), at(T * .74, q * w * .82)]); g.fill(r); g.stroke(r); }
      g.restore();
    }
    if (O.collar) { g.strokeStyle = INK; g.lineWidth = 9; const c = poly([at(T - 14, -w * .02), at(T + 6, -w * .32), at(T + 6, w * .32)]); g.lineWidth = 4; g.stroke(c); g.fillStyle = O.collar; g.fill(c); g.beginPath(); const a = at(T - 14, 0), b = at(T * .1, 0); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = 2.4; g.stroke(); }
    if (O.hood) { const c = poly([at(T - 16, 0), at(T + 2, -w * .78), at(T + 16, -w * .55), at(T + 12, 0), at(T + 16, w * .55), at(T + 2, w * .78)]); group(g, [[c, O.hood]], 2.4); }
    if (O.sari) sari(g, at, T, w, hw, B, p);
    return at;
  }
  function sari(g, at, T, w, hw, B, p) {
    const H = B.thigh + B.shank + 8, sw = (p.sway || 0) * 6, cy = '#c02a72';
    const skirt = poly([at(T * .3, -hw * .86), at(T * .3, hw * .86), at(0, hw * 1.25), [hw * 1.45 + sw * .4, H * .5], [hw * 1.75 + sw, H * .94], [hw * 1.2 + sw, H], [0 + sw, H + 4], [-hw * 1.2 + sw, H], [-hw * 1.7 + sw, H * .94], [-hw * 1.4 + sw * .4, H * .5], at(0, -hw * 1.25)]);
    group(g, [[skirt, cy]], 3);
    g.save(); g.clip(skirt);
    g.strokeStyle = 'rgba(90,10,60,.45)'; g.lineWidth = 3; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 9, 10); g.quadraticCurveTo(i * 13, H * .5, i * 20 + sw, H); g.stroke(); }
    g.fillStyle = '#e3b34e'; for (let y = 24; y < H - 40; y += 30) for (let x = -2; x <= 2; x++) { g.beginPath(); g.ellipse(x * 27 + (y % 60 ? 12 : 0), y, 3.6, 5.6, .3, 0, 7); g.fill(); }
    g.strokeStyle = '#2a4db4'; g.lineWidth = 30; g.beginPath(); g.moveTo(-hw * 2.4 + sw, H - 12); g.quadraticCurveTo(sw, H + 6, hw * 2.4 + sw, H - 12); g.stroke(); g.strokeStyle = '#d8c48a'; g.lineWidth = 4; g.stroke();
    g.restore();
    const pal = poly([at(T + 8, w * .92), at(T + 10, w * .3), at(T * .5, -w * .55), at(T * .2, -hw * 1.05), at(-2, -hw * 1.2), at(-4, hw * .1), at(T * .4, w * .62), at(T * .78, w * 1.12)]);
    group(g, [[pal, '#cf3a80']], 2.6);
    const fall = poly([at(T + 9, w * .5), at(T + 4, w * 1.22), at(T * .5, w * 1.05), [hw * 1.2 + sw * .5, H * .36], [hw * .62 + sw * .6, H * .74], [hw * .05 + sw * .5, H * .7], at(T * .1, hw * .25), at(T * .6, w * .4)]);
    group(g, [[fall, '#c9b98f']], 2.4);
    g.save(); g.clip(fall); g.strokeStyle = '#2f55b8'; g.lineWidth = 9; g.setLineDash([10, 9]); g.beginPath(); let a = at(T + 4, w * .86), b = at(T * .3, w * .72); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(hw * .55 + sw * .5, H * .74); g.stroke(); g.setLineDash([]); g.restore();
    g.strokeStyle = '#e3b34e'; g.lineWidth = 6; g.beginPath(); a = at(T * .3, -hw * .95); b = at(T * .3, hw * .95); g.moveTo(a[0], a[1]); g.quadraticCurveTo(0, a[1] + 9, b[0], b[1]); g.stroke();
    g.strokeStyle = '#f6efdd'; g.lineWidth = 4.5; g.setLineDash([1, 5]); g.lineCap = 'round'; g.beginPath(); a = at(T + 4, -w * .42); b = at(T + 4, w * .42); const c = at(T - 36, 0); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); g.stroke(); g.setLineDash([]);
  }

  /* ---- the head: features sit on a turning ball ------------------------------- */
  const HAIR = [[-1.95, -.42], [-1.62, -.40], [-1.36, -.06], [-1.18, .26], [-1.02, .50], [-.84, .62], [-.66, .40], [-.52, .62], [-.30, .35], [-.16, .60], [.05, .37], [.20, .62], [.40, .40], [.55, .63], [.76, .44], [.92, .60], [1.10, .34], [1.24, .10], [1.38, -.08], [1.62, -.40], [1.95, -.42]];
  const HAIR_M = [[-1.95, -.9], [-1.5, -.8], [-1.3, -.1], [-1.1, .34], [-.7, .66], [-.25, .86], [0, .94], [.25, .86], [.7, .66], [1.1, .34], [1.3, -.1], [1.5, -.8], [1.95, -.9]];
  const HAIR_F = [[-1.95, -.42], [-1.62, -.36], [-1.36, -.02], [-1.18, .34], [-1.0, .62], [-.6, .74], [-.2, .70], [.2, .78], [.6, .72], [1.0, .62], [1.18, .34], [1.36, -.02], [1.62, -.36], [1.95, -.42]];
  function head(g, p, O, B, kind) {
    const R = B.R, y = p.hyaw || 0, pt = p.pitch || 0, s = R / 50, ey = p.gaze || [0, 0], S = Math.sin(y);
    const pr = (lo, la) => { const c = Math.cos(la), X = Math.sin(lo + y) * c, Z = Math.cos(lo + y) * c, Y = Math.sin(la); return [X * R * .95, -(Y * Math.cos(pt) + Z * Math.sin(pt)) * R, Z * Math.cos(pt) - Y * Math.sin(pt)]; };
    const line = (c, w) => { g.strokeStyle = c; g.lineWidth = w * s; g.lineCap = 'round'; g.lineJoin = 'round'; };
    if (O.longHair) { const h = poly([[-R * 1.02, -R * .4], [0, -R * 1.18], [R * 1.02, -R * .4], [R * 1.12, R * .7], [R * 1.22, R * 1.9], [R * .5, R * 2.0], [-R * .5, R * 1.9], [-R * 1.2, R * 1.75], [-R * 1.08, R * .7]]); group(g, [[h, '#1b1518']], 2.6); }
    const ear = q => { const e = pr(q * 1.5, -.06), P = new Path2D(), w = (5 + 6 * Math.max(0, Math.cos(q * 1.5 + y) + .25)) * s; P.ellipse(e[0] * 1.03, e[1] + 2 * s, w, 11 * s, q * .12, 0, 7); group(g, [[P, O.skin]], 2.4); line('rgba(28,20,17,.45)', 1.6); g.beginPath(); g.ellipse(e[0] * 1.03, e[1] + 2 * s, w * .5, 6 * s, 0, 2.2, 5.6); g.stroke(); };
    const zL = Math.cos(-1.5 + y), zR = Math.cos(1.5 + y);
    if (zL < .3) ear(-1); if (zR < .3) ear(1);
    const cx = S * R * .1, py = -pt * R * .1, l = 1 + Math.min(0, S) * .09, r = 1 - Math.max(0, S) * .09, ch = kind === 'boy' ? 1 : 1.08;
    const F = poly([[0, -R * 1.0], [-R * .7, -R * .82], [-R * .95 * l, -R * .1], [-R * .9 * l + cx * .5, R * .36], [-R * .56 + cx, R * .84 * ch + py], [-R * .2 + cx * 1.5, R * 1.06 * ch + py], [R * .2 + cx * 1.5, R * 1.06 * ch + py], [R * .56 + cx, R * .84 * ch + py], [R * .9 * r + cx * .5, R * .36], [R * .95 * r, -R * .1], [R * .7, -R * .82]]);
    group(g, [[F, O.skin]], 3);
    /* warm side light and cheeks */
    g.save(); g.clip(F); g.globalAlpha = .5; g.fillStyle = O.skinHi; let q = pr(-.35, -.1); g.beginPath(); g.ellipse(q[0] - 4 * s, q[1], R * .58, R * .78, .1, 0, 7); g.fill(); g.globalAlpha = .3; g.fillStyle = '#d2603f'; for (const e of [-1, 1]) { q = pr(e * .68, -.36); if (q[2] > .1) { g.beginPath(); g.ellipse(q[0], q[1], 11 * s * Math.max(.4, q[2]), 7 * s, 0, 0, 7); g.fill(); } } g.globalAlpha = .18; g.fillStyle = '#35141c'; g.beginPath(); g.ellipse(cx, R * 1.12, R * .9, R * .3, 0, 0, 7); g.fill(); g.restore();
    if (O.beard) { g.save(); g.clip(F); g.globalAlpha = .55; g.fillStyle = '#2b1d18'; q = pr(0, -.84); g.beginPath(); g.ellipse(q[0], q[1] + 4 * s, 15 * s, 11 * s, 0, 0, 7); g.fill(); g.globalAlpha = .22; g.beginPath(); g.ellipse(q[0], q[1] - 6 * s, R * .75, R * .4, 0, 0, Math.PI); g.fill(); g.restore(); }
    /* eyes */
    const bl = p.blink || 0; g.save(); g.clip(F);
    for (const e of [-1, 1]) {
      const c = pr(e * .42, -.10); if (c[2] < .3) continue;
      const sx = Math.max(.42, Math.min(1, c[2] * 1.12)), rx = 9.2 * s * sx, ry = 8.6 * s * (1 - bl) + .4;
      if (bl < .85) {
        const E = new Path2D(); E.moveTo(c[0] - rx, c[1] + 1); E.quadraticCurveTo(c[0] - rx * .2, c[1] - ry * 1.5, c[0] + rx, c[1]); E.quadraticCurveTo(c[0], c[1] + ry * 1.25, c[0] - rx, c[1] + 1);
        g.fillStyle = '#fbf6ea'; g.fill(E); g.save(); g.clip(E);
        const ix = c[0] + ey[0] * 3.4 * s * sx, iy = c[1] + ey[1] * 3 * s; g.fillStyle = '#2a160f'; g.beginPath(); g.ellipse(ix, iy, 6.6 * s * Math.max(.6, sx), 7.4 * s, 0, 0, 7); g.fill(); g.fillStyle = '#6b3a20'; g.beginPath(); g.ellipse(ix, iy + 2.4 * s, 3.8 * s * sx, 3 * s, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(ix - 2.2 * s, iy - 2.6 * s, 2.1 * s, 0, 7); g.fill(); g.restore();
        line(INK, 3); g.beginPath(); g.moveTo(c[0] - rx - (e < 0 ? 2 : 0) * s, c[1] + 1); g.quadraticCurveTo(c[0] - rx * .2, c[1] - ry * 1.5, c[0] + rx + (e > 0 ? 2 : 0) * s, c[1]); g.stroke(); line('rgba(28,20,17,.4)', 1.3); g.beginPath(); g.moveTo(c[0] - rx, c[1] + 1); g.quadraticCurveTo(c[0], c[1] + ry * 1.25, c[0] + rx, c[1]); g.stroke();
      } else { line(INK, 3); g.beginPath(); g.moveTo(c[0] - rx, c[1]); g.quadraticCurveTo(c[0], c[1] + 5 * s, c[0] + rx, c[1]); g.stroke(); }
      const b0 = pr(e * .66, .20), b1 = pr(e * .42, .26 + (p.brow || 0) * .1), b2 = pr(e * .18, .20 + (p.brow || 0) * .06); line('#1b1311', kind === 'mother' ? 3 : 4.4); g.beginPath(); g.moveTo(b0[0], b0[1]); g.quadraticCurveTo(b1[0], b1[1] - 2 * s, b2[0], b2[1]); g.stroke();
    }
    g.restore();
    /* nose and mouth */
    const n0 = pr(.02, -.12), n1 = pr(0, -.36), n2 = pr(-.10 * Math.sign(S || 1), -.42), out = S * R * .12; line('rgba(45,22,14,.85)', 2.4); g.beginPath();
    if (Math.abs(S) > .35) { g.moveTo(n0[0] + out * .5, n0[1]); g.quadraticCurveTo(n1[0] + out * 1.5, n1[1] - 2 * s, n1[0] + out * 1.1, n1[1] + 2 * s); g.quadraticCurveTo(n1[0] + out * .4, n1[1] + 6 * s, n2[0], n2[1]); } else { const a = pr(-.12, -.38), b = pr(.12, -.38); g.moveTo(a[0], a[1]); g.quadraticCurveTo(n1[0] + out, n1[1] + 6 * s, b[0], b[1]); } g.stroke();
    const sm = p.smile == null ? .6 : p.smile, op = p.open || 0, m0 = pr(-.27, -.64 + sm * .05), m1 = pr(.27, -.64 + sm * .05), mc = pr(0, -.66 - sm * .13);
    if (op > .05) { const M = new Path2D(); M.moveTo(m0[0], m0[1]); M.quadraticCurveTo(mc[0], m0[1] + 2 * s, m1[0], m1[1]); M.quadraticCurveTo(mc[0], mc[1] + (6 + op * 14) * s, m0[0], m0[1]); g.fillStyle = '#5a1a1c'; g.fill(M); g.save(); g.clip(M); g.fillStyle = '#fbf6ea'; g.fillRect(m0[0], m0[1] - 2, m1[0] - m0[0], 5.5 * s); g.fillStyle = '#d0605c'; g.beginPath(); g.ellipse(mc[0], mc[1] + (6 + op * 8) * s, 8 * s, 5 * s, 0, 0, 7); g.fill(); g.restore(); line(INK, 2.6); g.stroke(M); }
    else { line(INK, 2.8); g.beginPath(); g.moveTo(m0[0], m0[1]); g.quadraticCurveTo(mc[0], mc[1] + sm * 5 * s, m1[0], m1[1]); g.stroke(); line('rgba(160,60,50,.45)', 3); g.beginPath(); g.moveTo(lerp(m0[0], mc[0], .55), mc[1] + 5 * s); g.quadraticCurveTo(mc[0], mc[1] + 8 * s, lerp(m1[0], mc[0], .55), mc[1] + 5 * s); g.stroke(); }
    /* hair: the hairline wraps round the ball, the outside follows the skull */
    const H = O._long ? HAIR_M : kind === 'father' ? HAIR_F : HAIR, wind = p.wind || 0, inner = H.map(([lo, la], i) => { const w = la < .5 && Math.abs(lo) < 1 ? wind * .1 * Math.sin(i * 2.1 + (p.t || 0) * 9) : 0; const v = pr(lo + w, la + w * .6); if (v[2] < 0) { const k = Math.sign(v[0]) || 1; return [k * R * .97 * Math.sqrt(Math.max(0, 1 - Math.min(1, (v[1] / R) ** 2))) , v[1], 0]; } return v; });
    const ns = inner.length, P = new Path2D(), A = inner[ns - 1], Z = inner[0];
    P.moveTo(Z[0], Z[1]);
    for (let i = 1; i < ns; i++) { const a = inner[i - 1], b = inner[i]; P.quadraticCurveTo((a[0] + b[0]) / 2 + 1.5 * s, (a[1] + b[1]) / 2 - 1 * s, b[0], b[1]); }
    let a0 = Math.atan2(A[1], A[0]), a1 = Math.atan2(Z[1], Z[0]) - Math.PI * 2; if (a1 < a0 - 6) a1 += Math.PI * 2; if (a1 > a0) a1 -= Math.PI * 2;
    const K = 15, sk = []; for (let i = 0; i <= K; i++) { const a = lerp(a0, a1, i / K), top = Math.max(0, -Math.sin(a)), rr = R * (1.02 + top * .12 + (i % 2 ? .05 : 0) * top) + jig(i, 40) * 1.2 - S * Math.cos(a) * R * .05; const x = Math.cos(a) * rr * .97 - wind * top * 4, yy = Math.sin(a) * rr; sk.push([x, yy]); }
    P.lineTo(sk[0][0], sk[0][1]); for (let i = 1; i < K; i++) P.quadraticCurveTo(sk[i][0], sk[i][1], (sk[i][0] + sk[i + 1][0]) / 2, (sk[i][1] + sk[i + 1][1]) / 2); P.lineTo(sk[K][0], sk[K][1]);
    P.closePath(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 3.4 * s; g.stroke(P); g.fillStyle = '#17110f'; g.fill(P);
    g.save(); g.clip(P); line('rgba(120,120,150,.42)', 2.2); for (let i = -5; i <= 5; i++) { const a = pr(i * .19, .72), b = pr(i * .16 - .1, 1.15); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2, b[0] * 1.05, b[1] * 1.06); g.stroke(); } g.restore();
    if (O.sari) { q = pr(0, .26); g.fillStyle = '#1d2f8f'; g.beginPath(); g.arc(q[0], q[1], 2.8 * s, 0, 7); g.fill(); q = pr(1.25, .1); g.fillStyle = '#b3182f'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(q[0] + 8 + Math.cos(i * 1.257) * 6, q[1] + Math.sin(i * 1.257) * 6, 6, 0, 7); g.fill(); } }
    if (zL >= .3) ear(-1); if (zR >= .3) ear(1);
    if (O.goggles) { const L = pr(-.44, -.06), Q = pr(.44, -.06); line('#12233f', 6); g.beginPath(); g.moveTo(-R * .98, -R * .02); g.lineTo(R * .98, -R * .02); g.stroke(); for (const c of [L, Q]) if (c[2] > .05) { const e = new Path2D(); e.ellipse(c[0], c[1], 14 * s * Math.max(.45, c[2]), 12 * s, 0, 0, 7); g.save(); g.globalAlpha = .34; g.fillStyle = '#7fe3ff'; g.fill(e); g.restore(); line('#12233f', 4.4); g.stroke(e); line('rgba(255,255,255,.8)', 2.4); g.beginPath(); g.arc(c[0], c[1], 8 * s, 3.5, 4.4); g.stroke(); } }
  }

  /* ---- the whole figure ---------------------------------------------------------- */
  function draw(g, p, opt) {
    opt = opt || {}; const kind = opt.kind || 'boy', B = BODY[kind], O = OUTFIT[opt.outfit || (kind === 'boy' ? 'day' : kind)];
    boil = Math.floor((p.t || 0) * 5) % 4;
    const J = joints(p, B), fa = p.footA || 0, fb = p.footB || 0, rot = p.rot || 0;
    g.save(); g.translate(p.x || 0, p.y || 0);
    const armA = () => arm(g, J.armA, O, 0, B, p.gripA), armB = () => arm(g, J.armB, O, 1, B, p.gripB);
    if (!p.armAFront) armA();
    if (p.armBBack) armB();
    leg(g, J.legA, O, 0, B, p, fa - rot); if (!p.legBLate) leg(g, J.legB, O, 1, B, p, fb - rot);
    const u = J.up, nk = tube([J.chest[0] - u[0] * 4, J.chest[1] - u[1] * 4], mix(J.chest, J.head, .4), mix(J.chest, J.head, .8), B.R * .3, B.R * .27, B.R * .27, 0, 2, 30);
    if (O.longHair) { g.save(); g.translate(J.head[0], J.head[1]); g.rotate((rot * .0 + (p.roll || 0)) * D); const R = B.R, h = poly([[-R * 1.0, -R * .4], [0, -R * 1.1], [R * 1.0, -R * .4], [R * 1.15, R * .8], [R * 1.2, R * 2.0], [0, R * 2.05], [-R * 1.15, R * 1.9], [-R * 1.1, R * .8]]); group(g, [[h, '#1b1518']], 2.6); g.restore(); }
    group(g, [[nk, O.skin]], 2.6);
    torso(g, J, O, B, p);
    if (p.legBLate) leg(g, J.legB, O, 1, B, p, fb - rot);
    const face = () => { g.save(); g.translate(J.head[0], J.head[1]); g.rotate(((p.headRot == null ? rot + p.lean * .5 : p.headRot) + (p.roll || 0)) * D); head(g, p, Object.assign({}, O, { longHair: false, _long: O.longHair }), B, kind); g.restore(); };
    if (p.armsOverHead) { face(); if (p.armAFront) armA(); if (!p.armBBack) armB(); } else { if (p.armAFront) armA(); if (!p.armBBack) armB(); face(); }
    g.restore();
    return J;
  }
  /* Lay pastel grain, scene light and a rim light over whatever has been drawn. */
  function finish(g, w, h, L) {
    if (!tex) tex = build(); L = L || {};
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = paint(g, 'grain'); g.fillRect(0, 0, w, h);
    if (L.tint) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = L.tintA; g.fillStyle = L.tint; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    if (L.rim) { const a = L.dir || -1, x = g.createLinearGradient(a < 0 ? 0 : w, 0, a < 0 ? w : 0, h * .5); x.addColorStop(.1, L.rim); x.addColorStop(.62, 'rgba(0,0,0,0)'); g.fillStyle = x; g.fillRect(0, 0, w, h); }
    if (L.dark) { const x = g.createLinearGradient(0, h * .3, 0, h); x.addColorStop(0, 'rgba(0,0,0,0)'); x.addColorStop(1, L.dark); g.fillStyle = x; g.fillRect(0, 0, w, h); }
    g.restore();
  }

  /* ---- poses and cycles ------------------------------------------------------------- */
  const BASE = { lean: 0, rot: 0, yaw: 0, hyaw: 0, pitch: 0, roll: 0, armA: [-10, -4], armB: [10, 4], legA: [-3, -2], legB: [3, 2], footA: 0, footB: 0, smile: .6, open: 0, blink: 0, brow: 0, breath: 0, wind: 0, gaze: [0, 0], squash: 1 };
  const pad = a => a.length < 4 ? [a[0], a[1], 1, 1] : a;
  const pose = o => { const p = Object.assign({}, BASE, o); for (const k of ['armA', 'armB', 'legA', 'legB']) p[k] = pad(p[k]); return p; };
  const blend = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const o = {}; for (const k in a) o[k] = b[k] == null ? a[k] : mix(a[k], b[k], t); for (const k in b) if (!(k in o)) o[k] = b[k]; return o; };
  const cyc = (tab, t) => { t = ((t % 1) + 1) % 1 * tab.length; const i = Math.floor(t), f = t - i, n = tab.length, g = k => tab[(i + k + n) % n], a = g(-1), b = g(0), c = g(1), d = g(2); return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); };
  /* Eight keys per stride: contact, down, stance, push, toe-off, tuck, knee, reach. */
  const RUN = { th: [34, 26, 4, -20, -32, -8, 34, 52], sh: [12, -12, -24, -42, -74, -112, -78, -18], ft: [12, 0, 0, -26, -52, -50, -18, 8] };
  const WALK = { th: [22, 16, 2, -12, -20, -4, 18, 27], sh: [14, 2, -4, -18, -42, -54, -22, 14], ft: [10, 0, 0, -10, -30, -22, 0, 12] };
  function gait(phase, k, t) { // k: 0 walk, 1 run
    const f = (n, q) => lerp(cyc(WALK[n], q), cyc(RUN[n], q), k), a = phase, b = phase + .5, s = Math.cos(phase * 2 * Math.PI), am = lerp(24, 46, k), el = lerp(18, 84, k);
    const p = pose({ lean: lerp(2, 11, k), yaw: 1.2, hyaw: .82, t, wind: k,
      legA: [f('th', a), f('sh', a)], legB: [f('th', b), f('sh', b)], footA: f('ft', a), footB: f('ft', b),
      armA: [-s * am, -s * am * .8 + el], armB: [s * am, s * am * .8 + el], roll: Math.sin(phase * 4 * Math.PI) * 1.4 * k, smile: 1, open: k * .45, gripA: k > .5, gripB: k > .5 });
    p.y = -sole(p) - Math.max(0, Math.sin((phase * 2 + .62) * 2 * Math.PI)) * 13 * k;
    return p;
  }
  function blinkAt(t) { const c = t % 3.7; return c < .16 ? Math.sin(c / .16 * Math.PI) : 0; }

  window.Figure = { draw, finish, pose, blend, gait, sole, joints, BODY, OUTFIT, blinkAt, lerp, mix };
})();
