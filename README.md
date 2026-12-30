# A Little Boy's World

A film you play by scrolling. A boy steps out of his photograph, discovers the world, paints his own, runs through his real paintings, and steps into the photograph with his parents.

Plain HTML, CSS and JavaScript. Nothing to install, nothing to build.

## See it on your own devices

Double-click **`Preview.command`**. It opens the site on this Mac and prints an address for a phone on the same Wi-Fi. Nothing is uploaded. While its window is open, anyone on the same Wi-Fi who has that address can see the site, so use it at home. If macOS blocks it, open Terminal, type `bash ` with a space after it, drag `Preview.command` into the window and press Return.

Opening `index.html` directly will not work, because browsers do not let a page load its pictures that way.

| Address ending | What it shows |
| --- | --- |
| nothing | The film. Devices set to reduce motion get the picture book. |
| `?still` | The picture book: same story, no movement |
| `?film` | The film, even on devices set to reduce motion |

## Before you publish: who will see the photographs

**Publishing puts a child's photographs on the open internet.** GitHub's documentation says Pages sites are public even when the repository is private, and that a free account can only use Pages from a public repository, where every file can also be browsed and downloaded. ([GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site))

Already done to help:

- `photos-originals/` is in `.gitignore`, so the untouched originals stay on this Mac.
- Location, camera and date records are removed from every picture in `assets/`.
- `index.html` asks search engines not to list the site. This is a request, not a lock: anyone with the link can still open it.

## Publish with GitHub Pages

Only when you are happy for the photographs to be public:

1. Create an empty repository on GitHub, for example `little-boys-world`.
2. In Terminal, from this folder:
   ```
   git init -b main
   git add .
   git status        # check that photos-originals is not in the list
   git commit -m "A Little Boy's World"
   git remote add origin https://github.com/YOUR-NAME/little-boys-world.git
   git push -u origin main
   ```
3. On GitHub, open Settings, then Pages. Choose "Deploy from a branch", then `main` and `/ (root)`, and save.
4. The address appears on that page after a minute or two.

## What is where

| Path | What it is |
| --- | --- |
| `index.html` | The page, and the text of the picture book |
| `css/style.css` | Type, captions, controls, gallery |
| `js/film.js` | The story: every scene, caption and chapter |
| `js/figure.js` | The drawn boy and his parents: skeleton, faces, clothes, walk, run |
| `js/stage.js` | The painter: draws pictures, water, crayon strokes and bending animals with WebGL2 |
| `js/gallery.js` | The list of pictures in the gallery, and the full-size viewer |
| `js/app.js` | Scrolling, play and pause, chapters, loading |
| `assets/photo-*.jpg` | The two photographs, unaltered (the rhino photo is cropped from a phone screenshot) |
| `assets/art-*.webp` | His six paintings, straightened |
| `assets/originals/` | The paintings exactly as photographed |
| `assets/cut-*`, `plate-*`, `side-*` | Animals lifted from his paintings, and the paintings behind them |
| everything else in `assets/` | Drawn scenery |
| `photos-originals/` | The files you supplied. Not uploaded. |
| `tools/` | How the artwork was made. Not needed to run the site. |

## Change things

- **A caption or chapter name:** `CAPTIONS` and `CHAPTERS` near the end of `js/film.js`. The two numbers are where a caption appears and leaves, counted in screen heights from the top.
- **The speed of the film when it plays itself:** `SPEED` in `js/app.js`.
- **A picture in the gallery:** put it in `assets/` and add a line to `js/gallery.js`.
- **His clothes, skin or hair colours:** `OUTFIT` in `js/figure.js`.
- **His name in the title:** the two `h1` lines and `title` in `index.html`.

The scenery can be redrawn with Python 3 and `pip install numpy scipy opencv-python-headless`, running `tools/art/` in this order: `rectify.py`, `cut.py`, `scenery.py`, `sides.py`, `finish.py`. Redrawing everything takes about ten minutes.

## How the photographs are treated

The two real photographs are shown exactly as they are. Crayon strokes then cover them with a drawing, and only the drawing moves. No photograph of a person is animated or altered.

The lettering is Klee One, under the SIL Open Font License (`fonts/klee-one-LICENSE.txt`).
