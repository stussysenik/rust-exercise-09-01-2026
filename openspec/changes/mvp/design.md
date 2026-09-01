# MVP Design

## Layout

Three columns:
1. **Left Rail (240px):** Navigation — Dashboard, New, History, Patterns
2. **Main Canvas (flexible):** Context-specific view
3. **Right Inspector (320px):** Selected decision's raw JSON

## Views

### Dashboard
- Stats row: pending, decided, observed, streak
- Pending decisions list
- Recent activity list

### New Decision
- Title + description inputs
- Dynamic alternatives (add/remove)
- Each alternative: name, prior probability slider, outcomes
- Each outcome: description, probability slider, utility
- Simulate button → results appear below
- Results: histogram visualization + statistics table
- Commit button → saves to history

### History
- All decisions sorted by date
- Click to inspect in right panel

### Patterns
- Aggregate stats
- Decision timeline

## Interaction Flow

```
Dashboard → New Decision → Fill Form → Simulate → See Results → Commit → Dashboard
                                    ↓
                              Adjust → Re-simulate
```

## State Management

Single state object in memory. Persisted to localStorage on every mutation. No framework — direct DOM manipulation.

## Simulation

Pure JS implementation (mirrors Rust core). Replaced by WASM bridge in Phase 4. Seeded PRNG for reproducibility.

## Visualization

WebGPU instanced rendering of histogram bars. Falls back to Canvas 2D. Color-coded by alternative.
