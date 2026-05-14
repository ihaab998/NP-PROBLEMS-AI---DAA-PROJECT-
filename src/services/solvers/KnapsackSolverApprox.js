import { ApproximationEngine } from '../ApproximationEngine.js';

export class KnapsackSolverApprox extends ApproximationEngine {
  constructor() {
    super();
    this.items = [];
    this.capacity = 0;
  }

  async solve(items, capacity, type = 'ratio') {
    this.items = items.map((item, idx) => ({ ...item, id: idx }));
    this.capacity = capacity;
    this.traceManager.start();
    this.traceManager.setMetadata('items', this.items);
    this.traceManager.setMetadata('capacity', this.capacity);

    const start = performance.now();
    let result;

    if (type === 'ratio') {
      result = this.solveGreedyByRatio();
    } else if (type === 'value') {
      result = this.solveGreedyByValue();
    } else {
      result = this.solveGreedyByWeight();
    }

    const duration = performance.now() - start;
    return this.createResult(result.selected, result.score, duration, {
      algorithm: `greedy_${type}`,
      itemCount: items.length
    });
  }

  solveGreedyByRatio() {
    this.traceManager.addEvent('START', 'Starting Greedy by Value/Weight Ratio');
    const sorted = [...this.items].sort((a, b) => (b.value / b.weight) - (a.value / a.weight));
    return this.pickGreedily(sorted);
  }

  solveGreedyByValue() {
    this.traceManager.addEvent('START', 'Starting Greedy by Value');
    const sorted = [...this.items].sort((a, b) => b.value - a.value);
    return this.pickGreedily(sorted);
  }

  solveGreedyByWeight() {
    this.traceManager.addEvent('START', 'Starting Greedy by Lowest Weight');
    const sorted = [...this.items].sort((a, b) => a.weight - b.weight);
    return this.pickGreedily(sorted);
  }

  pickGreedily(sortedItems) {
    const selected = [];
    let currentWeight = 0;
    let score = 0;

    for (const item of sortedItems) {
      if (currentWeight + item.weight <= this.capacity) {
        selected.push(item.id);
        currentWeight += item.weight;
        score += item.value;
        this.traceManager.addEvent('HEURISTIC_PICK', `Included item ${item.id} (W:${item.weight}, V:${item.value})`, {
          state: { weight: currentWeight, score: score, selected: [...selected], index: this.items.indexOf(item) }
        });
      } else {
        this.traceManager.addEvent('HEURISTIC_SKIP', `Skipped item ${item.id} (too heavy: ${item.weight})`, {
          state: { weight: currentWeight, score: score, selected: [...selected], index: this.items.indexOf(item) }
        });
      }
    }

    this.traceManager.addEvent('COMPLETE', `Greedy selection completed. Score: ${score}`);
    return { selected, score };
  }
}
