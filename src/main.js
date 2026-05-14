import { createIcons, BrainCircuit, Play, Pause, Settings, Terminal, Activity, LayoutDashboard, Database, Cpu, Clock, Layers, AlertCircle, CheckCircle2, Search, Info, Loader2, SkipBack, SkipForward, Zap, ArrowLeftRight, Eye, PlayCircle, Trash2 } from 'lucide';
import { SolverService } from './services/SolverService.js';
import { MetricsService } from './services/MetricsService.js';
import { ClassifierService } from './services/ClassifierService.js';
import { SelectorService } from './services/SelectorService.js';
import { ComplexityAnalyzer } from './services/ComplexityAnalyzer.js';
import { PROBLEM_TYPES, ALGORITHM_TYPES } from './utils/constants.js';

// Visualization Imports
import { VisualizationEngine } from './services/VisualizationEngine.js';
import { TreeVisualizer } from './services/visualizers/TreeVisualizer.js';
import { NQueensVisualizer } from './services/visualizers/NQueensVisualizer.js';
import { TSPGraphVisualizer } from './services/visualizers/TSPGraphVisualizer.js';
import { KnapsackVisualizer } from './services/visualizers/KnapsackVisualizer.js';
import { SumOfSubsetsVisualizer } from './services/visualizers/SumOfSubsetsVisualizer.js';

// Initialize Services
const solver = new SolverService();
const viz = new VisualizationEngine('viz-container');

// Register Visualizers
viz.registerVisualizer(PROBLEM_TYPES.N_QUEENS, new NQueensVisualizer());
viz.registerVisualizer(PROBLEM_TYPES.TSP, new TSPGraphVisualizer());
viz.registerVisualizer(PROBLEM_TYPES.KNAPSACK, new KnapsackVisualizer());
viz.registerVisualizer(PROBLEM_TYPES.SUM_OF_SUBSETS, new SumOfSubsetsVisualizer());
viz.registerVisualizer('TREE', new TreeVisualizer());

window.viz = viz;

// State
let appState = {
  problem: {
    type: PROBLEM_TYPES.N_QUEENS,
    parameters: { n: 8 },
    confidence: 0,
    complexity: {}
  },
  recommendation: {
    primary: '',
    alternatives: [],
    rationale: ''
  },
  execution: {
    mode: 'first',
    strategy: 'exact',
    isRunning: false
  }
};

const problemConfigs = [
  { id: PROBLEM_TYPES.N_QUEENS, icon: 'Layers' },
  { id: PROBLEM_TYPES.SUM_OF_SUBSETS, icon: 'Database' },
  { id: PROBLEM_TYPES.TSP, icon: 'Activity' },
  { id: PROBLEM_TYPES.KNAPSACK, icon: 'Database' },
  { id: PROBLEM_TYPES.P_VS_NP, icon: 'Cpu' }
];

// UI Elements
const problemList = document.getElementById('problem-list');
const solveBtn = document.getElementById('solve-btn');
const classifyBtn = document.getElementById('classify-btn');
const nlpInput = document.getElementById('nlp-input');
const detectionStatus = document.getElementById('detection-status');
const logsContainer = document.getElementById('logs-container');
const metricsContainer = document.getElementById('metrics-container');
const inputContainer = document.getElementById('input-container');
const validationErrors = document.getElementById('validation-errors');

// Initialize Icons
function initIcons() {
  createIcons({
    icons: {
      BrainCircuit, Play, Pause, Settings, Terminal, Activity, LayoutDashboard,
      Database, Cpu, Clock, Layers, AlertCircle, CheckCircle2, Search, Info,
      Loader2, SkipBack, SkipForward, Zap, ArrowLeftRight, Eye, PlayCircle, Trash2
    }
  });
}

// Render Problem List
function renderProblems() {
  problemList.innerHTML = problemConfigs.map(p =>
    `<button class="problem-btn ${appState.problem.type === p.id ? 'active' : ''}" 
         onclick="window.setProblem('${p.id}')">
      <i data-lucide="${p.icon.toLowerCase()}"></i>
      <span>${p.id}</span>
    </button>`
  ).join('');
  initIcons();
}

// Global Problem Setter
window.setProblem = (id) => {
  appState.problem.type = id;
  // Set default parameters for selected type if not present
  if (id === PROBLEM_TYPES.N_QUEENS) {
    appState.problem.parameters = { n: 8 };
  } else if (id === PROBLEM_TYPES.SUM_OF_SUBSETS) {
    appState.problem.parameters = { numbers: [1, 2, 5, 10], target: 10 };
  } else if (id === PROBLEM_TYPES.TSP) {
    appState.problem.parameters = { 
      cities: 4, 
      matrix: [
        [0, 10, 15, 20],
        [10, 0, 35, 25],
        [15, 35, 0, 30],
        [20, 25, 30, 0]
      ] 
    };
  } else if (id === PROBLEM_TYPES.KNAPSACK) {
    appState.problem.parameters = { 
      capacity: 50, 
      items: [
        { weight: 10, value: 60 },
        { weight: 20, value: 100 },
        { weight: 30, value: 120 }
      ] 
    };
  }

  renderProblems();
  renderInputPanel();
  renderCustomEditors();
  addLog(`Switched problem context to: ${id}`);
};

// Render Input Panel (Dynamic Forms)
function renderInputPanel() {
  const type = appState.problem.type;
  let html = `<div class="space-y-4">`;

  if (type === PROBLEM_TYPES.N_QUEENS) {
    html += `
      <div>
        <label class="block text-xs text-muted uppercase mb-1">Board Size (N)</label>
        <input type="number" value="${appState.problem.parameters.n || 8}" 
               onchange="window.updateParam('n', parseInt(this.value))"
               class="bg-zinc-900 border border-zinc-800 rounded px-3 py-2 w-full text-sm outline-none focus:border-indigo-500">
      </div>
    `;
  } else if (type === PROBLEM_TYPES.SUM_OF_SUBSETS) {
    html += `
      <div>
        <label class="block text-xs text-muted uppercase mb-1">Numbers (comma separated)</label>
        <input type="text" value="${(appState.problem.parameters.numbers || []).join(', ')}" 
               onchange="window.updateParam('numbers', this.value.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n)))"
               class="bg-zinc-900 border border-zinc-800 rounded px-3 py-2 w-full text-sm outline-none focus:border-indigo-500">
      </div>
      <div>
        <label class="block text-xs text-muted uppercase mb-1">Target Sum</label>
        <input type="number" value="${appState.problem.parameters.target || 0}" 
               onchange="window.updateParam('target', parseInt(this.value))"
               class="bg-zinc-900 border border-zinc-800 rounded px-3 py-2 w-full text-sm outline-none focus:border-indigo-500">
      </div>
    `;
  } else if (type === PROBLEM_TYPES.TSP) {
    html += `
      <div>
        <label class="block text-xs text-muted uppercase mb-1">Number of Cities</label>
        <input type="number" value="${appState.problem.parameters.cities || 4}" 
               onchange="window.updateParam('cities', parseInt(this.value))"
               class="bg-zinc-900 border border-zinc-800 rounded px-3 py-2 w-full text-sm outline-none focus:border-indigo-500">
      </div>
    `;
  } else if (type === PROBLEM_TYPES.KNAPSACK) {
    html += `
      <div>
        <label class="block text-xs text-muted uppercase mb-1">Bag Capacity</label>
        <input type="number" value="${appState.problem.parameters.capacity || 50}" 
               onchange="window.updateParam('capacity', parseInt(this.value))"
               class="bg-zinc-900 border border-zinc-800 rounded px-3 py-2 w-full text-sm outline-none focus:border-indigo-500">
      </div>
    `;
  } else {
    html += `<p class="text-xs text-muted italic">No specific configuration needed for this type.</p>`;
  }

  html += `</div>`;
  inputContainer.innerHTML = html;
}

// Global Parameter Updater
window.updateParam = (key, value) => {
  appState.problem.parameters[key] = value;
  addLog(`Updated parameter ${key}: ${value}`);
  
  // For TSP, if city count changes, we need to regenerate the matrix
  if (appState.problem.type === PROBLEM_TYPES.TSP && key === 'cities') {
    const n = value;
    const oldMatrix = appState.problem.parameters.matrix;
    const newMatrix = Array.from({ length: n }, (_, i) => 
      Array.from({ length: n }, (_, j) => {
        if (i === j) return 0;
        if (oldMatrix && oldMatrix[i] && oldMatrix[i][j] !== undefined) return oldMatrix[i][j];
        return Math.floor(Math.random() * 50) + 10;
      })
    );
    appState.problem.parameters.matrix = newMatrix;
    renderCustomEditors();
  }

  validateCurrentState();
};

// Global Solve Mode Setter
window.setSolveMode = (mode) => {
  appState.execution.mode = mode;
  document.getElementById('mode-first').classList.toggle('active', mode === 'first');
  document.getElementById('mode-all').classList.toggle('active', mode === 'all');
  addLog(`Switched solve mode to: ${mode}`);
};

// Validation Logic
function validateCurrentState() {
  const validation = ClassifierService.validate(appState.problem.type, appState.problem.parameters);
  if (!validation.isValid) {
    validationErrors.innerHTML = validation.errors.map(err => `
      <div class="flex items-center gap-2 text-red-400 text-xs bg-red-400/10 p-2 rounded border border-red-400/20 mb-2">
        <i data-lucide="alert-circle" class="w-3 h-3"></i>
        <span>${err}</span>
      </div>
    `).join('');
    validationErrors.classList.remove('hidden');
    solveBtn.disabled = true;
  } else {
    validationErrors.innerHTML = '';
    validationErrors.classList.add('hidden');
    solveBtn.disabled = false;
  }
  initIcons();
}

// Classification from NLP Input
function handleClassification() {
  const input = nlpInput.value;
  if (!input) return;

  const result = ClassifierService.classify(input);
  if (result.type !== PROBLEM_TYPES.UNKNOWN) {
    // We use setProblem to ensure all defaults (like matrices) are populated
    window.setProblem(result.type);
    
    // Then override with specifically extracted parameters
    Object.assign(appState.problem.parameters, result.parameters);
    appState.problem.confidence = result.confidence;

    detectionStatus.innerHTML = `Detected: <span class="text-indigo-400 font-medium">${result.type}</span> (${Math.round(result.confidence * 100)}% confidence)`;
    
    renderInputPanel();
    renderCustomEditors();
    addLog(`Intelligence Engine: Detected ${result.type} with ${Math.round(result.confidence * 100)}% confidence.`, 'success');
    validateCurrentState();
  } else {
    detectionStatus.innerText = 'Could not determine problem type. Please try again.';
    addLog(`Intelligence Engine: Could not classify input.`, 'error');
  }
}

// Logging Utility
function addLog(message, type = 'info') {
  const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const color = type === 'error' ? '#f87171' : type === 'success' ? '#22c55e' : '#a1a1aa';
  const log = document.createElement('div');
  log.className = 'log-entry';
  log.style.cssText = 'padding:2px 0;border-bottom:1px solid #18181b;display:flex;gap:8px;align-items:baseline';
  log.innerHTML = `
    <span style="color:#3f3f46;font-size:9px;white-space:nowrap;font-family:\'Fira Code\',monospace">[${time}]</span>
    <span style="color:${color};font-size:10px;word-break:break-word">${message}</span>
  `;
  logsContainer.prepend(log);
}

// Render Specialized Editors (Matrix, Item Table)
function renderCustomEditors() {
  const customPanel = document.getElementById('custom-input-panel');
  const type = appState.problem.type;

  if (type === PROBLEM_TYPES.TSP) {
    const n = appState.problem.parameters.cities;
    const matrix = appState.problem.parameters.matrix;
    let html = `
      <div class="card bg-zinc-900/50 border-indigo-500/20">
        <h4 class="text-xs font-bold text-indigo-400 mb-2 uppercase">Distance Matrix</h4>
        <div class="overflow-x-auto">
          <table class="w-full text-[10px] text-center border-collapse">
            <thead>
              <tr>
                <th class="p-1 border border-zinc-800"></th>
                ${Array.from({length: n}).map((_, i) => `<th class="p-1 border border-zinc-800 text-muted">${i}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${matrix.map((row, i) => `
                <tr>
                  <th class="p-1 border border-zinc-800 text-muted">${i}</th>
                  ${row.map((val, j) => `
                    <td class="p-0 border border-zinc-800">
                      <input type="number" value="${val}" 
                             onchange="window.updateMatrix(${i}, ${j}, this.value)"
                             class="w-12 bg-transparent text-center py-1 outline-none focus:bg-indigo-500/10">
                    </td>
                  `).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    customPanel.innerHTML = html;
    customPanel.classList.remove('hidden');
  } else if (type === PROBLEM_TYPES.KNAPSACK) {
    const items = appState.problem.parameters.items;
    let html = `
      <div class="card bg-zinc-900/50 border-indigo-500/20">
        <div class="flex justify-between items-center mb-2">
          <h4 class="text-xs font-bold text-indigo-400 uppercase">Item Set</h4>
          <button onclick="window.addKnapsackItem()" class="text-[10px] text-indigo-400 hover:underline">+ Add Item</button>
        </div>
        <div class="space-y-2">
          ${items.map((item, idx) => `
            <div class="flex gap-2 items-center">
              <span class="text-[10px] text-muted w-4">#${idx}</span>
              <input type="number" placeholder="W" value="${item.weight}" 
                     onchange="window.updateKnapsackItem(${idx}, 'weight', this.value)"
                     class="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 w-full text-xs outline-none focus:border-indigo-500">
              <input type="number" placeholder="V" value="${item.value}" 
                     onchange="window.updateKnapsackItem(${idx}, 'value', this.value)"
                     class="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 w-full text-xs outline-none focus:border-indigo-500">
              <button onclick="window.removeKnapsackItem(${idx})" class="text-red-400 hover:text-red-300">
                <i data-lucide="trash-2" class="w-3 h-3"></i>
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    customPanel.innerHTML = html;
    customPanel.classList.remove('hidden');
    initIcons();
  } else {
    customPanel.classList.add('hidden');
  }
}

// Global Custom Updaters
window.updateMatrix = (i, j, val) => {
  appState.problem.parameters.matrix[i][j] = parseInt(val);
  appState.problem.parameters.matrix[j][i] = parseInt(val); // Symmetric
  renderCustomEditors();
};

window.addKnapsackItem = () => {
  appState.problem.parameters.items.push({ weight: 10, value: 50 });
  renderCustomEditors();
};

window.updateKnapsackItem = (idx, key, val) => {
  appState.problem.parameters.items[idx][key] = parseInt(val);
};

window.removeKnapsackItem = (idx) => {
  appState.problem.parameters.items.splice(idx, 1);
  renderCustomEditors();
};

// Global Strategy Setter
window.setStrategy = (strat) => {
  appState.execution.strategy = strat;
  ['exact', 'fast', 'balanced'].forEach(s => {
    document.getElementById(`strat-${s}`).classList.toggle('active', s === strat);
  });
  addLog(`Switched solving strategy to: ${strat}`);
  
  // Update recommendation based on new preference
  const rec = SelectorService.selectAlgorithm(appState.problem.type, appState.problem.parameters, strat);
  appState.recommendation = rec;
  renderMetrics();
};

window.togglePlayback = () => {
  if (viz.timeline.isPlaying) {
    viz.timeline.pause();
  } else {
    viz.timeline.play();
  }
  const btn = document.getElementById('play-pause-btn');
  btn.innerHTML = viz.timeline.isPlaying
    ? `<i data-lucide="pause"></i>`
    : `<i data-lucide="play"></i>`;
  initIcons();
};

// Intelligence & Solver Execution Flow
async function runSolver() {
  solveBtn.disabled = true;
  solveBtn.innerHTML = `<i data-lucide="loader2" class="animate-spin"></i> Solving...`;
  initIcons();

  addLog(`Starting intelligence phase for ${appState.problem.type}...`);
  
  // 1. Intelligence Phase
  const complexity = ComplexityAnalyzer.analyze(appState.problem.type, appState.problem.parameters);
  appState.problem.complexity = complexity;
  
  const recommendation = SelectorService.selectAlgorithm(
    appState.problem.type, 
    appState.problem.parameters, 
    appState.execution.strategy
  );
  appState.recommendation = recommendation;

  addLog(`Intelligence phase complete. Using ${recommendation.primary} (${appState.execution.strategy} mode).`, 'success');

  // 2. Solver Phase
  addLog(`Initializing ${recommendation.primary} engine...`);
  try {
    const result = await solver.solve(appState.problem.type, {
      parameters: appState.problem.parameters,
      mode: appState.execution.mode,
      strategy: appState.execution.strategy
    });

    addLog(`Solver completed in ${(result.executionTime || 0).toFixed(2)}ms.`, 'success');
    
    // 3. Visualization Phase — hide placeholder, show playback dock, set badge
    const placeholder = document.getElementById('viz-placeholder');
    if (placeholder) placeholder.style.display = 'none';
    document.getElementById('playback-bar').classList.remove('hidden');
    const badge = document.getElementById('viz-badge');
    if (badge) { badge.textContent = appState.problem.type; }
    viz.setTrace(appState.problem.type, result.trace);
    
    if (result.solution || result.approxResult) {
      addLog(`Solution found! Score: ${result.score}`, 'success');
    } else {
      addLog(`No valid solution found within constraints.`, 'error');
    }

    renderMetrics(result.stats, result.score);
    // renderVisualization(result); // Replaced by viz engine
    
    if (result.comparison) {
      renderComparison(result.comparison);
    } else {
      document.getElementById('comparison-panel').classList.add('hidden');
    }
  } catch (error) {
    addLog(`Solver Error: ${error.message}`, 'error');
    console.error(error);
  } finally {
    solveBtn.disabled = false;
    solveBtn.innerHTML = `<i data-lucide="play"></i> Execute Solver`;
    initIcons();
  }
}

// Render Comparison Panel
function renderComparison(comparison) {
  const panel = document.getElementById('comparison-panel');
  const container = document.getElementById('comparison-container');
  
  panel.classList.remove('hidden');
  
  container.innerHTML = `
    <div class="space-y-3">
      <div class="flex justify-between items-center text-[11px]">
        <span class="text-muted">Optimality Gap</span>
        <span class="font-bold ${comparison.optimalityGap === 0 ? 'text-green-400' : 'text-amber-400'}">
          ${comparison.optimalityGap.toFixed(2)}%
        </span>
      </div>
      <div class="w-full bg-zinc-800 rounded-full h-1">
        <div class="bg-indigo-500 h-1 rounded-full" style="width: ${Math.max(0, 100 - comparison.optimalityGap)}%"></div>
      </div>
      
      <div class="grid grid-cols-2 gap-4 mt-2">
        <div class="p-2 bg-black/30 rounded border border-zinc-800">
          <div class="text-[9px] text-muted uppercase">Speedup</div>
          <div class="text-xs font-bold text-indigo-400">${comparison.speedup.toFixed(1)}x Faster</div>
        </div>
        <div class="p-2 bg-black/30 rounded border border-zinc-800">
          <div class="text-[9px] text-muted uppercase">Efficiency Score</div>
          <div class="text-xs font-bold text-green-400">
            ${Math.round(100 - comparison.optimalityGap)}/100
          </div>
        </div>
      </div>
      
      <div class="text-[10px] text-muted italic mt-2">
        Approx: ${comparison.approxScore} vs Exact: ${comparison.exactScore}
      </div>
    </div>
  `;
}

// Render Metrics & Insights
function renderMetrics(stats = null, bestScore = null) {
  const comp = appState.problem.complexity;
  const rec = appState.recommendation;
  const isOpt = [PROBLEM_TYPES.TSP, PROBLEM_TYPES.KNAPSACK].includes(appState.problem.type);

  const metric = (label, value, color = '') => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #27272a">
      <span style="font-size:10px;color:#71717a;text-transform:uppercase;letter-spacing:0.5px">${label}</span>
      <span style="font-size:13px;font-weight:700;${color ? 'color:'+color : ''}">${value}</span>
    </div>`;

  const nodesVal = stats ? (stats.nodesExplored || 'N/A') : (comp.searchSpace || '—');
  const prunedVal = stats ? (stats.nodesPruned || '0') + ' pruned' : '—';
  const scoreLabel = isOpt ? 'Best Score' : 'Solutions';
  const scoreVal = isOpt ? (bestScore ?? '—') : (stats ? stats.solutionCount : '—');
  const depthLabel = stats && stats.isApproximate ? 'Mode' : (isOpt ? 'Max Queue' : 'Max Depth');
  const depthVal = stats ? (stats.isApproximate ? 'HEURISTIC' : (isOpt ? stats.maxQueueSize : stats.maxDepth)) : '—';

  metricsContainer.innerHTML = `
    <div>
      ${metric('Nodes Explored', nodesVal, '#818cf8')}
      ${metric('Efficiency', prunedVal, '#f87171')}
      ${metric(scoreLabel, scoreVal, '#22c55e')}
      ${metric(depthLabel, depthVal, '')}
    </div>
    <div style="margin-top:10px;padding:10px;background:rgba(99,102,241,0.05);border:1px solid rgba(99,102,241,0.15);border-radius:8px">
      <div style="font-size:10px;color:#818cf8;font-weight:600;margin-bottom:4px">
        <i data-lucide="info" style="width:12px;height:12px;display:inline-block;vertical-align:middle;margin-right:4px"></i>
        Strategy: ${rec.primary || 'N/A'}
      </div>
      <div style="font-size:11px;color:#a1a1aa;font-style:italic;line-height:1.4">${rec.rationale || ''}</div>
    </div>
  `;
  initIcons();
}

// Event Listeners
solveBtn.addEventListener('click', runSolver);
classifyBtn.addEventListener('click', handleClassification);
nlpInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.ctrlKey) handleClassification();
});

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderProblems();
  renderInputPanel();
  addLog('Antigravity System Online. Ready for NP exploration.');
  initIcons();
});
