/* app.js: ties the film to the scroll bar, and runs the controls. */
(function () {
  'use strict';
  const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  if (root.classList.contains('still')) return;
  const film = $('#film'), stage = $('.stage'), screen = $('#screen');
  Stage.keep = /[?&]capture/.test(location.search); Stage.inline = window.INLINE && Object.fromEntries(Object.entries(window.INLINE).map(([k, v]) => [k.replace('assets/', ''), v]));
  let ok = false; try { ok = Stage.init(screen); } catch (e) { console.error(e); }
  if (!ok) { root.className = 'still'; return; } // no WebGL2: show the picture book instead

  const SPEED = .30;                       // screens per second when the film plays itself
  const COLOURS = ['#f0702c', '#58a65c', '#c9447a', '#3f7fe0', '#f8b52e'];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  let H = 1, w0 = 0, h0 = 0, beat = 0, target = 0, vel = 0, last = 0, playing = false, auto = 0, waitSince = 0, chapter = -1, ratio = Math.min(devicePixelRatio || 1, 2), slow = 0, nFrames = 0, nameTimer = 0, shown = false, clock = 0;

  /* captions, chapters */
  const caps = Film.CAPTIONS.map(([a, b, text, cls]) => { const p = document.createElement('p'); p.className = 'cap ' + cls; const s = document.createElement('span'); s.textContent = text; p.append(s); $('.captions').append(p); return { a, b, p, on: null }; });
  const dots = Film.CHAPTERS.map(([b, name], i) => { const e = document.createElement('button'); e.type = 'button'; e.setAttribute('aria-label', 'Chapter ' + (i + 1) + ': ' + name); e.style.setProperty('--dab', COLOURS[i]); e.append(document.createElement('i')); e.addEventListener('click', () => { play(false); go(b); }); $('.chapters').append(e); return e; });

  function measure() {
    const w = stage.clientWidth, h = stage.clientHeight; if (w === w0 && Math.abs(h - h0) < 90 && h0) return; const keep = h0 ? target : null; w0 = w; h0 = h; H = h; film.style.height = (Film.END + 1) * h + 'px'; Stage.resize(w, h, ratio); if (keep != null && scrollY < film.offsetHeight) scrollTo(0, film.offsetTop + keep * H);
  }
  function go(b) { scrollTo({ top: film.offsetTop + b * H, behavior: 'instant' }); }
  function play(on) {
    playing = on; root.classList.toggle('playing', on); $('.play').setAttribute('aria-label', on ? 'Pause the film' : 'Play the film'); auto = scrollY;
    if (on && (target >= Film.END - .05)) { go(0); auto = film.offsetTop; }
  }
  $$('[data-play]').forEach(b => b.addEventListener('click', () => play(!playing)));
  $$('[data-replay]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); go(0); auto = film.offsetTop; play(true); auto = film.offsetTop; }));
  ['wheel', 'touchmove'].forEach(e => addEventListener(e, () => playing && play(false), { passive: true }));
  $$('a[href="#gallery"]').forEach(l => l.addEventListener('click', () => play(false)));
  addEventListener('keydown', e => { if (playing && /^(Arrow|Page|Home|End)/.test(e.key)) play(false); });

  /* dabs of colour where the visitor taps, or strokes sideways */
  let dn = null, lastDab = 0; const dab = e => { const r = screen.getBoundingClientRect(); Film.tap((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
  screen.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }); screen.addEventListener('pointerup', e => { if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 12) dab(e); dn = null; }); screen.addEventListener('pointercancel', () => { dn = null; });
  screen.addEventListener('pointermove', e => { if (dn && e.timeStamp - lastDab > 70 && Math.abs(e.clientX - dn[0]) > 14) { lastDab = e.timeStamp; dab(e); } });

  const show = (el, o, lift) => { el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; if (lift != null) el.style.transform = `translateY(${lift}px)`; };
  function overlay(b) {
    const t = 1 - sm(.25, .95, b); show($('.title'), t, -b * 40); show($('.start'), t && 1 - sm(.1, .5, b)); root.classList.toggle('begun', b > .4); root.classList.toggle('ended', b > Film.END - .3);
    for (const c of caps) { const o = Math.min(sm(c.a, c.a + .28, b), 1 - sm(c.b - .28, c.b, b)); if (o !== c.on) { c.on = o; show(c.p, o, (1 - sm(c.a, c.a + .28, b)) * 14); } }
    show($('.finale'), sm(Film.END - .45, Film.END - .1, b));
    let k = 0; Film.CHAPTERS.forEach((c, i) => { if (b >= c[0] - .01) k = i; });
    if (k !== chapter) { dots.forEach((d, i) => i === k ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')); if (chapter >= 0 || k > 0) { const n = $('.chapter-name'); n.textContent = Film.CHAPTERS[k][1]; n.classList.add('on'); clearTimeout(nameTimer); nameTimer = setTimeout(() => n.classList.remove('on'), 2400); } chapter = k; }
  }
  const loaded = b => Film.sceneAt(b).every(Film.has);

  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || .016); last = now;
    if (document.hidden || Stage.gl.isContextLost()) return;
    if (playing && !root.classList.contains('waiting')) { auto += dt * SPEED * H; scrollTo(0, auto); if (auto >= film.offsetTop + Film.END * H) play(false); }
    const y = scrollY - film.offsetTop; target = clamp(y / H, 0, Film.END); if (y > (Film.END + 1.05) * H) return; // the gallery is on screen
    clock += dt; Film.prepare(target);
    let nb = beat + (target - beat) * (1 - Math.exp(-dt * 8)); if (Math.abs(target - beat) < .0004) nb = target;
    if (Math.abs(target - beat) > 2.2) { root.classList.add('jump'); if (loaded(target)) { if (!frame.j) frame.j = now; if (now - frame.j > 200) { beat = nb = target; frame.j = 0; } else nb = beat; } else nb = beat; } else { root.classList.remove('jump'); frame.j = 0; }
    const ready = loaded(nb) && (loaded(target) || Math.abs(target - beat) < 2.2);
    if (!ready) { waitSince = waitSince || now; if (now - waitSince > 500) root.classList.toggle('waiting', shown); if (!loaded(beat)) return; nb = beat; } else { waitSince = 0; root.classList.remove('waiting'); }
    vel += (Math.abs(nb - beat) / dt - vel) * Math.min(1, dt * 7); beat = nb;
    Film.render(beat, clock, { move: clamp(vel * 5, 0, 1) }); overlay(beat);
    if (!shown) { shown = true; root.classList.add('ready'); }
    /* if the device struggles, draw fewer pixels */
    nFrames++; if (dt < .1) slow += (dt - slow) * .04; if (nFrames > 90 && slow > .027 && ratio > 1) { ratio = Math.max(1, ratio - .35); Stage.resize(w0, h0, ratio); nFrames = 0; slow = .016; }
  }
  screen.addEventListener('webglcontextlost', e => { e.preventDefault(); }); screen.addEventListener('webglcontextrestored', () => { Stage.restore(); Stage.resize(w0, h0, ratio); });
  addEventListener('resize', measure); measure();
  if (Stage.keep) { // used by tools/capture.cjs to film the site frame by frame
    window.capture = async (b, t) => { Film.prepare(b); await Promise.all(Film.sceneAt(b).map(s => Stage.load(s.tex))); root.classList.add('ready'); Film.render(b, t); overlay(b); }; return;
  }
  requestAnimationFrame(frame);
})();
