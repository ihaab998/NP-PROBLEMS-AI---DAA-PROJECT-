import { BacktrackingEngine } from '../BacktrackingEngine.js';

export class SumOfSubsetsSolver extends BacktrackingEngine {
  constructor() {
    super();
    this.numbers = [];
    this.target = 0;
  }

  async solveSumOfSubsets(numbers, target, mode = 'first') {
    this.numbers = numbers.sort((a, b) => a - b);
    this.target = target;
    const totalRemaining = this.numbers.reduce((a, b) => a + b, 0);
    return await this.solve({ 
      subset: [], 
      index: 0, 
      currentSum: 0, 
      remainingSum: totalRemaining 
    }, mode);
  }

  isValid(state) {
    // Pruning logic
    if (state.currentSum > this.target) return false;
    if (state.currentSum + state.remainingSum < this.target) return false;
    return true;
  }

  isSolution(state) {
    return state.currentSum === this.target;
  }

  generateCandidates(state) {
    // Two choices: include the current number or exclude it
    if (state.index >= this.numbers.length) return [];
    return [true, false]; // true = include, false = exclude
  }

  applyCandidate(state, include) {
    const num = this.numbers[state.index];
    state.remainingSum -= num;
    if (include) {
      state.subset.push(num);
      state.currentSum += num;
    }
    state.index++;
    return state;
  }

  removeCandidate(state, include) {
    state.index--;
    const num = this.numbers[state.index];
    state.remainingSum += num;
    if (include) {
      state.subset.pop();
      state.currentSum -= num;
    }
  }

  cloneState(state) {
    return {
      subset: [...state.subset],
      index: state.index,
      currentSum: state.currentSum,
      remainingSum: state.remainingSum
    };
  }
}
