import { TraceManager } from './TraceManager.js';

export class ApproximationEngine {
  constructor() {
    this.traceManager = new TraceManager();
  }

  /**
   * Abstract solve method.
   */
  async solve(problemData) {
    throw new Error('solve() must be implemented by subclass');
  }

  /**
   * Calculates the approximation ratio (Heuristic / Optimal).
   * Note: For minimization, ratio >= 1. For maximization, ratio <= 1.
   */
  calculateRatio(heuristicScore, optimalScore) {
    if (!optimalScore || optimalScore === 0) return 1.0;
    return heuristicScore / optimalScore;
  }

  /**
   * Estimates the quality of the solution (0-100%).
   */
  estimateQuality(heuristicScore, bound) {
    if (!bound || bound === 0) return 100;
    // Lower bound for minimization, Upper bound for maximization
    const gap = Math.abs(heuristicScore - bound) / Math.max(heuristicScore, bound);
    return Math.max(0, 100 * (1 - gap));
  }

  /**
   * Benchmarks the runtime difference.
   */
  calculateSpeedup(exactTime, approxTime) {
    if (approxTime === 0) return exactTime;
    return exactTime / approxTime;
  }

  createResult(solution, score, executionTime, stats = {}) {
    return {
      solution,
      score,
      executionTime,
      stats: {
        ...stats,
        isApproximate: true
      },
      trace: this.traceManager.getTrace()
    };
  }
}
