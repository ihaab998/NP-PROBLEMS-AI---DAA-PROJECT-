import { ApproximationEngine } from '../ApproximationEngine.js';

export class TSPSolverApprox extends ApproximationEngine {
  constructor() {
    super();
    this.matrix = [];
    this.n = 0;
  }

  async solve(matrix, type = 'nearest_neighbor') {
    this.matrix = matrix;
    this.n = matrix.length;
    this.traceManager.start();

    const start = performance.now();
    let result;

    if (type === 'nearest_neighbor') {
      result = this.solveNearestNeighbor();
    } else {
      result = this.solveMSTApproximation();
    }

    const duration = performance.now() - start;
    return this.createResult(result.path, result.score, duration, {
      algorithm: type,
      cities: this.n
    });
  }

  /**
   * Nearest Neighbor Heuristic
   * O(N^2)
   */
  solveNearestNeighbor() {
    const visited = new Set([0]);
    const path = [0];
    let score = 0;
    let current = 0;

    this.traceManager.addEvent('START', 'Starting Nearest Neighbor from City 0');

    while (visited.size < this.n) {
      let nearest = -1;
      let minDist = Infinity;

      for (let i = 0; i < this.n; i++) {
        if (!visited.has(i) && this.matrix[current][i] < minDist) {
          minDist = this.matrix[current][i];
          nearest = i;
        }
      }

      if (nearest !== -1) {
        path.push(nearest);
        visited.add(nearest);
        score += minDist;
        this.traceManager.addEvent('HEURISTIC_PICK', `Picked nearest city ${nearest} (dist: ${minDist})`, {
          state: { path: [...path], score: score }
        });
        current = nearest;
      } else {
        break;
      }
    }

    // Return to start
    score += this.matrix[current][0];
    path.push(0);
    this.traceManager.addEvent('COMPLETE', `Tour completed. Total score: ${score}`);

    return { path, score };
  }

  /**
   * MST-based 2-Approximation (Christofides-lite)
   * O(N^2) using Prim's
   */
  solveMSTApproximation() {
    this.traceManager.addEvent('START', 'Starting MST-based 2-Approximation');
    
    // 1. Find MST using Prim's
    const parent = new Array(this.n).fill(-1);
    const key = new Array(this.n).fill(Infinity);
    const mstSet = new Array(this.n).fill(false);
    key[0] = 0;

    for (let count = 0; count < this.n - 1; count++) {
      let u = -1;
      let min = Infinity;
      for (let v = 0; v < this.n; v++) {
        if (!mstSet[v] && key[v] < min) {
          min = key[v];
          u = v;
        }
      }

      mstSet[u] = true;
      for (let v = 0; v < this.n; v++) {
        if (this.matrix[u][v] && !mstSet[v] && this.matrix[u][v] < key[v]) {
          parent[v] = u;
          key[v] = this.matrix[u][v];
        }
      }
    }

    // 2. Build adjacency list from MST
    const adj = Array.from({ length: this.n }, () => []);
    for (let i = 1; i < this.n; i++) {
      adj[parent[i]].push(i);
      adj[i].push(parent[i]);
    }

    // 3. Preorder traversal
    const path = [];
    const visited = new Set();
    const stack = [0];

    while (stack.length > 0) {
      const u = stack.pop();
      if (!visited.has(u)) {
        visited.add(u);
        path.push(u);
        // Push children in reverse for correct preorder if needed
        for (let i = adj[u].length - 1; i >= 0; i--) {
          stack.push(adj[u][i]);
        }
      }
    }

    // 4. Calculate total score including return to start
    let score = 0;
    for (let i = 0; i < path.length - 1; i++) {
      score += this.matrix[path[i]][path[i+1]];
    }
    score += this.matrix[path[path.length - 1]][0];
    path.push(0);

    this.traceManager.addEvent('COMPLETE', `MST traversal completed. Total score: ${score}`);

    return { path, score };
  }
}
