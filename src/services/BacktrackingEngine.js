import { TraceManager } from './TraceManager.js';

export class BacktrackingEngine {
  constructor() {
    this.traceManager = new TraceManager();
    this.stats = {
      nodesExplored: 0,
      nodesPruned: 0,
      maxDepth: 0,
      solutionCount: 0
    };
    this.solutions = [];
    this.mode = 'first'; // 'first' or 'all'
  }

  reset() {
    this.traceManager.start();
    this.stats = {
      nodesExplored: 0,
      nodesPruned: 0,
      maxDepth: 0,
      solutionCount: 0
    };
    this.solutions = [];
  }

  /**
   * Abstract methods to be implemented by specific solvers.
   */
  isValid(state) { throw new Error('Not implemented'); }
  isSolution(state) { throw new Error('Not implemented'); }
  generateCandidates(state) { throw new Error('Not implemented'); }
  applyCandidate(state, candidate) { throw new Error('Not implemented'); }
  removeCandidate(state, candidate) { throw new Error('Not implemented'); }

  async solve(initialState, mode = 'first') {
    this.reset();
    this.mode = mode;
    await this.explore(initialState, 0);
    const trace = this.traceManager.getTrace();
    return {
      solutions: this.solutions,
      solution: this.solutions[0] || null,
      score: this.solutions.length,
      executionTime: trace.duration,
      stats: this.stats,
      trace
    };
  }

  async explore(state, depth) {
    this.stats.nodesExplored++;
    this.stats.maxDepth = Math.max(this.stats.maxDepth, depth);

    if (this.isSolution(state)) {
      this.stats.solutionCount++;
      const solution = this.cloneState(state);
      this.solutions.push(solution);
      this.traceManager.addEvent('SOLUTION', `Found solution #${this.stats.solutionCount}`, { depth, state: solution });
      return this.mode === 'first'; // Stop if mode is 'first'
    }

    const candidates = this.generateCandidates(state);
    for (const candidate of candidates) {
      const nextState = this.applyCandidate(state, candidate);
      
      if (this.isValid(nextState)) {
        this.traceManager.addEvent('DECISION', `Trying candidate: ${JSON.stringify(candidate)}`, { depth: depth + 1, state: nextState });
        const found = await this.explore(nextState, depth + 1);
        if (found && this.mode === 'first') return true;
      } else {
        this.stats.nodesPruned++;
        this.traceManager.addEvent('PRUNE', `Pruned candidate: ${JSON.stringify(candidate)}`, { depth: depth + 1, reason: 'Constraint violation' });
      }

      this.removeCandidate(state, candidate);
    }

    this.traceManager.addEvent('BACKTRACK', `Backtracking from depth ${depth}`, { depth });
    return false;
  }

  cloneState(state) {
    return JSON.parse(JSON.stringify(state));
  }
}
