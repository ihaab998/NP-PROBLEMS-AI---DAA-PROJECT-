import { BranchBoundEngine } from '../BranchBoundEngine.js';

export class KnapsackSolverBB extends BranchBoundEngine {
  constructor() {
    super(false); // Maximization
    this.items = [];
    this.capacity = 0;
  }

  async solveKnapsack(items, capacity) {
    // Sort items by value/weight ratio for better bounding
    this.items = items.map((item, idx) => ({ ...item, id: idx }))
                      .sort((a, b) => (b.value / b.weight) - (a.value / a.weight));
    this.capacity = capacity;
    this.traceManager.setMetadata('items', this.items);
    this.traceManager.setMetadata('capacity', this.capacity);

    const initialNode = {
      index: 0,
      weight: 0,
      score: 0, // Current Value
      selected: [],
      decision: 'Initial State'
    };
    return await this.solve(initialNode);
  }

  calculateBound(node) {
    if (node.weight >= this.capacity) return -1;

    let upperState = node.score;
    let totalWeight = node.weight;
    let i = node.index;

    // Fractional Knapsack bound
    while (i < this.items.length && totalWeight + this.items[i].weight <= this.capacity) {
      totalWeight += this.items[i].weight;
      upperState += this.items[i].value;
      i++;
    }

    if (i < this.items.length) {
      upperState += (this.capacity - totalWeight) * (this.items[i].value / this.items[i].weight);
    }

    return upperState;
  }

  isSolution(node) {
    return node.index === this.items.length;
  }

  expandNode(node) {
    const children = [];
    const item = this.items[node.index];

    // Case 1: Include item
    if (node.weight + item.weight <= this.capacity) {
      children.push({
        index: node.index + 1,
        weight: node.weight + item.weight,
        score: node.score + item.value,
        selected: [...node.selected, item.id],
        decision: `Include Item ${item.id}`
      });
    }

    // Case 2: Exclude item
    children.push({
      index: node.index + 1,
      weight: node.weight,
      score: node.score,
      selected: [...node.selected],
      decision: `Exclude Item ${item.id}`
    });

    return children;
  }
}
