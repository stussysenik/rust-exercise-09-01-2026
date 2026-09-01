# Set Theory for Decisions

## The Core Idea

Every decision is a set problem. The set of all possible outcomes is your **possibility space**. What you can know about it is a **sigma-algebra**. How your information grows is a **filtration**.

This isn't abstract — it's the data model.

## The Math

### Sample Space Ω

The set of all possible outcomes. In code:

```rust
pub struct PossibilitySpace {
    pub outcomes: Vec<Outcome>,  // The elements ω ∈ Ω
}
```

Every outcome ω has a probability P(ω) and a utility u(ω).

### Sigma-Algebra ℱ

A collection of subsets of Ω that you can "measure" — meaning you can answer the question "did outcome X happen?" for any subset X in ℱ.

The rules:
1. Ω ∈ ℱ (you can always ask "what happened?")
2. If A ∈ ℱ, then Aᶜ ∈ ℱ (if you can ask "is it in A?", you can ask "is it not in A?")
3. Countable unions: if A₁, A₂, ... ∈ ℱ, then ∪Aᵢ ∈ ℱ

In decision terms: **your sigma-algebra is your information structure.** A bigger sigma-algebra means you can distinguish more events — you know more.

### Filtration

A sequence of sigma-algebras where each contains the previous:

ℱ₀ ⊆ ℱ₁ ⊆ ℱ₂ ⊆ ... ⊆ ℱₜ

This is **learning over time.** At time 0, you know almost nothing (ℱ₀ = {∅, Ω}). At time t, you know more — you can distinguish more events.

In code:

```rust
pub struct InformationState {
    pub measurable_events: Vec<String>,  // What you can distinguish
    pub posterior: Vec<f64>,             // Updated probabilities
}
```

### Probability Measure P

A function P: ℱ → [0,1] that assigns probabilities to events.

- P(Ω) = 1 (something must happen)
- P(A) ≥ 0 for all A ∈ ℱ
- For disjoint events: P(A ∪ B) = P(A) + P(B)

In decision terms: **P is your belief state.** It's subjective — it's what YOU think the odds are.

## Expected Value

The weighted average of all outcomes:

E[X] = Σ P(ω) · u(ω)

In code:

```rust
pub fn expected_utility(&self) -> f64 {
    self.outcomes.iter()
        .map(|o| o.probability * o.utility)
        .sum()
}
```

This is the single number that summarizes a possibility space. It's what you maximize when you decide.

## Variance and Risk

Expected value isn't everything. Two decisions can have the same E[X] but different risk:

Var(X) = Σ P(ω) · (u(ω) - E[X])²

High variance = high risk = you could end up far from the expected value.

In decision terms: **variance is what keeps you up at night.** A decision with E[X] = 10 and Var(X) = 100 is very different from one with E[X] = 10 and Var(X) = 1.

## How This Maps to the Code

| Math | Rust | Meaning |
|------|------|---------|
| Ω | `PossibilitySpace.outcomes` | All possible results |
| ω | `Outcome` | One possible result |
| P(ω) | `Outcome.probability` | How likely is this? |
| u(ω) | `Outcome.utility` | How good is this? |
| E[X] | `expected_utility()` | What should I expect? |
| Var(X) | `variance()` | How risky is this? |
| ℱ | `InformationState` | What do I know? |
| ℱ₀ ⊆ ℱ₁ | `Filtration` | How did I learn? |

## Daily Application

When you face a decision:

1. **Define Ω**: What are all the possible outcomes? (Be exhaustive)
2. **Assign P(ω)**: What are the odds of each? (Directionally correct, not precise)
3. **Assign u(ω)**: What's the value of each outcome? (Useful units: money, time, happiness)
4. **Compute E[X]**: What's the expected value of each alternative?
5. **Check Var(X)**: How wrong could you be? Is the risk acceptable?

This is the inversion of most decision-making. Most people go with gut. You go with the math.

## The Shortcut

You don't need to compute all this by hand. The tool does it. But understanding the math means you know what the tool is doing, when to trust it, and when to override it.

The key insight: **the math doesn't make the decision for you. It makes the trade-offs visible.** You still choose. But now you choose with open eyes.
