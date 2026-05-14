import { SolverState, SolverResult } from '../models/schema.js';
import { NQueensSolver } from './solvers/NQueensSolver.js';
import { SumOfSubsetsSolver } from './solvers/SumOfSubsetsSolver.js';
import { TSPSolver } from './solvers/TSPSolver.js';
import { TSPSolverApprox } from './solvers/TSPSolverApprox.js';
import { KnapsackSolverBB } from './solvers/KnapsackSolverBB.js';
import { KnapsackSolverApprox } from './solvers/KnapsackSolverApprox.js';
import { ComparisonService } from './ComparisonService.js';
import { PROBLEM_TYPES } from '../utils/constants.js';

/**
 * SolverService - Orchestrates the execution of selected algorithms.
 */
export class SolverService {
  constructor() {
    this.nQueensSolver = new NQueensSolver();
    this.sumOfSubsetsSolver = new SumOfSubsetsSolver();
    this.tspSolver = new TSPSolver();
    this.tspSolverApprox = new TSPSolverApprox();
    this.knapsackSolver = new KnapsackSolverBB();
    this.knapsackSolverApprox = new KnapsackSolverApprox();
  }

  /**
   * Executes the appropriate solver based on problem type and strategy.
   * @param {string} problemType 
   * @param {object} config { parameters, mode, strategy }
   * @returns {Promise<object>} Result object
   */
  async solve(problemType, config) {
    const { parameters, mode = 'first', strategy = 'exact' } = config;
    let exactResult = null;
    let approxResult = null;

    console.log(`Executing solver for ${problemType} with strategy ${strategy}...`);

    // Helper to run exact solver
    const runExact = async () => {
      if (problemType === PROBLEM_TYPES.N_QUEENS) return await this.nQueensSolver.solveNQueens(parameters.n || 8, mode);
      if (problemType === PROBLEM_TYPES.SUM_OF_SUBSETS) return await this.sumOfSubsetsSolver.solveSumOfSubsets(parameters.numbers || [], parameters.target || 0, mode);
      if (problemType === PROBLEM_TYPES.TSP) return await this.tspSolver.solveTSP(parameters.matrix || []);
      if (problemType === PROBLEM_TYPES.KNAPSACK) return await this.knapsackSolver.solveKnapsack(parameters.items || [], parameters.capacity || 50);
      return null;
    };

    // Helper to run approx solver
    const runApprox = async () => {
      if (problemType === PROBLEM_TYPES.TSP) return await this.tspSolverApprox.solve(parameters.matrix || [], 'nearest_neighbor');
      if (problemType === PROBLEM_TYPES.KNAPSACK) return await this.knapsackSolverApprox.solve(parameters.items || [], parameters.capacity || 50, 'ratio');
      return null;
    };

    if (strategy === 'exact') {
      return await runExact();
    } else if (strategy === 'fast') {
      return await runApprox();
    } else if (strategy === 'balanced') {
      // Run approx first for immediate feedback
      approxResult = await runApprox();
      // Run exact in background (or sequence for now)
      exactResult = await runExact();
      
      const comparison = ComparisonService.compare(exactResult, approxResult);
      return {
        ...exactResult,
        comparison,
        approxResult
      };
    }

    return null;
  }
}
