/**
 * Decision Workbench — Application Logic
 *
 * State management, view routing, decision CRUD, simulation orchestration.
 * No framework. Vanilla JS. Fast.
 */

// ===================================================================
// State
// ===================================================================

const state = {
  decisions: [],
  currentDecision: null,
  simulationResult: null,
  view: 'dashboard',
};

// ===================================================================
// Persistence
// ===================================================================

function loadState() {
  const raw = localStorage.getItem('decide:decisions');
  if (raw) {
    state.decisions = JSON.parse(raw);
  }
}

function saveState() {
  localStorage.setItem('decide:decisions', JSON.stringify(state.decisions));
}

// ===================================================================
// View Routing
// ===================================================================

function navigate(viewName) {
  state.view = viewName;

  document.querySelectorAll('.view').forEach((el) => (el.style.display = 'none'));
  const viewEl = document.getElementById(`view-${viewName}`);
  if (viewEl) viewEl.style.display = '';

  document.querySelectorAll('.rail-item').forEach((el) => {
    el.classList.toggle('active', el.dataset.view === viewName);
  });

  if (viewName === 'dashboard') renderDashboard();
  if (viewName === 'history') renderHistory();
  if (viewName === 'patterns') renderPatterns();
  if (viewName === 'new') initNewDecision();
}

// ===================================================================
// Dashboard
// ===================================================================

function renderDashboard() {
  const now = new Date();
  document.getElementById('dashboard-date').textContent = now.toLocaleDateString(
    'en-US',
    { weekday: 'long', month: 'long', day: 'numeric' }
  );

  const pending = state.decisions.filter((d) => d.status === 'pending');
  const decided = state.decisions.filter((d) => d.status === 'decided');
  const observed = state.decisions.filter((d) => d.status === 'observed');

  document.getElementById('stat-pending').textContent = pending.length;
  document.getElementById('stat-decided').textContent = decided.length;
  document.getElementById('stat-observed').textContent = observed.length;
  document.getElementById('stat-streak').textContent = computeStreak();

  // Pending list
  const pendingList = document.getElementById('pending-list');
  if (pending.length === 0) {
    pendingList.innerHTML = emptyStateHtml('No pending decisions', 'Clear mind. Or add one.');
  } else {
    pendingList.innerHTML = pending.map(decisionCardHtml).join('');
  }

  // Recent activity (last 5)
  const recentList = document.getElementById('recent-list');
  const recent = [...state.decisions]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  if (recent.length === 0) {
    recentList.innerHTML = emptyStateHtml('No decisions yet', 'Your first one is the hardest.');
  } else {
    recentList.innerHTML = recent.map(decisionCardHtml).join('');
  }
}

function computeStreak() {
  if (state.decisions.length === 0) return 0;

  const days = new Set(
    state.decisions.map((d) => new Date(d.createdAt).toDateString())
  );

  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const day = new Date(today);
    day.setDate(day.getDate() - i);
    if (days.has(day.toDateString())) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

function decisionCardHtml(d) {
  const statusPill = {
    pending: '<span class="pill pill-warning">pending</span>',
    decided: '<span class="pill pill-accent">decided</span>',
    observed: '<span class="pill pill-success">observed</span>',
  }[d.status] || '';

  const alts = d.alternatives.map((a) => escapeHtml(a.name)).join(', ');

  return `
    <div class="decision-card" onclick="selectDecision('${d.id}')">
      <div class="decision-card-header">
        <div class="decision-card-title">${escapeHtml(d.title)}</div>
        ${statusPill}
      </div>
      <div class="decision-card-meta">${alts || 'No alternatives'}</div>
    </div>
  `;
}

// ===================================================================
// New Decision
// ===================================================================

function initNewDecision() {
  state.currentDecision = {
    id: crypto.randomUUID(),
    title: '',
    description: '',
    alternatives: [
      { id: crypto.randomUUID(), name: '', outcomes: [defaultOutcome(), defaultOutcome()], prior: 0.5 },
      { id: crypto.randomUUID(), name: '', outcomes: [defaultOutcome(), defaultOutcome()], prior: 0.5 },
    ],
    createdAt: new Date().toISOString(),
    status: 'pending',
  };
  state.simulationResult = null;

  document.getElementById('decision-title').value = '';
  document.getElementById('decision-description').value = '';
  document.getElementById('simulation-results').style.display = 'none';
  renderAlternatives();
}

function defaultOutcome() {
  return { id: crypto.randomUUID(), description: '', probability: 0.5, utility: 0 };
}

function renderAlternatives() {
  const container = document.getElementById('alternatives-list');
  const decision = state.currentDecision;

  container.innerHTML = decision.alternatives
    .map(
      (alt, altIdx) => `
    <div class="card mt-16" style="background: var(--bg)">
      <div class="row-between mb-8">
        <label>Alternative ${altIdx + 1}</label>
        ${
          decision.alternatives.length > 2
            ? `<button class="btn btn-danger btn-sm" onclick="removeAlternative(${altIdx})">Remove</button>`
            : ''
        }
      </div>
      <div class="form-group">
        <input class="input" placeholder="Name this option" value="${escapeHtml(alt.name)}"
               oninput="updateAltName(${altIdx}, this.value)">
      </div>
      <div class="form-group">
        <label>Prior probability: ${(alt.prior * 100).toFixed(0)}%</label>
        <div class="slider-row">
          <input type="range" class="slider" min="0" max="100" value="${alt.prior * 100}"
                 oninput="updateAltPrior(${altIdx}, this.value)">
          <span class="slider-value">${(alt.prior * 100).toFixed(0)}%</span>
        </div>
      </div>

      <label>Outcomes</label>
      ${alt.outcomes
        .map(
          (out, outIdx) => `
        <div class="row mt-8 gap-8">
          <input class="input flex-1" placeholder="Outcome" value="${escapeHtml(out.description)}"
                 oninput="updateOutcome(${altIdx}, ${outIdx}, 'description', this.value)">
          <div class="slider-row" style="flex: 1">
            <input type="range" class="slider" min="0" max="100" value="${out.probability * 100}"
                   oninput="updateOutcomeProb(${altIdx}, ${outIdx}, this.value)">
            <span class="slider-value">${(out.probability * 100).toFixed(0)}%</span>
          </div>
          <input class="input" style="width: 80px" type="number" placeholder="Utility" value="${out.utility}"
                 oninput="updateOutcome(${altIdx}, ${outIdx}, 'utility', parseFloat(this.value) || 0)">
        </div>
      `
        )
        .join('')}
      <button class="btn btn-ghost btn-sm mt-8" onclick="addOutcome(${altIdx})">＋ Add Outcome</button>
    </div>
  `
    )
    .join('');
}

function addAlternative() {
  state.currentDecision.alternatives.push({
    id: crypto.randomUUID(),
    name: '',
    outcomes: [defaultOutcome(), defaultOutcome()],
    prior: 1.0 / (state.currentDecision.alternatives.length + 1),
  });
  // Renormalize priors
  const n = state.currentDecision.alternatives.length;
  state.currentDecision.alternatives.forEach((a) => (a.prior = 1.0 / n));
  renderAlternatives();
}

function removeAlternative(idx) {
  state.currentDecision.alternatives.splice(idx, 1);
  const n = state.currentDecision.alternatives.length;
  state.currentDecision.alternatives.forEach((a) => (a.prior = 1.0 / n));
  renderAlternatives();
}

function addOutcome(altIdx) {
  state.currentDecision.alternatives[altIdx].outcomes.push(defaultOutcome());
  renderAlternatives();
}

function updateAltName(idx, value) {
  state.currentDecision.alternatives[idx].name = value;
}

function updateAltPrior(idx, value) {
  const v = parseInt(value) / 100;
  state.currentDecision.alternatives[idx].prior = v;
  renderAlternatives();
}

function updateOutcome(altIdx, outIdx, field, value) {
  state.currentDecision.alternatives[altIdx].outcomes[outIdx][field] = value;
}

function updateOutcomeProb(altIdx, outIdx, value) {
  const v = parseInt(value) / 100;
  state.currentDecision.alternatives[altIdx].outcomes[outIdx].probability = v;
  renderAlternatives();
}

// ===================================================================
// Simulation (pure JS — will call WASM in Phase 4)
// ===================================================================

function runSimulation() {
  const title = document.getElementById('decision-title').value.trim();
  if (!title) {
    document.getElementById('decision-title').focus();
    return;
  }

  state.currentDecision.title = title;
  state.currentDecision.description = document.getElementById('decision-description').value;

  // Run Monte Carlo in JS (WASM bridge in Phase 4)
  const iterations = 10000;
  const seed = Date.now();
  const result = monteCarloSimulate(state.currentDecision, iterations, seed);
  state.simulationResult = result;

  // Show results
  document.getElementById('simulation-results').style.display = '';
  document.getElementById('sim-iterations').textContent = `${iterations.toLocaleString()} iterations`;

  // Render visualization
  visualizeDistribution('webgpu-canvas', result.distributions);

  // Render legend
  const colors = ['#5C7CFF', '#4CAF50', '#FF9800', '#CC66FF', '#00B4D8'];
  document.getElementById('viz-legend').innerHTML = result.statistics
    .map(
      (s, i) => `
    <div class="viz-legend-item">
      <div class="viz-legend-color" style="background: ${colors[i % colors.length]}"></div>
      ${escapeHtml(s.alternative_name)}
    </div>
  `
    )
    .join('');

  // Render statistics table
  document.getElementById('sim-stats').innerHTML = `
    <div class="stats">
      ${result.statistics
        .map(
          (s) => `
        <div class="stat">
          <div class="stat-value">${s.probability_best >= 0.5 ? '★ ' : ''}${escapeHtml(s.alternative_name)}</div>
          <div class="stat-label">P(best) = ${(s.probability_best * 100).toFixed(1)}%</div>
          <div class="text-faint mt-8">μ = ${s.mean.toFixed(2)} | σ = ${s.std_dev.toFixed(2)}</div>
          <div class="text-faint">95% CI: [${s.ci_95_lower.toFixed(2)}, ${s.ci_95_upper.toFixed(2)}]</div>
        </div>
      `
        )
        .join('')}
    </div>
  `;

  // Scroll to results
  document.getElementById('simulation-results').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Monte Carlo simulation — pure JS implementation.
 * Mirrors the Rust core logic. Replaced by WASM in Phase 4.
 */
function monteCarloSimulate(decision, iterations, seed) {
  let rng = mulberry32(seed);
  const nAlts = decision.alternatives.length;
  const allSamples = Array.from({ length: nAlts }, () => []);
  const winCounts = new Array(nAlts).fill(0);

  for (let i = 0; i < iterations; i++) {
    let bestIdx = 0;
    let bestValue = -Infinity;

    for (let a = 0; a < nAlts; a++) {
      const alt = decision.alternatives[a];
      const sampled = sampleAlternative(alt, rng);
      allSamples[a].push(sampled);

      if (sampled > bestValue) {
        bestValue = sampled;
        bestIdx = a;
      }
    }

    winCounts[bestIdx]++;
  }

  const distributions = decision.alternatives.map((alt, i) => ({
    alternative_name: alt.name || `Option ${i + 1}`,
    samples: allSamples[i],
    histogram: computeHistogram(allSamples[i], 20),
  }));

  const statistics = decision.alternatives.map((alt, i) => {
    const samples = allSamples[i];
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
    const sorted = [...samples].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const variance = samples.reduce((a, b) => a + (b - mean) ** 2, 0) / samples.length;
    const stdDev = Math.sqrt(variance);
    const ciLower = sorted[Math.floor(sorted.length * 0.025)];
    const ciUpper = sorted[Math.floor(sorted.length * 0.975)];

    return {
      alternative_name: alt.name || `Option ${i + 1}`,
      mean,
      median,
      std_dev: stdDev,
      ci_95_lower: ciLower,
      ci_95_upper: ciUpper,
      probability_best: winCounts[i] / iterations,
    };
  });

  return { decision_id: decision.id, iterations, distributions, statistics };
}

function sampleAlternative(alt, rng) {
  const r = rng();
  let cumulative = 0;
  for (const outcome of alt.outcomes) {
    cumulative += outcome.probability;
    if (r < cumulative) {
      return outcome.utility * alt.prior;
    }
  }
  return 0;
}

function computeHistogram(samples, numBins) {
  if (samples.length === 0) return [];
  const min = Math.min(...samples);
  const max = Math.max(...samples);
  if (max - min < 1e-10) return [{ lower: min, upper: max, count: samples.length }];

  const binWidth = (max - min) / numBins;
  const bins = Array.from({ length: numBins }, (_, i) => ({
    lower: min + i * binWidth,
    upper: min + (i + 1) * binWidth,
    count: 0,
  }));

  for (const s of samples) {
    const idx = Math.min(Math.floor((s - min) / binWidth), numBins - 1);
    bins[idx].count++;
  }

  return bins;
}

function mulberry32(seed) {
  let t = seed;
  return function () {
    t |= 0;
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// ===================================================================
// Commit Decision
// ===================================================================

function commitDecision() {
  if (!state.currentDecision) return;

  state.currentDecision.status = 'decided';
  state.decisions.push(state.currentDecision);
  saveState();

  navigate('dashboard');
}

// ===================================================================
// History
// ===================================================================

function renderHistory() {
  const list = document.getElementById('history-list');
  const sorted = [...state.decisions].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  if (sorted.length === 0) {
    list.innerHTML = emptyStateHtml('No history yet', 'Decisions you commit will appear here.');
    return;
  }

  list.innerHTML = sorted.map(decisionCardHtml).join('');
}

// ===================================================================
// Patterns
// ===================================================================

function renderPatterns() {
  const container = document.getElementById('patterns-content');

  if (state.decisions.length < 3) {
    container.innerHTML = emptyStateHtml(
      'Need more data',
      'Log at least 3 decisions to see patterns.'
    );
    return;
  }

  const totalDecided = state.decisions.filter((d) => d.status !== 'pending').length;
  const avgAlternatives =
    state.decisions.reduce((a, d) => a + d.alternatives.length, 0) / state.decisions.length;
  const observedRate =
    state.decisions.filter((d) => d.status === 'observed').length / state.decisions.length;

  container.innerHTML = `
    <div class="stats">
      <div class="stat">
        <div class="stat-value">${state.decisions.length}</div>
        <div class="stat-label">Total Decisions</div>
      </div>
      <div class="stat stat-accent">
        <div class="stat-value">${totalDecided}</div>
        <div class="stat-label">Decided</div>
      </div>
      <div class="stat">
        <div class="stat-value">${avgAlternatives.toFixed(1)}</div>
        <div class="stat-label">Avg Alternatives</div>
      </div>
      <div class="stat stat-success">
        <div class="stat-value">${(observedRate * 100).toFixed(0)}%</div>
        <div class="stat-label">Follow-through</div>
      </div>
    </div>

    <div class="card mt-24">
      <div class="card-title mb-8">Decision Timeline</div>
      <div class="text-dim" style="font: var(--body)">
        ${renderTimeline()}
      </div>
    </div>
  `;
}

function renderTimeline() {
  const sorted = [...state.decisions].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );

  return sorted
    .map((d) => {
      const date = new Date(d.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      const icon = { pending: '◌', decided: '◉', observed: '✓' }[d.status] || '◌';
      return `<div class="row gap-8 mt-8"><span class="text-faint">${date}</span> <span>${icon}</span> <span>${escapeHtml(d.title)}</span></div>`;
    })
    .join('');
}

// ===================================================================
// Inspector
// ===================================================================

function selectDecision(id) {
  const d = state.decisions.find((d) => d.id === id);
  if (!d) return;

  document.getElementById('inspector-selection').textContent = d.title;
  document.getElementById('inspector-json').textContent = JSON.stringify(d, null, 2);
}

// ===================================================================
// Utilities
// ===================================================================

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

function emptyStateHtml(title, subtitle) {
  return `
    <div class="empty-state">
      <h3>${title}</h3>
      <p>${subtitle}</p>
    </div>
  `;
}

// ===================================================================
// Boot
// ===================================================================

document.addEventListener('DOMContentLoaded', async () => {
  loadState();

  // Wire up nav
  document.querySelectorAll('.rail-item').forEach((item) => {
    item.addEventListener('click', () => navigate(item.dataset.view));
  });

  // Init WebGPU (non-blocking)
  initWebGPU().catch(() => {});

  // Initial view
  navigate('dashboard');
});
