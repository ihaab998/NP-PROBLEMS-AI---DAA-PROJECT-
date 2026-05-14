import { PriorityQueue } from '../utils/PriorityQueue.js';
import { TraceManager } from './TraceManager.js';

export class BranchBoundEngine {
  constructor(isMinimization = true) {
    this.traceManager = new TraceManager();
    this.isMinimization = isMinimization;
    this.incumbent = null;
    this.bestScore = isMinimization ? Infinity : -Infinity;
    this.stats = {
      nodesExplored: 0,
      nodesPruned: 0,
      maxQueueSize: 0
    };
  }

  reset() {
    this.traceManager.start();
    this.incumbent = null;
    this.bestScore = this.isMinimization ? Infinity : -Infinity;
    this.stats = {
      nodesExplored: 0,
      nodesPruned: 0,
      maxQueueSize: 0
    };
  }

  /**
   * Abstract methods for specific solvers.
   */
  calculateBound(node) { throw new Error('Not implemented'); }
  expandNode(node) { throw new Error('Not implemented'); }
  isSolution(node) { throw new Error('Not implemented'); }

  async solve(initialNode) {
    this.reset();
    
    // Priority Queue: best bound first
    const pq = new PriorityQueue((a, b) => {
      return this.isMinimization ? a.bound - b.bound : b.bound - a.bound;
    });

    initialNode.bound = this.calculateBound(initialNode);
    pq.push(initialNode);

    while (!pq.isEmpty()) {
      this.stats.maxQueueSize = Math.max(this.stats.maxQueueSize, pq.size());
      const node = pq.pop();
      this.stats.nodesExplored++;

      if (this.isSolution(node)) {
        if (this.isBetter(node.score, this.bestScore)) {
          this.bestScore = node.score;
          this.incumbent = this.cloneNode(node);
          this.traceManager.addEvent('INCUMBENT_UPDATE', `New best score: ${this.bestScore}`, { state: this.incumbent });
        }
        continue;
      }

      // Pruning
      if (this.shouldPrune(node.bound)) {
        this.stats.nodesPruned++;
        this.traceManager.addEvent('PRUNE', `Pruned node with bound ${node.bound}`, { state: node });
        continue;
      }

      const children = this.expandNode(node);
      for (const child of children) {
        child.bound = this.calculateBound(child);
        if (!this.shouldPrune(child.bound)) {
          pq.push(child);
          this.traceManager.addEvent('DECISION', `Added node to frontier: ${JSON.stringify(child.decision)}`, { state: child });
        } else {
          this.stats.nodesPruned++;
          this.traceManager.addEvent('PRUNE', `Pruned child with bound ${child.bound}`, { state: child });
        }
      }
    }

    const trace = this.traceManager.getTrace();
    return {
      solution: this.incumbent,
      score: this.bestScore === Infinity || this.bestScore === -Infinity ? null : this.bestScore,
      executionTime: trace.duration,
      stats: this.stats,
      trace
    };
  }

  shouldPrune(bound) {
    if (this.incumbent === null) return false;
    return this.isMinimization ? bound >= this.bestScore : bound <= this.bestScore;
  }

  isBetter(score, currentBest) {
    return this.isMinimization ? score < currentBest : score > currentBest;
  }

  cloneNode(node) {
    return JSON.parse(JSON.stringify(node));
  }
}
