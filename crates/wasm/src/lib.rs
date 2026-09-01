//! WASM bridge — exposes decision-core to JavaScript.
//!
//! Phase 4 will fill this in. Placeholder for workspace resolution.

use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn version() -> String {
    "0.1.0".to_string()
}
