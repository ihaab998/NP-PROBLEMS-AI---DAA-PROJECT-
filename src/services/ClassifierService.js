import { PROBLEM_TYPES } from '../utils/constants.js';

/**
 * ClassifierService - Detects the problem type and extracts parameters from raw input.
 */
export class ClassifierService {
  /**
   * Identifies the problem type based on input patterns and keywords.
   * @param {string} input 
   * @returns {object} { type, confidence, parameters }
   */
  static classify(input) {
    const text = (input || '').toLowerCase();
    let type = PROBLEM_TYPES.UNKNOWN;
    let confidence = 0;
    let parameters = {};

    // 1. N-Queens Detection
    if (/queen|n-queen|chessboard/i.test(text)) {
      type = PROBLEM_TYPES.N_QUEENS;
      confidence = 0.9;
      const nMatch = text.match(/(\d+)\s*queens?/i) || text.match(/n\s*=\s*(\d+)/i);
      parameters.n = nMatch ? parseInt(nMatch[1]) : 8;
    } 
    // 2. Sum of Subsets Detection
    else if (/subset|sum|target|array/i.test(text)) {
      type = PROBLEM_TYPES.SUM_OF_SUBSETS;
      confidence = 0.85;
      const targetMatch = text.match(/equal\s*to\s*(\d+)/i) || text.match(/target\s*(\d+)/i) || text.match(/sum\s*(\d+)/i);
      parameters.target = targetMatch ? parseInt(targetMatch[1]) : 10;
      const arrayMatch = text.match(/\[(.*?)\]/) || text.match(/numbers\s*((\d+,\s*)*\d+)/i);
      parameters.numbers = arrayMatch ? arrayMatch[1].split(/[,\s]+/).map(n => parseInt(n)).filter(n => !isNaN(n)) : [1, 2, 5, 10];
    }
    // 3. TSP Detection
    else if (/route|cities?|tsp|traveling salesman|visiting/i.test(text)) {
      type = PROBLEM_TYPES.TSP;
      confidence = 0.9;
      const cityMatch = text.match(/(\d+)\s*cities/i);
      parameters.cities = cityMatch ? parseInt(cityMatch[1]) : 5;
    }
    // 4. Knapsack Detection
    else if (/knapsack|bag|capacity|maximize value|weight/i.test(text)) {
      type = PROBLEM_TYPES.KNAPSACK;
      confidence = 0.9;
      const capMatch = text.match(/capacity\s*(\d+)/i) || text.match(/bag\s*of\s*(\d+)/i);
      parameters.capacity = capMatch ? parseInt(capMatch[1]) : 50;
    }
    // 5. P vs NP Detection
    else if (/p vs np|np-complete|polynomial/i.test(text)) {
      type = PROBLEM_TYPES.P_VS_NP;
      confidence = 1.0;
    }

    return { type, confidence, parameters };
  }

  /**
   * Validates extracted parameters for a specific problem type.
   * @param {string} type 
   * @param {object} params 
   * @returns {object} { isValid, errors }
   */
  static validate(type, params) {
    const errors = [];
    
    if (type === PROBLEM_TYPES.N_QUEENS) {
      if (params.n <= 0) errors.push('N must be greater than 0');
      if (params.n > 20) errors.push('N is too large for real-time solving (max 20)');
    } else if (type === PROBLEM_TYPES.SUM_OF_SUBSETS) {
      if (!params.numbers || params.numbers.length === 0) errors.push('Number array cannot be empty');
      if (params.target < 0) errors.push('Target sum must be non-negative');
    } else if (type === PROBLEM_TYPES.TSP) {
      if (params.cities < 2) errors.push('At least 2 cities are required');
    } else if (type === PROBLEM_TYPES.KNAPSACK) {
      if (params.capacity <= 0) errors.push('Capacity must be greater than 0');
    }

    return { isValid: errors.length === 0, errors };
  }
}
