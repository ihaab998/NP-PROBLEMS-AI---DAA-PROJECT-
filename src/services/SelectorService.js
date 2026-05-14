import { PROBLEM_TYPES, ALGORITHM_TYPES } from '../utils/constants.js';
import { ComplexityAnalyzer } from './ComplexityAnalyzer.js';

/**
 * SelectorService - Recommends the best algorithm based on problem type and size.
 */
export class SelectorService {
  /**
   * Selects the most appropriate algorithm based on problem and constraints.
   * @param {string} type 
   * @param {object} params 
   * @param {string} preference 'exact' | 'speed' | 'balanced'
   * @returns {object} { primary, alternatives, rationale }
   */
  static selectAlgorithm(type, params, preference = 'exact') {
    let primary = ALGORITHM_TYPES.BACKTRACKING;
    let alternatives = [];
    let rationale = '';

    const complexity = ComplexityAnalyzer.analyze(type, params);

    // Adaptive Strategy Selection
    if (type === PROBLEM_TYPES.TSP || type === PROBLEM_TYPES.KNAPSACK) {
      if (preference === 'speed' || (preference === 'balanced' && complexity.searchSpace > 1000000)) {
        primary = ALGORITHM_TYPES.APPROXIMATION;
        rationale = `High search space detected. Prioritizing near-instant approximation for responsiveness.`;
        alternatives = [ALGORITHM_TYPES.BRANCH_AND_BOUND];
      } else {
        primary = ALGORITHM_TYPES.BRANCH_AND_BOUND;
        rationale = `Optimization problem detected. Branch & Bound provides exact optimal solutions using bound-based pruning.`;
        alternatives = [ALGORITHM_TYPES.APPROXIMATION];
      }
    } else if (type === PROBLEM_TYPES.N_QUEENS || type === PROBLEM_TYPES.SUM_OF_SUBSETS) {
      primary = ALGORITHM_TYPES.BACKTRACKING;
      rationale = `Classic constraint satisfaction problem. Backtracking with pruning is the standard approach for exhaustive search.`;
    } else {
      primary = 'General Search';
      rationale = 'Problem type not fully supported for automatic selection.';
    }

    return { primary, alternatives, rationale };
  }
}
