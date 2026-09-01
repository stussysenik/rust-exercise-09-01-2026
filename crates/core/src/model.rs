//! Set-theoretic data model for decisions under uncertainty.
//!
//! The math:
//!   Ω  = sample space (all possible outcomes)
//!   ℱ  = sigma-algebra (what you can measure)
//!   P  = probability measure P: ℱ → [0,1]
//!   F₀ ⊆ F₁ ⊆ ... = filtration (information growing over time)

use serde::{Deserialize, Serialize};

/// The set of all possible outcomes.
///
/// In set theory: the sample space Ω.
/// In decision theory: the universe of what could happen.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct PossibilitySpace {
    pub id: String,
    pub name: String,
    pub outcomes: Vec<Outcome>,
}

/// One possible result ω ∈ Ω.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Outcome {
    pub id: String,
    pub description: String,
    /// P(ω) — subjective probability, 0.0 to 1.0
    pub probability: f64,
    /// u(ω) — utility/value of this outcome
    pub utility: f64,
}

/// A choice between alternatives under uncertainty.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Decision {
    pub id: String,
    pub title: String,
    pub description: String,
    pub alternatives: Vec<Alternative>,
    pub created_at: String,
    pub decided_at: Option<String>,
    pub chosen_alternative: Option<String>,
    pub actual_outcome: Option<String>,
    pub status: DecisionStatus,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum DecisionStatus {
    Pending,
    Decided,
    OutcomeObserved,
}

/// One option in a decision.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Alternative {
    pub id: String,
    pub name: String,
    pub outcomes: Vec<Outcome>,
    /// Prior probability P(alternative is optimal), 0.0 to 1.0
    pub prior: f64,
}

/// A filtration stage — what you know at a point in time.
///
/// ℱ₀ ⊆ ℱ₁ ⊆ ℱ₂ represents information growing.
/// Each stage can distinguish more events.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct InformationState {
    pub timestamp: String,
    /// Events you can now distinguish (subset of Ω)
    pub measurable_events: Vec<String>,
    /// Updated probabilities P(ω | information so far)
    pub posterior: Vec<f64>,
}

impl PossibilitySpace {
    /// Create a new possibility space with uniform distribution.
    pub fn new(id: &str, name: &str, outcomes: Vec<Outcome>) -> Self {
        Self {
            id: id.to_string(),
            name: name.to_string(),
            outcomes,
        }
    }

    /// Verify that probabilities sum to 1.0 (within epsilon).
    pub fn is_valid(&self) -> bool {
        let sum: f64 = self.outcomes.iter().map(|o| o.probability).sum();
        (sum - 1.0).abs() < 1e-6
    }

    /// Expected value E[X] = Σ P(ω) · u(ω)
    pub fn expected_utility(&self) -> f64 {
        self.outcomes
            .iter()
            .map(|o| o.probability * o.utility)
            .sum()
    }

    /// Variance Var(X) = Σ P(ω) · (u(ω) - E[X])²
    pub fn variance(&self) -> f64 {
        let mean = self.expected_utility();
        self.outcomes
            .iter()
            .map(|o| o.probability * (o.utility - mean).powi(2))
            .sum()
    }

    /// Standard deviation σ = √Var(X)
    pub fn std_dev(&self) -> f64 {
        self.variance().sqrt()
    }
}

impl Outcome {
    pub fn new(id: &str, description: &str, probability: f64, utility: f64) -> Self {
        Self {
            id: id.to_string(),
            description: description.to_string(),
            probability,
            utility,
        }
    }
}

impl Decision {
    pub fn new(id: &str, title: &str, alternatives: Vec<Alternative>) -> Self {
        Self {
            id: id.to_string(),
            title: title.to_string(),
            description: String::new(),
            alternatives,
            created_at: chrono::Utc::now().to_rfc3339(),
            decided_at: None,
            chosen_alternative: None,
            actual_outcome: None,
            status: DecisionStatus::Pending,
        }
    }

    /// Expected utility of each alternative.
    pub fn expected_utilities(&self) -> Vec<f64> {
        self.alternatives
            .iter()
            .map(|a| {
                a.outcomes
                    .iter()
                    .map(|o| o.probability * o.utility)
                    .sum::<f64>()
                    * a.prior
            })
            .collect()
    }

    /// The alternative with highest expected utility.
    pub fn optimal_alternative(&self) -> Option<&Alternative> {
        let eu = self.expected_utilities();
        let max_idx = eu
            .iter()
            .enumerate()
            .max_by(|(_, a), (_, b)| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal))
            .map(|(i, _)| i)?;
        self.alternatives.get(max_idx)
    }
}

impl Alternative {
    pub fn new(id: &str, name: &str, outcomes: Vec<Outcome>) -> Self {
        Self {
            id: id.to_string(),
            name: name.to_string(),
            outcomes,
            prior: 1.0,
        }
    }

    /// Expected utility E[u | alternative].
    pub fn expected_utility(&self) -> f64 {
        self.outcomes
            .iter()
            .map(|o| o.probability * o.utility)
            .sum()
    }
}
