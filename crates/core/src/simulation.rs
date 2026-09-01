//! Monte Carlo simulation engine.
//!
//! Sample from probability distributions to estimate outcomes.
//! The law of large numbers guarantees convergence.

use crate::model::*;
use rand::prelude::*;
use serde::{Deserialize, Serialize};

/// Monte Carlo configuration.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct MonteCarlo {
    pub iterations: usize,
    pub seed: u64,
}

/// Output of a simulation run.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct SimulationResult {
    pub decision_id: String,
    pub iterations: usize,
    pub distributions: Vec<Distribution>,
    pub statistics: Vec<AltStatistics>,
}

/// A sampled distribution for one alternative.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Distribution {
    pub alternative_name: String,
    pub samples: Vec<f64>,
    pub histogram: Vec<Bin>,
}

/// A histogram bin.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Bin {
    pub lower: f64,
    pub upper: f64,
    pub count: u32,
}

/// Statistics for one alternative.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct AltStatistics {
    pub alternative_name: String,
    pub mean: f64,
    pub median: f64,
    pub std_dev: f64,
    pub ci_95_lower: f64,
    pub ci_95_upper: f64,
    /// P(this alternative is optimal across all simulations)
    pub probability_best: f64,
}

impl MonteCarlo {
    pub fn new(iterations: usize, seed: u64) -> Self {
        Self { iterations, seed }
    }

    /// Run Monte Carlo on a decision.
    ///
    /// For each iteration, sample from each alternative's outcome distribution.
    /// Track which alternative wins (highest sampled utility) each time.
    pub fn simulate_decision(&self, decision: &Decision) -> SimulationResult {
        let mut rng = StdRng::seed_from_u64(self.seed);
        let n_alts = decision.alternatives.len();
        let mut all_samples: Vec<Vec<f64>> = vec![Vec::with_capacity(self.iterations); n_alts];
        let mut win_counts = vec![0u32; n_alts];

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

        let distributions: Vec<Distribution> = decision
            .alternatives
            .iter()
            .zip(all_samples.iter())
            .map(|(alt, samples)| Distribution {
                alternative_name: alt.name.clone(),
                samples: samples.clone(),
                histogram: compute_histogram(samples, 20),
            })
            .collect();

        let statistics: Vec<AltStatistics> = decision
            .alternatives
            .iter()
            .enumerate()
            .map(|(i, alt)| {
                let samples = &all_samples[i];
                let mean = samples.iter().sum::<f64>() / samples.len() as f64;
                let mut sorted = samples.clone();
                sorted.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
                let median = sorted[sorted.len() / 2];
                let variance =
                    samples.iter().map(|x| (x - mean).powi(2)).sum::<f64>() / samples.len() as f64;
                let std_dev = variance.sqrt();
                let ci_95_lower = sorted[(sorted.len() as f64 * 0.025) as usize];
                let ci_95_upper = sorted[(sorted.len() as f64 * 0.975) as usize];
                let probability_best = win_counts[i] as f64 / self.iterations as f64;

                AltStatistics {
                    alternative_name: alt.name.clone(),
                    mean,
                    median,
                    std_dev,
                    ci_95_lower,
                    ci_95_upper,
                    probability_best,
                }
            })
            .collect();

        SimulationResult {
            decision_id: decision.id.clone(),
            iterations: self.iterations,
            distributions,
            statistics,
        }
    }

    /// Sample a single utility value from an alternative's outcome distribution.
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
}

/// Compute histogram bins from samples.
fn compute_histogram(samples: &[f64], num_bins: usize) -> Vec<Bin> {
    if samples.is_empty() {
        return Vec::new();
    }

    let min = samples.iter().cloned().fold(f64::INFINITY, f64::min);
    let max = samples.iter().cloned().fold(f64::NEG_INFINITY, f64::max);

    if (max - min).abs() < 1e-10 {
        return vec![Bin {
            lower: min,
            upper: max,
            count: samples.len() as u32,
        }];
    }

    let bin_width = (max - min) / num_bins as f64;
    let mut bins: Vec<Bin> = (0..num_bins)
        .map(|i| Bin {
            lower: min + i as f64 * bin_width,
            upper: min + (i as f64 + 1.0) * bin_width,
            count: 0,
        })
        .collect();

    for &sample in samples {
        let idx = ((sample - min) / bin_width).min(num_bins as f64 - 1.0) as usize;
        bins[idx.min(num_bins - 1)].count += 1;
    }

    bins
}
