export class NQueensVisualizer {
  constructor() {
    this.container = null;
    this.n = 8;
    this.grid = null;
  }

  init(container, trace) {
    this.container = container;
    this.container.innerHTML = '';
    
    // Try to detect N from trace data
    const events = trace.events || [];
    for (const ev of events) {
      if (ev.state && ev.state.board) {
        // N can be inferred from a SOLUTION event where board.length == n
        if (ev.type === 'SOLUTION' && ev.state.board.length > 0) {
          this.n = ev.state.board.length;
          break;
        }
      }
    }
    // Fallback: check if n was stored
    if (!this.n || this.n < 1) this.n = 8;

    this.buildBoard();
  }

  buildBoard() {
    this.grid = document.createElement("div");
    this.grid.style.display = "grid";
    this.grid.style.gridTemplateColumns = `repeat(${this.n}, 1fr)`;
    this.grid.style.gap = "1px";
    this.grid.style.width = "min(100%, 360px)";
    this.grid.style.aspectRatio = "1 / 1";
    this.grid.style.margin = "16px auto";

    for (let r = 0; r < this.n; r++) {
      for (let c = 0; c < this.n; c++) {
        const cell = document.createElement("div");
        cell.id = `nq-${r}-${c}`;
        cell.style.display = "flex";
        cell.style.alignItems = "center";
        cell.style.justifyContent = "center";
        cell.style.borderRadius = "2px";
        cell.style.transition = "all 0.3s ease";
        cell.style.background = (r + c) % 2 === 0 ? "#27272a" : "#3f3f46";
        cell.style.fontSize = `${Math.max(12, Math.floor(280 / this.n))}px`;
        this.grid.appendChild(cell);
      }
    }

    this.container.appendChild(this.grid);
  }

  renderStep(event, index) {
    if (!event.state || !event.state.board) return;
    const board = event.state.board;

    // Clear all cells
    for (let r = 0; r < this.n; r++) {
      for (let c = 0; c < this.n; c++) {
        const cell = document.getElementById(`nq-${r}-${c}`);
        if (!cell) continue;
        cell.textContent = '';
        cell.style.background = (r + c) % 2 === 0 ? "#27272a" : "#3f3f46";
        cell.style.boxShadow = "none";
      }
    }

    // Place queens from the board state
    const isSolution = event.type === 'SOLUTION';
    
    for (let r = 0; r < board.length; r++) {
      const c = board[r];
      const cell = document.getElementById(`nq-${r}-${c}`);
      if (!cell) continue;
      
      cell.textContent = '♛';
      cell.style.color = isSolution ? '#22c55e' : '#818cf8';
      if (isSolution) {
        cell.style.background = 'rgba(34,197,94,0.15)';
        cell.style.boxShadow = '0 0 8px rgba(34,197,94,0.4)';
      } else {
        cell.style.boxShadow = '0 0 6px rgba(129,140,248,0.3)';
      }
    }

    // Highlight attacked cells for the latest queen
    if (board.length > 0 && !isSolution) {
      const lastR = board.length - 1;
      const lastC = board[lastR];
      // Mark row & column & diagonals lightly
      for (let i = 0; i < this.n; i++) {
        this.markAttacked(lastR, i);
        this.markAttacked(i, lastC);
        if (lastR + i < this.n && lastC + i < this.n) this.markAttacked(lastR + i, lastC + i);
        if (lastR - i >= 0 && lastC - i >= 0) this.markAttacked(lastR - i, lastC - i);
        if (lastR + i < this.n && lastC - i >= 0) this.markAttacked(lastR + i, lastC - i);
        if (lastR - i >= 0 && lastC + i < this.n) this.markAttacked(lastR - i, lastC + i);
      }
    }
  }

  markAttacked(r, c) {
    const cell = document.getElementById(`nq-${r}-${c}`);
    if (cell && !cell.textContent) {
      cell.style.background = 'rgba(239,68,68,0.08)';
    }
  }
}
