import { KnapsackSolverBB } from '../src/services/solvers/KnapsackSolverBB.js';

const solver = new KnapsackSolverBB();
const items = [
  { weight: 10, value: 60 },
  { weight: 20, value: 100 },
  { weight: 30, value: 120 }
];
const capacity = 50;

solver.solveKnapsack(items, capacity).then(result => {
  console.log('Knapsack Score (expected 220):', result.score);
  console.log('Selected Items:', result.solution.selected);
  console.log('Stats:', result.stats);
});
