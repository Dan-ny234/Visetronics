# Carrier Lab — Semiconductor Flow Visualiser

An interactive, single-screen teaching instrument that shows **conventional current** and **electron flow** side by side in semiconductor devices. Every supply, resistor and source in the schematics is labelled, and the operating point is calculated live as you move the sliders.

Built with **Vite + React 18 + TypeScript** and plain CSS. Ships as a static site, ready for Vercel.

The interface uses the warm "Softly" editorial theme: off-white paper, sage and lavender cards, coral accents, Outfit + JetBrains Mono, and a subtle grain overlay. On desktop the whole workspace locks to one viewport; on mobile the page scrolls normally and schematics can be panned horizontally.

## What is inside

| View | Interactive model |
| --- | --- |
| **01 · p-n junction** | Depletion width vs. bias, diffusion/drift balance, carrier flow |
| **02 · BJT** | NPN and PNP fixed-bias circuits, forward-active / saturation / cut-off detection |
| **03 · MOSFET** | Enhancement NMOS and PMOS with `R_D`, cut-off / triode / saturation regions |
| **04 · Differential amplifier** | BJT long-tailed pair with ideal tail current, exponential current steering, differential gain |
| **05 · Concepts** | Reference cards for conventional current, electron flow, holes and source behaviour |

Only one circuit is rendered at a time. The circuit selector, the URL hash (`#junction`, `#bjt`, `#fet`, `#diffamp`, `#concepts`) and browser back/forward stay in sync.

Global controls in the top bar switch between **Both flows / Current / Electrons**, change the animation speed, and pause/resume every SMIL animation. The page opens in **Current** (conventional current) mode, and the choice persists across all circuits for the session.

### Colour convention

- **Coral / amber** dots — conventional current and holes (positive charge).
- **Cobalt / indigo** dots — electron flow (opposite direction).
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

The current production deployment is **https://semiconductor-flow-lab.vercel.app** and the source lives at **https://github.com/Dan-ny234/Visetronics**.

### Option A — Vercel dashboard (recommended)

1. In Vercel, choose **Add New → Project** and import `Dan-ny234/Visetronics`.
2. Vercel detects Vite automatically. Confirm:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
3. Click **Deploy**.

To auto-deploy on every push, open the project → **Settings → Git → Connect Git Repository**. Vercel needs a GitHub login connection on your account first (Settings → Account → Login Connections); if the CLI reports “You need to add a Login Connection”, connect GitHub there and rerun `vercel git connect`.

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
- Junction: Shockley diode with `I_S = 1 nA` and ideality factor `n = 1.82`; built-in potential `V_bi = 0.72 V`, and depletion width scaling as `W ∝ √(V_bi − V_BIAS)` normalised to `1.00×` at equilibrium.
- The built-in junction field always points **n → p** (positive donor ions on the n-side to negative acceptor ions on the p-side). Forward bias opposes it and narrows the depletion region; reverse bias reinforces it.
- BJT: `V_BE = 0.70 V`, `V_CE(sat) = 0.20 V`, `I_C = β I_B`.
- MOSFET: square-law `I_D = ½ k (V_GS − V_t)²` in saturation, with a simple triode model below `V_OV`.
- Differential pair: ideal tail current source (infinite output resistance), exponential steering `I_E1 = I_TAIL / (1 + e^(−V_ID/V_T))` with `I_C = α I_E` (α = 0.99), base currents neglected in the animation but reported in the analysis. Collector voltages are clamped to the supply rails when the pair runs out of headroom.

Body effect, channel-length modulation, Early effect and temperature drift are intentionally omitted.

## Project structure

```
src/
  components/
    schematic.tsx   # SVG primitives: wires, resistors, sources, dots, probes
    ui.tsx          # workspace, circuit selector, panels, sliders, stats, toolbar
  lib/
    physics.ts      # junction, BJT, MOSFET and differential-pair models
    format.ts       # voltage / current / resistance formatting
  sections/
    Fundamentals.tsx
    BJTLab.tsx
    FETLab.tsx
    DiffAmpLab.tsx
    Concepts.tsx
  flow.tsx          # global flow mode / speed / pause context
  App.tsx           # shell, hash routing, top bar
  main.tsx
  styles.css
```

## Accessibility & motion

- Every schematic has an `aria-label`; controls are real `<input type="range">` and `<button>` elements.
- `prefers-reduced-motion: reduce` starts the visualiser paused.
- The pause control stops SMIL animation without losing state, and resumes from the same point.

## License

MIT — free to use for teaching, demos and further experiments.
