export const PROBLEM_TYPES = {
  N_QUEENS: 'N-Queens',
  SUM_OF_SUBSETS: 'Sum of Subsets',
  TSP: 'TSP',
  KNAPSACK: '0/1 Knapsack',
  P_VS_NP: 'P vs NP',
  UNKNOWN: 'Unknown'
};

export const ALGORITHM_TYPES = {
  BACKTRACKING: 'Backtracking',
  BRANCH_AND_BOUND: 'Branch & Bound',
  DYNAMIC_PROGRAMMING: 'Dynamic Programming',
  GREEDY: 'Greedy',
  APPROXIMATION: 'Approximation/Heuristic',
  EXACT_OPTIMAL: 'Exact Optimal'
};

export const COMPLEXITY_CLASSES = {
  P: 'P',
  NP: 'NP',
  NP_HARD: 'NP-Hard',
  NP_COMPLETE: 'NP-Complete'
};

export const PROBLEM_METADATA = {
  [PROBLEM_TYPES.N_QUEENS]: {
    class: COMPLEXITY_CLASSES.NP_COMPLETE,
    baseComplexity: 'O(N!)',
    description: 'Place N queens on an N×N board such that no two queens threaten each other.'
  },
  [PROBLEM_TYPES.SUM_OF_SUBSETS]: {
    class: COMPLEXITY_CLASSES.NP_COMPLETE,
    baseComplexity: 'O(2^N)',
    description: 'Find a subset of numbers that sums to a target value.'
  },
  [PROBLEM_TYPES.TSP]: {
    class: COMPLEXITY_CLASSES.NP_HARD,
    baseComplexity: 'O(N!)',
    description: 'Find the shortest possible route that visits every city exactly once.'
  },
  [PROBLEM_TYPES.KNAPSACK]: {
    class: COMPLEXITY_CLASSES.NP_COMPLETE,
    baseComplexity: 'O(2^N)',
    description: 'Select items with given weights and values to maximize value within a capacity.'
  },
  [PROBLEM_TYPES.P_VS_NP]: {
    class: 'Theoretical',
    baseComplexity: 'Unknown',
    description: 'Determine if every problem whose solution can be quickly verified can also be quickly solved.'
  }
};
