# Carrier Lab — Semiconductor Flow Visualiser

An interactive, single-page teaching instrument that shows **conventional current** and **electron flow** side by side in semiconductor devices. Every supply, resistor and source in the schematics is labelled, and the operating point is calculated live as you move the sliders.

Built with **Vite + React 18 + TypeScript** and plain CSS. Ships as a static site, ready for Vercel.

## What is inside

| Section | Interactive model |
| --- | --- |
| **01 · p-n junction** | Depletion width vs. bias, diffusion/drift balance, carrier flow |
| **02 · BJT** | NPN and PNP fixed-bias circuits, forward-active / saturation / cut-off detection |
| **03 · MOSFET** | Enhancement NMOS and PMOS with `R_D`, cut-off / triode / saturation regions |
| **04 · Differential amplifier** | BJT long-tailed pair with ideal tail current, exponential current steering, differential gain |
| **05 · Concepts** | Reference cards for conventional current, electron flow, holes and source behaviour |

Global controls in the header switch between **Both flows / Current / Electrons**, change the animation speed, and pause/resume every SMIL animation. The choice persists across all sections for the session.

### Colour convention

- **Amber** dots — conventional current (positive charge).
- **Cyan** dots — electron flow (opposite direction).
- Labels such as `I_D`, `I_C`, `I_B` always use the conventional direction.

## Running locally

```bash
npm install
npm run dev        # http://localhost:5173
```

## Production build

```bash
npm run build      # type-check + bundle into dist/
npm run preview    # serve the production build locally
```

## Deploying to Vercel

The repository includes `vercel.json` with the Vite preset, SPA rewrites and a `dist` output directory, so deployment needs no extra configuration.

### Option A — Vercel dashboard (recommended)

1. Push this folder to GitHub/GitLab/Bitbucket.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Vercel detects Vite automatically. Confirm:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
4. Click **Deploy**.

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

Run the command from this directory. The CLI reads `vercel.json`, so accepting the defaults is enough.

> No environment variables, secrets or server functions are required — the site is fully static.

## Physics notes

All devices use idealised textbook models so the diagrams stay readable:

- Thermal voltage `V_T = 25.85 mV` at 300 K.
- BJT: `V_BE = 0.70 V`, `V_CE(sat) = 0.20 V`, `I_C = β I_B`.
- MOSFET: square-law `I_D = ½ k (V_GS − V_t)²` in saturation, with a simple triode model below `V_OV`.
- Differential pair: ideal tail current source (infinite output resistance), exponential steering `I_C1 = I_TAIL / (1 + e^(−V_ID/V_T))`, base currents neglected in the animation but reported in the analysis.

Body effect, channel-length modulation, Early effect and temperature drift are intentionally omitted.

## Project structure

```
src/
  components/
    schematic.tsx   # SVG primitives: wires, resistors, sources, dots, probes
    ui.tsx          # sections, panels, sliders, stats, badges, flow controls
  lib/
    physics.ts      # junction, BJT, MOSFET and differential-pair models
    format.ts       # voltage / current / resistance formatting
  sections/
    Hero.tsx
    Fundamentals.tsx
    BJTLab.tsx
    FETLab.tsx
    DiffAmpLab.tsx
  flow.tsx          # global flow mode / speed / pause context
  App.tsx
  main.tsx
  styles.css
```

## Accessibility & motion

- Every schematic has an `aria-label`; controls are real `<input type="range">` and `<button>` elements.
- `prefers-reduced-motion: reduce` starts the visualiser paused.
- The pause control stops SMIL animation without losing state, and resumes from the same point.

## License

MIT — free to use for teaching, demos and further experiments.
