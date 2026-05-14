/**
 * TSPGraphVisualizer
 *
 * Canvas-based visualizer for the Travelling Salesman Problem.
 *
 * Layers drawn per step (bottom → top):
 *  1. All possible edges (very faint grey)
 *  2. Best tour found so far (solid green)
 *  3. Current partial path being explored (dashed indigo)
 *  4. City circles + labels
 *  5. Info overlay (cost, step type)
 */
export class TSPGraphVisualizer {
  constructor() {
    this.container = null;
    this.canvas    = null;
    this.ctx       = null;
    this.cities    = [];
    this.n         = 0;
    this.W         = 0;
    this.H         = 0;
    this.matrix    = [];   // distance matrix extracted from trace
    this.bestPath  = null; // best complete tour seen so far during playback
    this.bestScore = Infinity;
  }

  // ── Called once per solve ────────────────────────────────────────────────
  init(container, trace) {
    this.container = container;
    this.container.innerHTML = '';
    this.bestPath  = null;
    this.bestScore = Infinity;

    this.W = container.clientWidth  || 700;
    this.H = container.clientHeight || 500;
    if (this.H < 300) this.H = 400;

    // --- Detect city count from trace ---
    this.n = 2;
    const events = trace.events || [];
    for (const ev of events) {
      if (ev.state && Array.isArray(ev.state.path)) {
        const maxCity = Math.max(...ev.state.path);
        if (maxCity + 1 > this.n) this.n = maxCity + 1;
      }
    }

    // --- Layout cities in a circle ---
    this.cities = [];
    const pad    = 60;
    const cx     = this.W / 2;
    const cy     = this.H / 2;
    const radius = Math.min(cx - pad, cy - pad);
    for (let i = 0; i < this.n; i++) {
      const angle = (i / this.n) * 2 * Math.PI - Math.PI / 2;
      this.cities.push({
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius
      });
    }

    // --- Try to extract distance matrix from trace ---
    // BranchBoundEngine stores state={path, visitedArr, score} — no matrix.
    // We'll reconstruct edge labels from score deltas when possible.
    this.matrix = [];

    // --- Canvas ---
    this.canvas = document.createElement('canvas');
    this.canvas.width  = this.W;
    this.canvas.height = this.H;
    this.canvas.style.cssText = 'width:100%;height:100%;display:block';
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    this.draw(null);
  }

  // ── Called on each playback step ─────────────────────────────────────────
  renderStep(event, index) {
    // Track best complete tour
    if (event.type === 'INCUMBENT_UPDATE' && event.state) {
      const path  = event.state.path;
      const score = event.state.score;
      if (score < this.bestScore) {
        this.bestScore = score;
        this.bestPath  = path;
      }
    }
    this.draw(event);
  }

  // ── Main draw ─────────────────────────────────────────────────────────────
  draw(event) {
    const ctx  = this.ctx;
    const W    = this.W;
    const H    = this.H;
    ctx.clearRect(0, 0, W, H);

    // 1. Faint background edges (all pairs)
    this.drawAllEdges(ctx);

    // 2. Best tour (solid green)
    if (this.bestPath) {
      this.drawPath(ctx, this.bestPath, '#22c55e', 2.5, false, 0.9);
    }

    // 3. Current exploring path (dashed indigo)
    const curPath   = event && event.state && Array.isArray(event.state.path) ? event.state.path : null;
    const eventType = event ? event.type : '';
    if (curPath && eventType !== 'INCUMBENT_UPDATE') {
      const isComplete = eventType === 'SOLUTION';
      this.drawPath(ctx, curPath, isComplete ? '#22c55e' : '#6366f1', isComplete ? 2.5 : 1.5, !isComplete, 1);
    }

    // 4. City nodes
    this.drawCities(ctx, curPath);

    // 5. Info overlay
    this.drawInfo(ctx, event);

    // 6. Legend
    this.drawLegend(ctx);
  }

  drawAllEdges(ctx) {
    ctx.globalAlpha = 0.08;
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth   = 0.8;
    for (let i = 0; i < this.n; i++) {
      for (let j = i + 1; j < this.n; j++) {
        ctx.beginPath();
        ctx.moveTo(this.cities[i].x, this.cities[i].y);
        ctx.lineTo(this.cities[j].x, this.cities[j].y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  drawPath(ctx, path, color, width, dashed, alpha) {
    if (!path || path.length < 2) return;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth   = width;
    ctx.shadowColor = color;
    ctx.shadowBlur  = dashed ? 0 : 8;
    if (dashed) ctx.setLineDash([6, 4]);
    else        ctx.setLineDash([]);

    // Pass 1: draw all line segments
    ctx.beginPath();
    ctx.moveTo(this.cities[path[0]].x, this.cities[path[0]].y);
    for (let i = 1; i < path.length; i++) {
      const c = this.cities[path[i]];
      if (!c) continue;
      ctx.lineTo(c.x, c.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur  = 0;

    // Pass 2: draw arrowheads (each calls beginPath internally)
    for (let i = 1; i < path.length; i++) {
      const prev = this.cities[path[i - 1]];
      const cur  = this.cities[path[i]];
      if (!prev || !cur) continue;
      this.drawArrow(ctx, prev, cur, color, alpha);
    }

    ctx.globalAlpha = 1;
  }

  drawArrow(ctx, from, to, color, alpha = 1) {
    const dx   = to.x - from.x;
    const dy   = to.y - from.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 1) return;
    const ux   = dx / dist;
    const uy   = dy / dist;
    const tipX = to.x - ux * 16;  // stop just before city edge
    const tipY = to.y - uy * 16;
    const size = 7;
    const angle = Math.atan2(dy, dx);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(tipX, tipY);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-size, -size / 2);
    ctx.lineTo(-size,  size / 2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  drawCities(ctx, curPath) {
    this.cities.forEach((c, i) => {
      const isInPath  = curPath && curPath.includes(i);
      const isStart   = i === 0;
      const r         = 14;

      // Glow for start city
      if (isStart) {
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur  = 12;
      } else if (isInPath) {
        ctx.shadowColor = '#6366f1';
        ctx.shadowBlur  = 8;
      } else {
        ctx.shadowBlur  = 0;
      }

      // Circle
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.fillStyle   = isStart ? '#451a03' : (isInPath ? '#1e1b4b' : '#18181b');
      ctx.strokeStyle = isStart ? '#f59e0b' : (isInPath ? '#6366f1' : '#3f3f46');
      ctx.lineWidth   = isInPath || isStart ? 2 : 1;
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur  = 0;

      // Label
      ctx.fillStyle    = isStart ? '#fbbf24' : (isInPath ? '#c7d2fe' : '#a1a1aa');
      ctx.font         = 'bold 12px Inter, sans-serif';
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(i, c.x, c.y);
    });
    ctx.textBaseline = 'alphabetic';
  }

  drawInfo(ctx, event) {
    if (!event || !event.state) return;
    const score  = event.state.score ?? '';
    const path   = Array.isArray(event.state.path) ? event.state.path.join(' → ') : '';
    const typeColors = {
      DECISION:        '#818cf8',
      PRUNE:           '#f87171',
      INCUMBENT_UPDATE:'#22c55e',
      SOLUTION:        '#22c55e',
    };
    const typeLabels = {
      DECISION:        'Exploring',
      PRUNE:           'Pruned',
      INCUMBENT_UPDATE:'New Best Tour!',
      SOLUTION:        'Solution',
    };

    const col   = typeColors[event.type] || '#71717a';
    const label = typeLabels[event.type]  || event.type;

    const x = 12, y = 12;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.roundRect(x, y, 220, 60, 6);
    ctx.fill();

    ctx.fillStyle    = col;
    ctx.font         = 'bold 11px Inter, sans-serif';
    ctx.textAlign    = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(label, x + 10, y + 10);

    if (score !== '') {
      ctx.fillStyle = '#a1a1aa';
      ctx.font      = '10px Fira Code, monospace';
      ctx.fillText(`Cost: ${score}`, x + 10, y + 26);
    }
    if (path) {
      ctx.fillStyle = '#71717a';
      ctx.font      = '9px Fira Code, monospace';
      const truncated = path.length > 30 ? path.slice(0, 28) + '…' : path;
      ctx.fillText(truncated, x + 10, y + 42);
    }

    // Best score badge (top right)
    if (this.bestScore < Infinity) {
      const bx = this.W - 12;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.beginPath();
      ctx.roundRect(bx - 130, 12, 130, 40, 6);
      ctx.fill();
      ctx.fillStyle    = '#22c55e';
      ctx.font         = 'bold 10px Inter, sans-serif';
      ctx.textAlign    = 'right';
      ctx.fillText('Best Tour', bx - 10, 22);
      ctx.font         = 'bold 14px Inter, sans-serif';
      ctx.fillText(`Cost ${this.bestScore}`, bx - 10, 42);
    }
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign    = 'left';
  }

  drawLegend(ctx) {
    const items = [
      { color: '#6366f1', dash: true,  label: 'Exploring' },
      { color: '#22c55e', dash: false, label: 'Best Tour' },
      { color: '#f59e0b', dash: false, label: 'Start City' },
      { color: '#f87171', dash: false, label: 'Pruned'     },
    ];
    const y = this.H - 14;
    let cx  = 12;
    ctx.font         = '10px Inter, sans-serif';
    ctx.textBaseline = 'middle';

    for (const it of items) {
      ctx.strokeStyle = it.color;
      ctx.lineWidth   = 2;
      if (it.dash) ctx.setLineDash([4, 3]);
      else         ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx + 18, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle  = '#71717a';
      ctx.textAlign  = 'left';
      ctx.fillText(it.label, cx + 22, y);
      cx += 22 + ctx.measureText(it.label).width + 14;
    }
    ctx.textBaseline = 'alphabetic';
  }
}
