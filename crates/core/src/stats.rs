//! Statistical utilities for decision analysis.

/// Arithmetic mean.
pub fn mean(samples: &[f64]) -> f64 {
    if samples.is_empty() {
        return 0.0;
    }
    samples.iter().sum::<f64>() / samples.len() as f64
}

/// Median (50th percentile).
pub fn median(samples: &[f64]) -> f64 {
    if samples.is_empty() {
        return 0.0;
    }
    let mut sorted = samples.to_vec();
    sorted.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
    sorted[sorted.len() / 2]
}

/// Standard deviation.
pub fn std_dev(samples: &[f64]) -> f64 {
    if samples.is_empty() {
        return 0.0;
    }
    let m = mean(samples);
    let variance = samples.iter().map(|x| (x - m).powi(2)).sum::<f64>() / samples.len() as f64;
    variance.sqrt()
}

/// Percentile (0-100).
pub fn percentile(samples: &[f64], p: f64) -> f64 {
    if samples.is_empty() {
        return 0.0;
    }
    let mut sorted = samples.to_vec();
    sorted.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
    let idx = (p / 100.0 * (sorted.len() - 1) as f64) as usize;
    sorted[idx.min(sorted.len() - 1)]
}

/// 95% confidence interval.
pub fn confidence_interval_95(samples: &[f64]) -> (f64, f64) {
    (percentile(samples, 2.5), percentile(samples, 97.5))
}

/// Probability that samples_a > samples_b (from paired observations).
pub fn probability_a_beats_b(samples_a: &[f64], samples_b: &[f64]) -> f64 {
    let wins = samples_a
        .iter()
        .zip(samples_b.iter())
        .filter(|(a, b)| a > b)
        .count();
    wins as f64 / samples_a.len().min(samples_b.len()).max(1) as f64
}

/// Coefficient of variation — relative variability.
pub fn coefficient_of_variation(samples: &[f64]) -> f64 {
    let m = mean(samples);
    if m.abs() < 1e-10 {
        return 0.0;
    }
    std_dev(samples) / m.abs()
}

/// Sharpe-like ratio: mean / std_dev. Higher = more return per unit risk.
pub fn sharpe_ratio(samples: &[f64]) -> f64 {
    let sd = std_dev(samples);
    if sd < 1e-10 {
        return 0.0;
    }
    mean(samples) / sd
}
