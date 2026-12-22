# Roman Khadka — Immersive 3D Portfolio (`/world/`)

A drivable, explorable 3D portfolio built with **Three.js** + **cannon-es** (real raycast-vehicle physics), bundled with **Vite**. You drive one car through a hub into three themed worlds — **Cybersecurity**, **Cinematic**, **Drones & Beyond** — and pull up to any display to open it.

> Interactive-3D concept **inspired by [Bruno Simon](https://bruno-simon.com/)**. All code and assets here are original and built from scratch — none are taken from his project.

## Architecture

An ordered, dependency-driven tick system (`Experience` → `World`), updated each frame:

```
Time → Input → Physics step → Vehicle (sync) → Environment → Grass(wind) → Zones(proximity) → Camera → Render
```

- `src/Experience.js` — singleton: scene, camera, renderer, world, loop
- `src/utils.js` — EventEmitter, Time, Sizes
- `src/core/` — `Camera` (chase/hood), `Renderer` (shadows, ACES)
- `src/world/` — `Physics` (cannon-es), `Vehicle` (raycast car + model), `Environment` (sky, lights, ground, roads, lakes, houses, trees, monument), `Grass` (instanced + wind shader), `Zones` (themed displays + panels), `World` (orchestrator)
- `src/sections.js` — all portfolio content + where each display sits
- `src/UI.js` — intro, HUD, side panels, Worlds menu

## Develop

```bash
cd world-src
npm install
npm run dev      # http://localhost:5173/world/
npm run build    # outputs to world-src/dist/
```

## Deploy

The site is plain GitHub Pages. Build, then publish the output to the repo's `/world/` folder (so it serves at `https://romankdk.github.io/world/`):

```bash
npm run build
rm -rf ../world && cp -r dist ../world
# commit /world/ to main
```

`vite.config.js` sets `base: '/world/'` so asset URLs resolve under that path.

## Adding real 3D models

1. Author in Blender, export `.glb` (no compression) into `static/`.
2. `npm run compress` makes GPU-friendly KTX2/ETC1S copies (needs `@gltf-transform/cli` + KTX-Software `toktx`; the script skips gracefully if they're missing).
3. Load the compressed `.glb` with Three's `GLTFLoader` and swap it in for the procedural placeholder in the matching module.

**Fast path for the FPV drone:** drop your file at `static/drone.glb`, run `npm run compress`, then set `ASSETS.droneGLB = true` in `src/sections.js`. The hero quad swaps to your model automatically (it's auto-scaled). If you use a model from a marketplace (e.g. CGTrader), check its license first — many require attribution and some disallow reuse.

Current models are procedural (built in code) so the scene runs with zero external assets.
