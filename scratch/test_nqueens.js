import { NQueensSolver } from '../src/services/solvers/NQueensSolver.js';

const solver = new NQueensSolver();
solver.solveNQueens(4, 'all').then(result => {
  console.log('N-Queens (N=4) Result:', result.stats.solutionCount);
  console.log('Solutions:', result.solutions);
});
