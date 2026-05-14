import { TSPSolver } from '../src/services/solvers/TSPSolver.js';
import { TSPSolverApprox } from '../src/services/solvers/TSPSolverApprox.js';
import { ComparisonService } from '../src/services/ComparisonService.js';

const exactSolver = new TSPSolver();
const approxSolver = new TSPSolverApprox();

const matrix = [
  [0, 10, 15, 20],
  [10, 0, 35, 25],
  [15, 35, 0, 30],
  [20, 25, 30, 0]
];

async function runTest() {
  console.log('--- TSP EXACT ---');
  const exact = await exactSolver.solveTSP(matrix);
  console.log('Score:', exact.score, 'Time:', exact.executionTime);

  console.log('--- TSP APPROX (NN) ---');
  const approx = await approxSolver.solve(matrix, 'nearest_neighbor');
  console.log('Score:', approx.score, 'Time:', approx.executionTime);

  const report = ComparisonService.compare(exact, approx);
  console.log('--- COMPARISON ---');
  console.log('Optimality Gap:', report.optimalityGap.toFixed(2), '%');
  console.log('Speedup:', report.speedup.toFixed(2), 'x');
}

runTest();
