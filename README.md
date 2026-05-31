# LEGO Displayer 🧱

A web LEGO model viewer built with TypeScript, Vite, and three.js. Voxel-based
models (tiger, whale, shark, octopus, and more) are rendered as 1×1 LEGO bricks
that pop into place on a studded baseplate, with orbit controls to rotate and zoom.

The app lives in [`app/`](app/) and is driven by the root `Makefile`.

## Quick start

```sh
make install   # install dependencies into app/
make dev       # start the Vite dev server (http://localhost:5173)
```

## Targets

| Target         | Description                              |
| -------------- | ---------------------------------------- |
| `make install` | Install dependencies in `app/`           |
| `make dev`     | Start the Vite dev server                |
| `make build`   | Type-check and build for production      |
| `make preview` | Preview the production build             |
| `make clean`   | Remove `node_modules` and `dist`         |

## Layout

```
app/
  index.html       page shell + toolbar
  src/
    main.ts        renderer, scene, lights, animation loop, UI
    models.ts      voxel definitions for each LEGO model
    style.css      toolbar / canvas / caption styling
```

Add a model by defining its voxels in `app/src/models.ts` and appending an
entry to the `MODELS` array.
