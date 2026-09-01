# Decision Workbench — Product Spec

## Thesis

A daily decision journal that simulates outcomes. You log decisions, attach probabilities, run Monte Carlo simulations, and see patterns over time. Built in Rust to prove that Rust's UI DX can compete with the web ecosystem.

## Mental Model

Inspired by Shane Parrish / Farnam Street. Every feature maps to a thinking tool:

- **Inversion** — model failure modes first, then avoid them
- **Regret minimization** — project forward, see long-term consequences
- **Second-order thinking** — chain consequences, see cascading effects
- **Probabilistic thinking** — assign probabilities, run simulations
- **Opportunity cost** — visualize trade-offs between alternatives
- **Margin of safety** — stress-test decisions with confidence intervals

## Core Concepts

### Decision
A choice between alternatives under uncertainty. Has a title, description, alternatives, status (pending/decided/observed), timestamps.

### Alternative
One option in a decision. Has a name, possible outcomes, a prior probability.

### Outcome
A possible result. Has a description, probability, utility value.

### Simulation
A Monte Carlo run over a decision. Produces distributions and statistics for each alternative.

### Pattern
An insight derived from your decision history. Calibration score, follow-through rate, common traps.

## Functional Requirements

### FR-1: Create Decision
User creates a decision with a title and 2+ alternatives. Each alternative has 2+ outcomes with probabilities and utilities.

### FR-2: Simulate Decision
User runs Monte Carlo simulation (default 10,000 iterations). System produces:
- Probability distribution per alternative
- Mean, median, standard deviation
- 95% confidence interval
- P(alternative is optimal)

### FR-3: Visualize Distribution
System renders probability distributions as histograms. WebGPU-accelerated with Canvas 2D fallback.

### FR-4: Commit Decision
User commits to an alternative. Decision moves from pending to decided.

### FR-5: Record Outcome
User records what actually happened. Decision moves from decided to observed.

### FR-6: View History
User sees all past decisions sorted by date. Filterable by status.

### FR-7: See Patterns
System analyzes decision history and shows:
- Total decisions, decided rate, follow-through rate
- Average alternatives per decision
- Decision timeline

### FR-8: Persist Locally
All data stored in localStorage. No server. No account.

## Non-Functional Requirements

### NFR-1: Performance
Every interaction completes in under 100ms. Simulation runs in under 500ms for 10,000 iterations.

### NFR-2: Offline
Fully functional offline. No network requests.

### NFR-3: Portable
Single HTML file + WASM module. Runs in any modern browser.

### NFR-4: Reproducible
Simulations are seeded. Same inputs always produce same outputs.

## Architecture

```
core/     → Rust library (data model + stochastic engine + simulation)
wasm/     → wasm-bindgen bridge (core → JavaScript)
web/      → Static web app (HTML + CSS + WebGPU)
```

### Data Flow
1. User creates decision in web UI
2. Decision struct serialized to Rust core (via WASM)
3. Monte Carlo engine runs simulation
4. Results serialized back to JS
5. WebGPU renders distributions

## Tech Stack

- **Core:** Rust (serde, rand, chrono, uuid)
- **Bridge:** wasm-bindgen
- **UI:** Vanilla HTML/CSS/JS (no framework)
- **Visualization:** WebGPU (with Canvas 2D fallback)
- **Storage:** localStorage (Phase 1-3), SQLite via Tauri (Phase 4+)

## Phases

| Phase | Scope | Deliverable |
|-------|-------|-------------|
| 0-3 | Core library | Rust crate: model + stochastic + simulation |
| 4 | WASM bridge | Core → JavaScript |
| 5-8 | Web UI | Design system + app + editor + visualization |
| 9 | History & patterns | Review + calibration + insights |
| 10 | OpenSpec | This document |
| 11 | Documentation | Learning materials |
| 12 | Tauri shell | Desktop app with SQLite |
| 13 | Deployment | Static hosting + PWA |

## Out of Scope (v1)

- Multi-user / collaboration
- Cloud sync
- Mobile native
- Import/export (beyond JSON)
- AI suggestions
- Calendar integration

## Success Metrics

- Daily active use (you use it every day for a week)
- Simulation accuracy (predicted vs actual outcomes)
- Time to create a decision (under 60 seconds)
- Time to see simulation results (under 500ms)
