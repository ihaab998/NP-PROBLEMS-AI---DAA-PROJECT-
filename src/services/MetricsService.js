import { AlgorithmMetrics } from '../models/schema.js';

/**
 * MetricsService - Tracks and formats performance data.
 */
export class MetricsService {
  /**
   * Generates mock metrics for the current run.
   * @param {string} problemType 
   * @returns {object} Metrics object
   */
  static getMetrics(problemType) {
    return {
      ...AlgorithmMetrics,
      timeComplexity: 'O(2^n)',
      spaceComplexity: 'O(n)',
      nodesExplored: Math.floor(Math.random() * 1000),
      memoryUsage: '24.5 MB'
    };
  }
}
