import { BranchBoundEngine } from '../BranchBoundEngine.js';

export class TSPSolver extends BranchBoundEngine {
  constructor() {
    super(true); // Minimization
    this.matrix = [];
    this.n = 0;
  }

  async solveTSP(matrix) {
    this.matrix = matrix;
    this.n = matrix.length;
    const initialNode = {
      path: [0],
      visitedArr: [0],   // use Array instead of Set so JSON serialisation works
      score: 0,
      decision: 'Start at City 0'
    };
    return await this.solve(initialNode);
  }

  // Helper: rebuild a Set from the serialisable array
  _visited(node) {
    return new Set(node.visitedArr || node.path || []);
  }

  calculateBound(node) {
    const visited = this._visited(node);
    let lowerBound = node.score;

    const unvisited = [];
    for (let i = 0; i < this.n; i++) {
      if (!visited.has(i)) unvisited.push(i);
    }

    // Min outgoing edge for each unvisited city
    for (const i of unvisited) {
      let minEdge = Infinity;
      for (let j = 0; j < this.n; j++) {
        if (i !== j && this.matrix[i][j] < minEdge) minEdge = this.matrix[i][j];
      }
      if (minEdge !== Infinity) lowerBound += minEdge;
    }

    // Min edge from current city to any unvisited (or return cost)
    const lastCity = node.path[node.path.length - 1];
    if (unvisited.length > 0) {
      let minEdgeToUnvisited = Infinity;
      for (const i of unvisited) {
        if (this.matrix[lastCity][i] < minEdgeToUnvisited) minEdgeToUnvisited = this.matrix[lastCity][i];
      }
      if (minEdgeToUnvisited !== Infinity) lowerBound += minEdgeToUnvisited;
    } else {
      // All cities visited — add return-to-start cost
      lowerBound += this.matrix[lastCity][0];
    }

    return lowerBound;
  }

  isSolution(node) {
    if (node.path.length === this.n) {
      // Add return edge to city 0 — only if not already added
      if (node.path[node.path.length - 1] !== 0) {
        const returnCost = this.matrix[node.path[this.n - 1]][0];
        node.score += returnCost;
        // Append 0 to show the closed loop in visualization
        node.path = [...node.path, 0];
        node.visitedArr = [...node.visitedArr]; // keep consistent
      }
      return true;
    }
    return false;
  }

  expandNode(node) {
    const visited = this._visited(node);
    const children = [];
    const lastCity = node.path[node.path.length - 1];

    for (let i = 0; i < this.n; i++) {
      if (!visited.has(i)) {
        const nextPath      = [...node.path, i];
        const nextVisited   = [...node.visitedArr, i];
        const cost          = node.score + this.matrix[lastCity][i];

        children.push({
          path:       nextPath,
          visitedArr: nextVisited,
          score:      cost,
          decision:   `Move to City ${i}`
        });
      }
    }
    return children;
  }

  isBetter(score, currentBest) {
    return score < currentBest;
  }
}
