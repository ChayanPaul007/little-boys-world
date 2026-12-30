/* gallery.js: the wall of photographs and paintings, and the full-size viewer.
 * To add a picture, put the file in assets/ and add a line here. */
(function () {
  'use strict';
  const PICTURES = [
    { src: 'assets/photo-boy.jpg', w: 963, h: 1546, name: 'With the rhino', alt: 'The boy in a rust-orange outfit, standing beside a tall orange rhino mascot on a lawn.', photo: true },
    { src: 'assets/photo-family.jpg', w: 1350, h: 1800, name: 'With his parents', alt: 'The boy standing between his parents in front of pink drapes and sunflowers.', photo: true },
    { src: 'assets/art-bird.webp', w: 1500, h: 1090, name: 'Hummingbird', alt: 'Painting of a blue and green hummingbird drinking from red trumpet flowers.', original: 'assets/originals/bird.jpg' },
    { src: 'assets/art-giraffe.webp', w: 1500, h: 1110, name: 'Blue giraffe', alt: 'Painting of a blue giraffe with brown patches against a cream, pink and violet sky.', original: 'assets/originals/giraffe.jpg' },
    { src: 'assets/art-moon.webp', w: 1000, h: 1520, name: 'Moonlit sea', alt: 'Painting of a full moon over a bright blue sea with clouds and dark hills.', original: 'assets/originals/moon.jpg' },
    { src: 'assets/art-deer.webp', w: 1000, h: 1480, name: 'Deer in the golden wood', alt: 'Painting of a black deer with great antlers on a mound in a yellow wood.', original: 'assets/originals/deer.jpg' },
    { src: 'assets/art-elephant.webp', w: 1000, h: 1500, name: 'Elephant in the water', alt: 'Painting of an elephant walking through shallow water in a bright forest.', original: 'assets/originals/elephant.jpg' },
    { src: 'assets/art-pier.webp', w: 1000, h: 1500, name: 'Sunset jetty', alt: 'Painting of a white sun setting over an orange lake, seen from a wooden jetty.', original: 'assets/originals/pier.jpg' }];
  const wall = document.querySelector('.wall'), v = document.getElementById('viewer'), img = v.querySelector('img'), title = v.querySelector('h3'), orig = v.querySelector('.orig'); let at = 0, showOriginal = false;
  const url = s => (window.INLINE && window.INLINE[s]) || s;
  PICTURES.forEach((p, i) => {
    const li = document.createElement('li'), b = document.createElement('button'), im = document.createElement('img'), s = document.createElement('span');
    li.className = p.photo ? 'photo' : p.w > p.h ? 'wide' : ''; b.type = 'button'; im.loading = 'lazy'; im.decoding = 'async'; im.width = p.w; im.height = p.h; im.src = url(p.src); im.alt = p.alt; s.textContent = p.name; b.append(im, s); b.addEventListener('click', () => open(i)); li.append(b); wall.append(li);
  });
  function show() { const p = PICTURES[at]; img.src = url(showOriginal ? p.original : p.src); img.alt = p.alt; title.textContent = p.name; orig.hidden = !p.original; orig.textContent = showOriginal ? 'Show the painting' : 'Show the original photo'; }
  function open(i) { at = i; showOriginal = false; show(); v.showModal(); document.documentElement.style.overflow = 'hidden'; }
  const step = d => { at = (at + d + PICTURES.length) % PICTURES.length; showOriginal = false; show(); };
  v.querySelector('.close').addEventListener('click', () => v.close()); v.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  v.querySelector('.prev').addEventListener('click', () => step(-1)); v.querySelector('.next').addEventListener('click', () => step(1)); orig.addEventListener('click', () => { showOriginal = !showOriginal; show(); });
  v.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  let sx = null; img.addEventListener('pointerdown', e => { sx = e.clientX; }); img.addEventListener('pointerup', e => { if (sx != null && Math.abs(e.clientX - sx) > 50) step(e.clientX < sx ? 1 : -1); sx = null; }); img.draggable = false; img.style.touchAction = 'pan-y pinch-zoom';
})();
