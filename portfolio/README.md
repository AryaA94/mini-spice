# Portfolio site

Arya Ananda's portfolio. Plain HTML/CSS/JS, no build step.

- `index.html`: the 3D landing page. On a workbench, a block of aluminium
  held in a vise is machined by real G-code (`intro.nc`). The head then
  swaps to a vacuum nozzle and assembles the circuit boards like a
  pick-and-place machine. Every part on the board is a project; click one
  to open it. Some things on the bench open projects too (the scope, the
  e-paper display, the LED cube). "About me" dives the camera into the
  board's OLED. There are also X-ray and schematic views.
- `work.html`: the same projects as a plain list (also where the 3D page
  sends browsers without WebGL).

Both pages read everything from `projects.js`.

## Editing

All content is in `projects.js`:

- `PROJECTS`: one object per project (`type` is `"hardware"` or
  `"software"`); the fields are documented at the top of the file.
- `PROFILE`: name, intro, About text, email and links.

On the 3D board, featured projects have hand-placed parts (`SPECIAL` in
`js/fixture.js`). Any other project goes in a free slot on the main board,
then onto expansion boards (4 projects each) that sit in their own pockets
below it, daisy-chained by ribbon cable. Empty spots are marked "DNP". Add
enough projects and the plate, its pockets and the machining all grow:
the G-code is generated from the project list.

After adding projects, re-run `tools/gen-intro.mjs` with gcode-sim so the
page can show the checked result again; until then it shows the program
without the check.

## The machining intro

`js/fixture.js` builds the program from the project list.
`tools/gen-intro.mjs` writes it to `intro.nc` and `js/intro-gcode.js`. Given a
[gcode-sim](https://github.com/AryaA94/G-Code) binary, it also lints and
times the program against `tools/machine.json`, and the page shows the
result:

```sh
node tools/gen-intro.mjs path/to/gcode-sim
```

## Running locally

The 3D page uses ES modules, so it needs to be served over HTTP (opening
the file directly won't work):

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

## Files

- `js/board.js`: the scene, machining, pick-and-place, panels, About dive
- `js/bench.js`: the workbench and everything on it
- `js/fixture.js`: plate layout and the G-code, from the project list
- `js/toon.js`: the clean look: cel-shaded materials and merged black outlines
- `js/mascot.js`: the little chip next to the name (eyes, bounce, speech bubble)

URL flags for testing: `?speed=10` runs the intro 10 times faster, `?fixed` pins the
graphics at top quality (no auto-adjusting), `?stats` exposes draw calls and
triangle counts as `window.__gfx()`.

## Look and feel

clean style: flat toon shading, black outlines, hard shadows, no bloom or blur
passes. Hovering a part or bench object makes it squash and pop; buttons, tags and
the mascot react too. The mascot's speech bubble quotes the tagline of whatever you
point at, so it stays true to `projects.js`. To use your own drawing instead of the
chip, set `mascot: "img/me.png"` in `PROFILE`.

Graphics adjust to the device: resolution first, then shadows, then outlines are
dropped if frames are slow, and the level that worked is remembered.

## Notes

- Three.js r170 is vendored in `js/` (MIT, see `js/THREE-LICENSE`), so the
  Content-Security-Policy can stay `script-src 'self'`.
- Phones get a lighter version (coarser height map, smaller shadow map, lower resolution).
  With `prefers-reduced-motion`, or after the first visit, the intro is
  skipped; "Machine it again" replays it.

## Layout

- `index.html` + `site.css` + `site.js` + `lab.js` + `probe.js`: the main page (probe-board hero, projects, Lab, about, contact, Ctrl+K menu). Dark purple and black only.
- `board.html` + `board.css` + `js/`: the 3D workbench (machining intro, pick-and-place, explore the board), restyled dark purple.
- `projects.js`: all text content. `work.html` redirects to the projects list.
- `vercel.json`: static site, security headers only. Import the repo in Vercel with no build step.

## Credits

- Portrait depth map: Depth Anything V2 Small (Apache-2.0), run once offline. The 3D photo and grain-gradient code come from the charles-hero-effects kit (hero-kit/, Paper Shaders under Apache-2.0, LICENSE and NOTICE kept in hero-kit/vendor).
