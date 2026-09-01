# Decision Workbench

A daily decision journal that simulates outcomes. Built in Rust.

## The Bet

Rust powers the computation. The UI proves Rust can do great DX. This is a personal decision workbench — you log decisions, attach probabilities, run Monte Carlo simulations, and see patterns over time.

Inspired by Shane Parrish / Farnam Street: inversion, regret minimization, second-order thinking, probabilistic thinking, opportunity cost, margin of safety.

## The Math

- **Set theory** gives the structure: possibility spaces, sigma-algebras, filtrations
- **Discrete stochastic** gives the dynamics: Markov chains, random walks, Poisson processes
- **Monte Carlo** gives the answers: sample distributions, estimate outcomes

## Quick Start

```bash
# Serve the web app
cd crates/web && ./serve.sh

# Or just open crates/web/index.html in a browser
```

## Project Structure

```
crates/core/    → Rust library: data model + stochastic engine + simulation
crates/wasm/    → WASM bridge: core → JavaScript (Phase 4)
crates/web/     → Static web app: HTML + CSS + WebGPU
docs/           → Learning materials: the math, the code, the why
openspec/       → Product specification: specs, changes, tasks
```

## Phases

| Phase | What | Status |
|-------|------|--------|
| 0-3 | Core library (model, stochastic, simulation) | ✅ |
| 4 | WASM bridge | ⬜ |
| 5-8 | Web UI (design, app, editor, visualization) | ✅ |
| 9 | History & patterns | ⬜ |
| 10 | OpenSpec | ✅ |
| 11 | Documentation | ✅ |
| 12 | Tauri shell | ⬜ |
| 13 | Deployment | ⬜ |

## Design Principles

- **Face Law**: the design does the talking. No prose, no explanation.
- **UI = f(theme, document)**: every pixel is a token, never a literal
- **Two doorways**: visual canvas + structural inspector
- **≤100ms**: every action completes in under 100ms
- **Dense, achromatic, one accent**: dark mode, clean typography, blue accent

## License

MIT
