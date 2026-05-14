import { PROBLEM_TYPES, PROBLEM_METADATA } from '../utils/constants.js';

export class ComplexityAnalyzer {
  /**
   * Analyzes the problem complexity based on type and parameters.
   * @param {string} type 
   * @param {object} params 
   * @returns {object} Complexity analysis result
   */
  static analyze(type, params) {
    const metadata = PROBLEM_METADATA[type] || { class: 'Unknown', baseComplexity: 'Unknown' };
    let searchSpace = 0;
    let scalability = 'High';

    switch (type) {
      case PROBLEM_TYPES.N_QUEENS:
        const n = params.n || 8;
        searchSpace = Math.pow(n, n); // Naive search space
        scalability = n > 15 ? 'Low' : n > 12 ? 'Medium' : 'High';
        break;

      case PROBLEM_TYPES.SUM_OF_SUBSETS:
        const count = (params.numbers || []).length || 4;
        searchSpace = Math.pow(2, count);
        scalability = count > 30 ? 'Low' : count > 20 ? 'Medium' : 'High';
        break;

      case PROBLEM_TYPES.TSP:
        const cities = params.cities || 5;
        searchSpace = this.factorial(cities - 1) / 2;
        scalability = cities > 15 ? 'Low' : cities > 10 ? 'Medium' : 'High';
        break;

      case PROBLEM_TYPES.KNAPSACK:
        const items = (params.items || []).length || 10;
        searchSpace = Math.pow(2, items);
        scalability = items > 30 ? 'Low' : items > 20 ? 'Medium' : 'High';
        break;

      default:
        searchSpace = 0;
        scalability = 'Unknown';
    }

    return {
      class: metadata.class,
      searchSpace: searchSpace.toLocaleString(),
      estimatedComplexity: metadata.baseComplexity,
      scalability
    };
  }

  static factorial(n) {
    if (n <= 1) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  }
}
