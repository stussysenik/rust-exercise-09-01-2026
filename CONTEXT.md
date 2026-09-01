# Domain Language

## Core Concepts

**Decision**: A choice between alternatives under uncertainty. Has a title, alternatives, status (pending/decided/observed), timestamps.

**Alternative**: One option in a decision. Has a name, a set of possible outcomes, a prior probability.

**Outcome**: A possible result of an alternative. Has a description, a probability, a utility value.

**PossibilitySpace**: The set Ω of all possible outcomes. The sample space.

**SigmaAlgebra**: The collection of measurable subsets of Ω. Represents what you can know.

**Filtration**: An increasing sequence of sigma-algebras. Represents learning over time.

**MarkovChain**: A stochastic process where the future depends only on the present state.

**MonteCarlo**: A simulation that samples from probability distributions to estimate outcomes.

**SimulationResult**: The output of a Monte Carlo run — distributions, statistics, confidence intervals.

## Mental Models (Shane Parrish / Farnam Street)

**Inversion**: Think backwards from failure. "What would guarantee this fails? Avoid that."

**RegretMinimization**: Project forward 10 years. "Will I regret NOT doing this?"

**SecondOrderThinking**: "And then what?" Chain consequences.

**ProbabilisticThinking**: Assign probabilities, not certainties. Directionally correct > false precision.

**OpportunityCost**: "If I do this, what am I NOT doing?"

**MarginOfSafety**: "How wrong can I be and still be okay?"

**StopDoing**: Identify what to quit, not just what to start.

## Avoid

- "Project" → say Decision, Alternative, Outcome
- "State" → say Rt (runtime snapshot) or PossibilitySpace
- "Error" → say Refusal (typed rejection)
- "Validation" → say Gate
- "Property" → say Parameter
