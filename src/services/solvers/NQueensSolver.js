import { BacktrackingEngine } from '../BacktrackingEngine.js';

export class NQueensSolver extends BacktrackingEngine {
  constructor() {
    super();
    this.n = 0;
    this.cols = new Set();
    this.posDiag = new Set(); // (r + c)
    this.negDiag = new Set(); // (r - c)
  }

  async solveNQueens(n, mode = 'first') {
    this.n = n;
    this.cols.clear();
    this.posDiag.clear();
    this.negDiag.clear();
    return await this.solve({ board: [], row: 0 }, mode);
  }

  isValid(state) {
    const { board, row } = state;
    const lastRow = row - 1;
    const lastCol = board[lastRow];

    // These sets act as our O(1) conflict checks
    // However, since we apply the candidate before validation in the engine,
    // we need to be careful. The engine calls isValid(nextState).
    // Let's refine the engine's usage or implement custom checks here.
    
    // Actually, in N-Queens, we usually check BEFORE placing.
    // In our engine, applyCandidate happens first.
    return true; // We'll handle validity in generateCandidates for efficiency
  }

  isSolution(state) {
    return state.row === this.n;
  }

  generateCandidates(state) {
    const candidates = [];
    const r = state.row;

    for (let c = 0; c < this.n; c++) {
      if (!this.cols.has(c) && !this.posDiag.has(r + c) && !this.negDiag.has(r - c)) {
        candidates.push(c);
      }
    }
    return candidates;
  }

  applyCandidate(state, c) {
    const r = state.row;
    state.board.push(c);
    state.row++;
    this.cols.add(c);
    this.posDiag.add(r + c);
    this.negDiag.add(r - c);
    return state;
  }

  removeCandidate(state, c) {
    state.row--;
    const r = state.row;
    state.board.pop();
    this.cols.delete(c);
    this.posDiag.delete(r + c);
    this.negDiag.delete(r - c);
  }

  cloneState(state) {
    return {
      board: [...state.board],
      row: state.row
    };
  }
}
