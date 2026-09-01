# Monte Carlo Simulation

## The Core Idea

When a decision is too complex to solve analytically, simulate it. Run the experiment thousands of times. Count what happens. That's your answer.

The law of large numbers guarantees convergence: as iterations → ∞, your estimate → the true expected value.

## The Algorithm

For each iteration:
1. Sample from each alternative's outcome distribution
2. Record which alternative won (highest sampled utility)
3. After all iterations, compute statistics

```rust
pub fn simulate_decision(&self, decision: &Decision) -> SimulationResult {
    for _ in 0..self.iterations {
        let mut best_idx = 0;
        let mut best_value = f64::NEG_INFINITY;

        for (i, alt) in decision.alternatives.iter().enumerate() {
            let sampled = self.sample_alternative(alt, &mut rng);
            all_samples[i].push(sampled);

            if sampled > best_value {
                best_value = sampled;
                best_idx = i;
            }
        }
        win_counts[best_idx] += 1;
    }
    // ... compute distributions and statistics
}
```

## What You Get

### Distribution
The full shape of possible outcomes for each alternative. Not just the mean — the entire histogram.

### P(best)
The probability that each alternative is optimal. This is the key number.

If P(A is best) = 0.72, you should probably choose A. If P(A is best) = 0.52, it's a coin flip — and you should look for more information or a better alternative.

### Confidence Interval
The range where the true expected value likely falls. 95% CI = [2.5th percentile, 97.5th percentile].

If the CIs of two alternatives overlap significantly, you can't distinguish them with confidence.

## Why Not Just Use Expected Value?

Expected value is a single number. It hides the distribution.

Two alternatives can have the same E[X] but very different risk profiles:

- Alternative A: E[X] = 5, σ = 1 (reliable)
- Alternative B: E[X] = 5, σ = 10 (volatile)

Monte Carlo shows you this. Expected value alone doesn't.

## Convergence

How many iterations do you need?

- 1,000: rough estimate, visible noise
- 10,000: good enough for most decisions
- 100,000: smooth distributions, stable statistics
- 1,000,000: overkill for daily use

The tool defaults to 10,000. That runs in under 500ms in JS, under 50ms in Rust/WASM.

## Seeding

Simulations are seeded for reproducibility. Same inputs → same outputs. This matters because:

1. You can share a decision with someone else and they see the same results
2. You can re-run after adjusting and compare
3. It's not "random" — it's deterministic given the seed

```rust
let mut rng = StdRng::seed_from_u64(seed);
```

## Sampling from a Distribution

Given an alternative with outcomes [(ω₁, p₁, u₁), (ω₂, p₂, u₂), ...]:

1. Generate random r ∈ [0, 1)
2. Walk the cumulative probability: if r < p₁, return u₁; if r < p₁ + p₂, return u₂; etc.

```rust
fn sample_alternative<R: Rng>(&self, alt: &Alternative, rng: &mut R) -> f64 {
    let r: f64 = rng.gen();
    let mut cumulative = 0.0;
    for outcome in &alt.outcomes {
        cumulative += outcome.probability;
        if r < cumulative {
            return outcome.utility * alt.prior;
        }
    }
    0.0
}
```

## Histograms

Raw samples are hard to interpret. Bin them into a histogram:

```rust
fn compute_histogram(samples: &[f64], num_bins: usize) -> Vec<Bin> {
    // Find range, create bins, count samples per bin
}
```

The histogram is what you see in the visualization. It's the distribution made visible.

## Daily Application

1. **Create a decision** with 2+ alternatives
2. **For each alternative**, list possible outcomes with probabilities and utilities
3. **Hit simulate** — 10,000 runs in under a second
4. **Read the results**:
   - Which alternative wins most often? (P(best))
   - What's the range of outcomes? (CI)
   - How risky is each option? (σ)
5. **Decide** — the math informs, you choose

## The Shortcut

You don't need to be precise. You need to be directionally correct.

P(A) = 0.7 vs P(A) = 0.75 doesn't change the decision. But P(A) = 0.7 vs P(A) = 0.4 does.

Monte Carlo tells you which side of "obvious" you're on. That's all you need.
