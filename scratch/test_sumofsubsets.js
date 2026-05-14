import { SumOfSubsetsSolver } from '../src/services/solvers/SumOfSubsetsSolver.js';

const solver = new SumOfSubsetsSolver();
solver.solveSumOfSubsets([10, 5, 5, 5], 25, 'all').then(result => {
  console.log('Sum of Subsets Result:', result.stats.solutionCount);
  console.log('Solutions:', result.solutions);
});
