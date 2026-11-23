<p align="center">
  <img src="docs/media/new-year-tree-logo.png" width="180" alt="New Year Tree logo" />
</p>

![Animated winter banner for NEW YEAR TREE](docs/media/readme-winter-header.svg)

<h1 align="center">NEW YEAR TREE</h1>

<p align="center">
  A cinematic, interactive 3D ASCII Christmas tree for developers — built with native HTML, CSS, and JavaScript.
</p>

<p align="center">
  <a href="https://newyeartree2027.vercel.app/"><strong>Open Live Experience</strong></a>
  ·
  <a href="#gallery">Gallery</a>
  ·
  <a href="#run-locally">Run Locally</a>
  ·
  <a href="#controls">Controls</a>
</p>

<p align="center">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-native-E34F26?style=flat-square&logo=html5&logoColor=white" />
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-responsive-1572B6?style=flat-square&logo=css3&logoColor=white" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=111" />
  <a href="https://newyeartree2027.vercel.app/"><img alt="Live deployment" src="https://img.shields.io/badge/Live-newyeartree2027.vercel.app-65FF9A?style=flat-square&logo=vercel&logoColor=111" /></a>
  <img alt="No dependencies" src="https://img.shields.io/badge/runtime_dependencies-0-65FF9A?style=flat-square" />
</p>

![Animated original blue winter crew clearing falling snow](docs/media/snow-cleanup-crew.svg)

---

## Overview

NEW YEAR TREE turns the browser into a developer-themed New Year scene. Thousands of programming characters form a layered 3D tree that rotates in real time, changes identity with each language mode, and sits inside a responsive winter environment with snow, fireworks, live telemetry, a countdown, and a realistic Santa flight.

The experience is deliberately framework-free: the entire scene is rendered with the Canvas 2D API and enhanced with lightweight HTML and CSS.

### Live experience

Visit **[newyeartree2027.vercel.app](https://newyeartree2027.vercel.app/)** to explore the complete interactive scene.

## Gallery

### JavaScript mode

![JavaScript mode — green interactive ASCII tree](docs/screenshots/javascript-mode.png)

<table>
  <tr>
    <td align="center"><strong>C++ mode</strong></td>
    <td align="center"><strong>Rust mode</strong></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/cpp-mode.png" alt="C++ mode — blue interactive ASCII tree" /></td>
    <td><img src="docs/screenshots/rust-mode.png" alt="Rust mode — orange interactive ASCII tree" /></td>
  </tr>
</table>

## Highlights

- **Layered 3D ASCII tree** — generated from hundreds of language-specific symbols and tokens.
- **Five programming themes** — JavaScript, Python, C++, Rust, and HTML/CSS.
- **Interactive rotation** — drag with a mouse or touch, or leave auto-rotation enabled.
- **Firework system** — click anywhere, use the launch button, or trigger a full burst from the keyboard.
- **Winter atmosphere** — snowfall, star field, snow banks, glow, garlands, lights, and animated Santa flight.
- **Live dashboard** — rotation, character count, light count, FPS, local time, and the 2027 countdown.
- **Responsive layout** — composed for desktop, tablet, and mobile screens.
- **Adaptive performance mode** — reduces Canvas density, effects, and frame rate on mobile and lower-power devices.
- **Motion-aware** — respects the user's `prefers-reduced-motion` setting.
- **Zero runtime dependencies** — no framework, package install, or build step is required.

## Language modes

| Key | Mode | Accent | Tree vocabulary |
|:---:|---|---|---|
| `1` | JavaScript | Terminal green | `const`, `async`, `await`, `=>` |
| `2` | Python | Cyan | `def`, `import`, `lambda`, `True` |
| `3` | C++ | Periwinkle | `std::`, `cout`, `vector`, `int` |
| `4` | Rust | Warm orange | `fn`, `mut`, `crate`, `Ok` |
| `5` | HTML + CSS | Coral | `<div>`, `class`, `CSS`, `</>` |

Each mode updates the tree characters, featured code, command line, lights, fireworks, and interface accent color.

## Controls

| Input | Action |
|---|---|
| Drag horizontally | Rotate the tree manually |
| Click / tap the scene | Launch a firework at that position |
| `1` — `5` | Switch programming language |
| `B` | Launch a large firework burst |
| `Space` | Toggle auto-rotation |
| Control dock | Toggle lights, snow, glow, and rotation |

## Tech stack

- Semantic HTML5
- Modern CSS with responsive breakpoints, safe-area support, and reduced-motion handling
- Vanilla JavaScript
- Canvas 2D rendering

## Run locally

No dependencies are required. From the project directory, start any static file server:

```bash
python -m http.server 4173 -d dist
```

Then open [http://localhost:4173](http://localhost:4173).

You can also open `dist/index.html` directly, although a local server gives behavior closest to production.

## Project structure

```text
.
├── dist/
│   ├── assets/
│   │   ├── realistic-santa-sleigh-clean.png
│   │   └── realistic-santa-sleigh-clean.webp
│   ├── index.html
│   ├── script.js
│   └── styles.css
├── docs/
│   ├── media/
│   │   ├── new-year-tree-logo.png
│   │   ├── readme-winter-header.svg
│   │   └── snow-cleanup-crew.svg
│   └── screenshots/
│       ├── cpp-mode.png
│       ├── javascript-mode.png
│       └── rust-mode.png
└── README.md
```

## Design notes

The page uses a near-black neutral background so the tree remains the visual focus. Language modes only change the accent system, while the environment stays restrained. The Santa artwork is provided in PNG and WebP formats, with WebP preferred by supporting browsers and PNG used as the fallback.

## Browser support

The experience targets current versions of Chrome, Edge, Firefox, and Safari. Canvas rendering is capped at `2×` device pixel ratio to keep the scene sharp without unnecessary GPU cost.

## Credits

Designed and built by [Saad Rimeh](https://github.com/SaadRimeh).

---

<p align="center">
  <sub>❄ Built for a bright new year, one character at a time. ❄</sub>
</p>
