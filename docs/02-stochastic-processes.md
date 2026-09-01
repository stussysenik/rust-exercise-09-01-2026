# Stochastic Processes for Decisions

## The Core Idea

A stochastic process is a system that evolves over time with randomness. Your life is a stochastic process. Your decisions are interventions in that process.

The key question: **if I do X, what states can I reach, and with what probabilities?**

## Markov Chains

### The Markov Property

The future depends only on the present — not on how you got here.

P(Xₜ₊₁ | Xₜ, Xₜ₋₁, ..., X₀) = P(Xₜ₊₁ | Xₜ)

This is a massive simplification. You don't need to track your entire history. Just know your current state.

### Transition Matrix

A Markov chain is defined by its transition matrix P where P[i][j] = P(next = j | current = i).

Example — your daily focus state:

| | Focused | Distracted | Tired |
|---|---|---|---|
| **Focused** | 0.7 | 0.2 | 0.1 |
| **Distracted** | 0.3 | 0.5 | 0.2 |
| **Tired** | 0.1 | 0.1 | 0.8 |

If you're focused today, there's a 70% chance you stay focused tomorrow.

In code:

```rust
let chain = MarkovChain::new(
    vec!["Focused", "Distracted", "Tired"],
    vec![
        vec![0.7, 0.2, 0.1],
        vec![0.3, 0.5, 0.2],
        vec![0.1, 0.1, 0.8],
    ],
);
```

### Stationary Distribution

Where do you end up in the long run? Solve πP = π.

For the example above: π ≈ [0.48, 0.29, 0.23]

**Translation:** In the long run, you're focused 48% of the time, distracted 29%, tired 23%.

This is powerful because it tells you the **baseline** — where your current strategy leads. If you don't like π, you need to change P (your transitions).

### Absorbing States

A state i where P(i → i) = 1. Once you're there, you can't leave.

Examples: death, bankruptcy, quitting a job permanently.

**Translation:** Some decisions are irreversible. Know which ones before you make them.

## Random Walks

### The Model

Xₜ = Xₜ₋₁ + μ + εₜ

Where μ is drift (your bias/direction) and εₜ ~ N(0, σ²) is noise.

### With Drift

If μ > 0, you trend upward over time. If μ < 0, you trend downward.

**Translation:** Small consistent advantages compound. A 1% daily improvement = 37x in a year.

### Without Drift (μ = 0)

You wander. The variance grows: Var(Xₜ) = σ²t.

**Translation:** Without direction, you just get noise. Time makes you more uncertain, not more successful.

### First Passage Time

How long until you hit a threshold? This is the math of "how long until I reach my goal?"

**Translation:** Set realistic timelines. A random walk with drift μ reaches distance d in roughly d/μ steps.

## Poisson Processes

### The Model

Events arrive at constant rate λ. The number of events in time t follows:

P(N(t) = k) = (λt)^k · e^(-λt) / k!

### Inter-Arrival Times

The time between events is exponential with mean 1/λ.

**Translation:** If opportunities arrive at λ = 2/week, you wait ~3.5 days between them on average.

### Applications

- How many decisions will you face today? (Poisson with λ = your typical decision rate)
- How many interruptions? (Poisson — and they're memoryless, so the next one is independent of the last)
- How many opportunities? (Poisson — you can't rush them, but you can be ready)

## How This Maps to the Code

| Process | Rust Struct | Use |
|---------|-------------|-----|
| Markov chain | `MarkovChain` | Model state transitions (focus, energy, mood) |
| Random walk | `RandomWalk` | Model cumulative outcomes (wealth, skill, progress) |
| Poisson process | `PoissonProcess` | Model event arrivals (opportunities, interruptions) |

## Daily Application

1. **Model your states.** What are the states you move between? (Focused/Distracted/Tired, Employed/Searching/Interviewing, etc.)
2. **Estimate transitions.** How likely are you to move from one state to another? (Be honest)
3. **Compute stationary distribution.** Where does your current strategy lead?
4. **Identify absorbing states.** What can't you come back from?
5. **Change the transitions.** Don't try to be in a different state — change the probabilities of moving between states.

## The Shortcut

You can't control outcomes. You can control transition probabilities. **Optimize the process, not the outcome.**

A Markov chain with good transitions leads to a good stationary distribution, regardless of where you start.
