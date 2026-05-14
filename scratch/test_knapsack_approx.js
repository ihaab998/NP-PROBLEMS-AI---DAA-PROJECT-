import { KnapsackSolverBB } from '../src/services/solvers/KnapsackSolverBB.js';
import { KnapsackSolverApprox } from '../src/services/solvers/KnapsackSolverApprox.js';
import { ComparisonService } from '../src/services/ComparisonService.js';

const exactSolver = new KnapsackSolverBB();
const approxSolver = new KnapsackSolverApprox();

const items = [
  { weight: 10, value: 60 },
  { weight: 20, value: 100 },
  { weight: 30, value: 120 }
];
const capacity = 50;

async function runTest() {
  console.log('--- KNAPSACK EXACT ---');
  const exact = await exactSolver.solveKnapsack(items, capacity);
  console.log('Score:', exact.score, 'Time:', exact.executionTime);

  console.log('--- KNAPSACK APPROX (Ratio) ---');
  const approx = await approxSolver.solve(items, capacity, 'ratio');
  console.log('Score:', approx.score, 'Time:', approx.executionTime);

  const report = ComparisonService.compare(exact, approx);
  console.log('--- COMPARISON ---');
  console.log('Optimality Gap:', report.optimalityGap.toFixed(2), '%');
  console.log('Speedup:', report.speedup.toFixed(2), 'x');
}

runTest();
