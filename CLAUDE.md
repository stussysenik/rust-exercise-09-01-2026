# Decision Workbench — Working Agreement

## The Bet

Rust powers the computation. The UI proves Rust can do great DX. This is a daily-use decision journal that simulates outcomes — built to prove that Rust's UI story can compete with the web ecosystem.

## Product

A personal decision workbench. You log decisions, attach probabilities, run Monte Carlo simulations, and see patterns over time. Inspired by Shane Parrish / Farnam Street: inversion, regret minimization, second-order thinking, probabilistic thinking, opportunity cost, margin of safety.

## The Math

Set theory gives the structure. Discrete stochastic gives the dynamics.

- **Possibility space** (Ω) — the set of all possible outcomes
- **Sigma-algebra** (ℱ) — what you can know / measure
- **Filtration** (ℱ₀ ⊆ ℱ₁ ⊆ ...) — how your information grows over time
- **Markov chain** — state transitions where only the present matters
- **Monte Carlo** — sample the distribution, see what emerges
- **Optimal stopping** — when is enough enough

## Architecture

```
core/     → Rust library: data model + stochastic engine + simulation
wasm/     → wasm-bindgen bridge: core → JavaScript
web/      → Static web app: HTML + CSS + WebGPU visualization
docs/     → Learning materials: the math, the code, the why
openspec/ → Product specification: specs, changes, tasks
```

## Design Rules (from Valoric)

- **Face Law**: the design does the talking. No prose, no explanation. Noun, value, command.
- **UI = f(theme, document)**: every pixel is a token, never a literal
- **Two doorways**: visual canvas (front) + structural inspector (back)
- **≤100ms**: every action completes in under 100ms
- **Dense, achromatic, one accent**: dark mode, clean typography, blue accent

## Phases

| Phase | What | Deliverable |
|-------|------|-------------|
| 0 | Scaffold | Project structure, workspace, docs |
| 1 | Core data model | Set-theoretic decision structures |
| 2 | Stochastic engine | Markov chains, random walks, Poisson |
| 3 | Simulation | Monte Carlo engine, statistics |
| 4 | WASM bridge | Core → JavaScript |
| 5 | Design system | CSS tokens, layout, components |
| 6 | App shell | HTML structure, navigation, routing |
| 7 | Decision editor | Create, edit, attach probabilities |
| 8 | WebGPU visualization | Distributions, trees, simulations |
| 9 | History & patterns | Review, calibration, insights |
| 10 | OpenSpec | Full product spec |
| 11 | Documentation | Learning materials |

## Session Rules

- One phase per session when possible
- Every commit is a reviewable unit
- No slop: no unnecessary comments, no defensive boilerplate, no inconsistency
- Code is the documentation: if it needs a comment to be understood, simplify the code
