/**
 * @typedef {'N-Queens' | 'Sum of Subsets' | 'TSP' | '0/1 Knapsack' | 'P vs NP' | 'Unknown'} ProblemType
 */

/**
 * @typedef {'Idle' | 'Solving' | 'Completed' | 'Failed'} SolverStatus
 */

export const ProblemState = {
  type: 'Unknown',
  rawInput: '',
  parameters: {},
  confidence: 0,
  complexity: {
    class: '',
    searchSpace: 0,
    estimatedComplexity: '',
    scalability: 'Unknown'
  },
  isValid: false
};

export const RecommendationState = {
  primary: '',
  alternatives: [],
  rationale: '',
  difficulty: 'Low'
};

export const ValidationState = {
  isValid: true,
  errors: [],
  warnings: []
};

export const SolverState = {
  status: 'Idle',
  progress: 0,
  startTime: null,
  endTime: null
};

export const SolverResult = {
  solution: null,
  executionTime: 0,
  steps: [],
  logs: []
};

export const AlgorithmMetrics = {
  predictedComplexity: '',
  searchSpaceSize: '0',
  nodesExplored: 0,
  nodesPruned: 0,
  maxDepth: 0,
  memoryUsage: '0MB',
  solutionCount: 0
};

export const ExecutionState = {
  isRunning: false,
  isPaused: false,
  currentDepth: 0,
  activeNode: null,
  mode: 'first' // 'first' | 'all'
};

export const TraceState = {
  events: [],
  timeline: [],
  snapshots: []
};

export const VisualizationState = {
  treeData: {
    nodes: [],
    edges: []
  },
  activePath: [],
  solutionHighlights: []
};

export const BranchBoundState = {
  incumbent: null,
  currentBound: Infinity,
  frontierSize: 0,
  bestCost: Infinity,
  bestValue: -Infinity
};

export const OptimizationState = {
  isOptimal: false,
  boundHistory: [],
  incumbentHistory: []
};

export const HeuristicState = {
  currentLowerBound: 0,
  currentUpperBound: Infinity,
  pruningEfficiency: 0
};

export const ApproximationState = {
  ratio: 1.0, // approx / optimal
  quality: 100, // percentage
  confidence: 1.0,
  isGuaranteed: false
};

export const ComparisonState = {
  exactResult: null,
  approxResult: null,
  speedup: 1.0,
  optimalityGap: 0,
  isBalanced: true
};

export const HybridState = {
  strategy: 'Exact', // 'Exact' | 'Fast' | 'Balanced'
  reason: '',
  activeSolvers: []
};
