//! Stochastic processes for decision simulation.
//!
//! Discrete-time processes where randomness evolves step by step.
//! All processes are seeded for reproducibility.

use rand::prelude::*;
use rand_distr::{Distribution, Normal, Poisson};
use serde::{Deserialize, Serialize};

/// A discrete-time Markov chain.
///
/// P(Xₜ₊₁ = j | Xₜ = i) = transition[i][j]
/// The future depends only on the present — not the path taken to get there.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct MarkovChain {
    pub states: Vec<String>,
    /// transition[i][j] = P(next = j | current = i)
    pub transition: Vec<Vec<f64>>,
}

/// A random walk with drift.
///
/// Xₜ = Xₜ₋₁ + μ + εₜ,  εₜ ~ N(0, σ²)
/// Drift μ is your bias/direction. Volatility σ is the noise.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct RandomWalk {
    pub drift: f64,
    pub volatility: f64,
    pub initial_value: f64,
}

/// A Poisson process — events arriving at constant rate λ.
///
/// P(N(t) = k) = (λt)^k · e^(-λt) / k!
/// Inter-arrival times are exponential with mean 1/λ.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct PoissonProcess {
    /// λ — events per unit time
    pub rate: f64,
}

/// Result of a stochastic simulation run.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct StochasticResult {
    /// Sampled values from the process
    pub samples: Vec<f64>,
    /// Number of steps simulated
    pub steps: usize,
    /// Seed used (for reproducibility)
    pub seed: u64,
}

impl MarkovChain {
    pub fn new(states: Vec<String>, transition: Vec<Vec<f64>>) -> Self {
        Self { states, transition }
    }

    /// Verify each row sums to 1.0 (valid probability distribution).
    pub fn is_valid(&self) -> bool {
        self.transition.iter().all(|row| {
            let sum: f64 = row.iter().sum();
            (sum - 1.0).abs() < 1e-6
        })
    }

    /// Compute stationary distribution π where πP = π.
    /// Uses power iteration — converges for ergodic chains.
    pub fn stationary_distribution(&self) -> Vec<f64> {
        let n = self.states.len();
        let mut pi = vec![1.0 / n as f64; n];

        for _ in 0..1000 {
            let mut new_pi = vec![0.0; n];
            for j in 0..n {
                for i in 0..n {
                    new_pi[j] += pi[i] * self.transition[i][j];
                }
            }
            let diff: f64 = pi.iter().zip(&new_pi).map(|(a, b)| (a - b).abs()).sum();
            pi = new_pi;
            if diff < 1e-10 {
                break;
            }
        }

        pi
    }

    /// Find absorbing states where P(i → i) = 1.
    pub fn absorbing_states(&self) -> Vec<usize> {
        self.transition
            .iter()
            .enumerate()
            .filter(|(i, row)| (row[*i] - 1.0).abs() < 1e-6)
            .map(|(i, _)| i)
            .collect()
    }

    /// Simulate the chain for `steps` from `start` state.
    pub fn simulate(&self, start: usize, steps: usize, seed: u64) -> Vec<usize> {
        let mut rng = StdRng::seed_from_u64(seed);
        let mut path = vec![start];
        let mut current = start;

        for _ in 0..steps {
            let row = &self.transition[current];
            let r: f64 = rng.gen();
            let mut cumulative = 0.0;
            let mut next = current;

            for (j, &prob) in row.iter().enumerate() {
                cumulative += prob;
                if r < cumulative {
                    next = j;
                    break;
                }
            }

            path.push(next);
            current = next;
        }

        path
    }
}

impl RandomWalk {
    pub fn new(drift: f64, volatility: f64, initial_value: f64) -> Self {
        Self {
            drift,
            volatility,
            initial_value,
        }
    }

    /// Simulate the random walk for `steps`.
    pub fn simulate(&self, steps: usize, seed: u64) -> Vec<f64> {
        let mut rng = StdRng::seed_from_u64(seed);
        let normal = Normal::new(0.0, self.volatility).unwrap();
        let mut path = vec![self.initial_value];
        let mut current = self.initial_value;

        for _ in 0..steps {
            current += self.drift + normal.sample(&mut rng);
            path.push(current);
        }

        path
    }

    /// Expected value after t steps: E[Xₜ] = X₀ + μ·t
    pub fn expected_value(&self, t: usize) -> f64 {
        self.initial_value + self.drift * t as f64
    }

    /// Variance after t steps: Var(Xₜ) = σ²·t
    pub fn variance(&self, t: usize) -> f64 {
        self.volatility.powi(2) * t as f64
    }
}

impl PoissonProcess {
    pub fn new(rate: f64) -> Self {
        Self { rate }
    }

    /// Simulate inter-arrival times up to `duration`.
    pub fn simulate_arrivals(&self, duration: f64, seed: u64) -> Vec<f64> {
        let mut rng = StdRng::seed_from_u64(seed);
        let poisson = Poisson::new(self.rate * duration).unwrap();
        let count: u64 = poisson.sample(&mut rng) as u64;

        let mut arrivals: Vec<f64> = (0..count)
            .map(|_| rng.gen::<f64>() * duration)
            .collect();
        arrivals.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
        arrivals
    }

    /// Expected number of events in time t: E[N(t)] = λt
    pub fn expected_count(&self, t: f64) -> f64 {
        self.rate * t
    }
}
