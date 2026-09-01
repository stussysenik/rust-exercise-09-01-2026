//! Decision Workbench — Core Library
//!
//! Set-theoretic data model + stochastic simulation engine.
//! No UI, no I/O. Pure computation.

pub mod model;
pub mod stochastic;
pub mod simulation;
pub mod stats;

pub use model::*;
pub use stochastic::*;
pub use simulation::*;
pub use stats::*;
