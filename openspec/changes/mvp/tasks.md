# MVP Tasks

## Phase 0-3: Core Library ✅
- [x] Set-theoretic data model (PossibilitySpace, Outcome, Decision, Alternative)
- [x] Stochastic processes (MarkovChain, RandomWalk, PoissonProcess)
- [x] Monte Carlo simulation engine
- [x] Statistical utilities

## Phase 4: WASM Bridge
- [ ] Expose Decision/Alternative/Outcome to JS via wasm-bindgen
- [ ] Expose MonteCarlo::simulate_decision to JS
- [ ] Replace JS simulation with WASM calls
- [ ] Build pipeline (wasm-pack)

## Phase 5-8: Web UI ✅
- [x] Design system (CSS tokens)
- [x] App shell (layout, routing, nav)
- [x] Dashboard view
- [x] New Decision view (dynamic form)
- [x] Simulation results (visualization + stats)
- [x] History view
- [x] Patterns view
- [x] WebGPU histogram renderer
- [x] Inspector panel

## Phase 9: History & Patterns
- [ ] Decision detail view
- [ ] Outcome recording flow
- [ ] Calibration tracking (predicted vs actual)
- [ ] Pattern insights (overconfidence, common traps)

## Phase 10: OpenSpec ✅
- [x] Product spec
- [x] MVP proposal
- [x] MVP design
- [x] Task breakdown

## Phase 11: Documentation
- [ ] Set theory for decisions
- [ ] Discrete stochastic processes
- [ ] Monte Carlo methods
- [ ] Architecture guide
- [ ] Daily usage guide

## Phase 12: Tauri Shell
- [ ] Tauri project setup
- [ ] Replace localStorage with SQLite
- [ ] File system integration
- [ ] Native menus

## Phase 13: Deployment
- [ ] Static hosting (GitHub Pages / Vercel)
- [ ] PWA manifest
- [ ] Service worker for offline
- [ ] Custom domain
