import { TSPSolver } from '../src/services/solvers/TSPSolver.js';

const solver = new TSPSolver();
const matrix = [
  [0, 10, 15, 20],
  [10, 0, 35, 25],
  [15, 35, 0, 30],
  [20, 25, 30, 0]
];

solver.solveTSP(matrix).then(result => {
  console.log('TSP Score (expected 80):', result.score);
  console.log('TSP Path:', result.solution.path);
  console.log('Stats:', result.stats);
});
