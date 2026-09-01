# Architecture

## The Bet

Rust powers the computation. The web delivers the UI. WASM bridges them.

This architecture proves that Rust can be the foundation of a daily-use tool with great DX — not just a systems language for servers and CLIs.

## The Stack

```
┌─────────────────────────────────────────┐
│              Browser (Web)              │
│  ┌─────────┐ ┌────────┐ ┌───────────┐  │
│  │  HTML   │ │  CSS   │ │    JS     │  │
│  │  Shell  │ │ Tokens │ │ App Logic │  │
│  └─────────┘ └────────┘ └─────┬─────┘  │
│                               │         │
│  ┌────────────────────────────▼──────┐  │
│  │         WebGPU / Canvas 2D        │  │
│  │        Visualization Engine       │  │
│  └────────────────────────────┬──────┘  │
│                               │         │
│  ┌────────────────────────────▼──────┐  │
│  │          WASM Bridge              │  │
│  │    (wasm-bindgen)                 │  │
│  └────────────────────────────┬──────┘  │
└───────────────────────────────┼─────────┘
                                │
┌───────────────────────────────▼─────────┐
│            Rust Core                    │
│  ┌──────────┐ ┌───────────┐ ┌────────┐  │
│  │  Model   │ │ Stochastic │ │  Sim   │  │
│  │  (sets)  │ │ (Markov,   │ │ (Monte │  │
│  │          │ │  Random,   │ │  Carlo)│  │
│  │          │ │  Poisson)  │ │        │  │
│  └──────────┘ └───────────┘ └────────┘  │
└─────────────────────────────────────────┘
```

## Crates

### `decision-core`

Pure Rust. No_std-compatible core (could run in embedded). Contains:

- `model.rs` — Set-theoretic data structures
- `stochastic.rs` — Stochastic process implementations
- `simulation.rs` — Monte Carlo engine
- `stats.rs` — Statistical utilities

Dependencies: `serde`, `rand`, `chrono`, `uuid`.

### `decision-wasm`

WASM bridge. Exposes core types and functions to JS via `wasm-bindgen`.

```rust
#[wasm_bindgen]
pub fn simulate(decision_json: &str) -> JsValue { ... }
```

Dependencies: `wasm-bindgen`, `serde-wasm-bindgen`, `decision-core`.

### `web`

Static web app. No build step (for now). Just open `index.html`.

- `index.html` — App shell
- `styles.css` — Design system
- `app.js` — Application logic
- `webgpu.js` — Visualization engine

## Data Flow

```
User creates decision (JS)
    ↓
Serialize to JSON
    ↓
Call WASM: simulate(decision_json)
    ↓
WASM deserializes → Rust Decision struct
    ↓
MonteCarlo::simulate_decision(decision)
    ↓
Returns SimulationResult
    ↓
WASM serializes → JSON
    ↓
JS receives result
    ↓
visualizeDistribution(canvas, result.distributions)
    ↓
WebGPU renders histogram
```

## Why This Architecture?

### Rust for Computation
- Zero-cost abstractions — fast simulation
- No GC pauses — consistent ≤100ms
- Type safety — impossible states are unrepresentable
- Portable — compiles to WASM, native, embedded

### Web for UI
- Universal runtime — every device has a browser
- No install friction — just open a URL
- WebGPU — GPU acceleration without native code
- CSS — declarative styling, no custom layout engine

### WASM for Bridge
- Near-native speed in the browser
- Rust types map to JS objects
- No serialization overhead (shared memory possible)

## Performance Budget

| Operation | Budget | Typical |
|-----------|--------|---------|
| UI interaction | 100ms | 16ms |
| Simulation (10K iter) | 500ms | 50ms (WASM) |
| Visualization | 16ms | 8ms |
| State persistence | 50ms | 5ms |

## Storage

Phase 1-3: `localStorage` (simple, synchronous, 5MB limit)

Phase 4+: SQLite via Tauri (structured, queryable, unlimited)

## Deployment

Phase 1-3: Open `index.html` directly, or serve with any static server.

Phase 4+: Tauri desktop app with native file system access.

Phase 5+: Deployed static site (GitHub Pages / Vercel) with PWA support.

## The Design System

Inspired by Valoric's design language:

- **Dark default** — reduces eye strain, focuses attention
- **Achromatic + one accent** — blue (#5C7CFF) for primary actions
- **Dense layout** — maximum information per pixel
- **No chrome** — the content is the interface
- **Token-based** — every value is a CSS custom property, no literals

## Anti-Slop Rules

1. No unnecessary comments — code explains itself
2. No defensive boilerware — trust the type system
3. No inconsistent style — one way to do everything
4. No magic values — everything is a token or named constant
5. No premature abstraction — three similar lines is better than a wrong abstraction
