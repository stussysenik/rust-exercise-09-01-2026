# MVP Proposal

## What

A web-based daily decision journal with Monte Carlo simulation. Single-page app, fully offline, no backend.

## Why

Prove that Rust can power a daily-use tool with great DX. Learn set theory and discrete stochastic processes by encoding them in Rust. Build something you actually use every day.

## Scope

- Create decisions with alternatives and outcomes
- Run Monte Carlo simulation (10,000 iterations)
- Visualize probability distributions (WebGPU)
- Commit decisions and track outcomes
- View history and basic patterns
- All data in localStorage

## Non-Goals

- Desktop shell (Tauri comes later)
- Cloud sync
- Mobile app
- AI features
- Multi-user

## Risks

- WebGPU support in browsers → mitigated by Canvas 2D fallback
- Rust UI DX not competitive → this is the bet we're testing
- localStorage limits → sufficient for personal use (thousands of decisions)
