/**
 * SumOfSubsetsVisualizer
 * 
 * Renders an include/exclude binary decision tree for the Sum of Subsets problem.
 * Each node shows: the current subset, running sum, and remaining items.
 * 
 * Tree is laid out by depth + horizontal position, recalculated on each step
 * using all events seen so far (incremental reveal during playback).
 */
export class SumOfSubsetsVisualizer {
  constructor() {
    this.container = null;
    this.canvas = null;
    this.ctx = null;
    this.events = [];         // full trace events for tree reconstruction
    this.target = 0;
    this.numbers = [];
    this.W = 0;
    this.H = 0;
    this.visibleCount = 0;   // how many events have been revealed so far
  }

  // ── Called once per solver run ──────────────────────────────────────────
  init(container, trace) {
    this.container = container;
    this.container.innerHTML = '';

    // Extract all decision-relevant events
    this.events = (trace.events || []).filter(e =>
      ['DECISION', 'SOLUTION', 'PRUNE', 'BACKTRACK'].includes(e.type)
    );
    this.visibleCount = 0;

    // Try to detect target and numbers from trace
    const solveEvent = (trace.events || []).find(e => e.state && typeof e.state.currentSum !== 'undefined');
    if (solveEvent) {
      // numbers = items considered = those with depth > 0
    }

    // Build canvas
    this.W = container.clientWidth  || 900;
    this.H = container.clientHeight || 550;
    if (this.H < 400) this.H = 500;

    this.canvas = document.createElement('canvas');
    this.canvas.width  = this.W;
    this.canvas.height = this.H;
    this.canvas.style.cssText = 'width:100%;height:100%;display:block';
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    this.drawEmpty();
  }

  drawEmpty() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);
    ctx.fillStyle = '#52525b';
    ctx.font = '13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Press Play to watch the decision tree grow...', this.W / 2, this.H / 2);
  }

  // ── Called on each playback step ────────────────────────────────────────
  renderStep(event, index) {
    // Reveal up to and including current index
    this.visibleCount = Math.min(index + 1, this.events.length);
    this.redraw();
  }

  // ── Full redraw with events[0..visibleCount] ─────────────────────────────
  redraw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);

    const visible = this.events.slice(0, this.visibleCount);
    if (visible.length === 0) { this.drawEmpty(); return; }

    // Build a simple ordered node list: assign stable x positions by depth
    // Strategy: group by depth, space evenly per level
    const byDepth = new Map();
    for (const ev of visible) {
      const d = ev.depth || 0;
      if (!byDepth.has(d)) byDepth.set(d, []);
      byDepth.get(d).push(ev);
    }

    const maxDepth = Math.max(...byDepth.keys());
    const levelH   = Math.min(90, (this.H - 80) / Math.max(maxDepth + 1, 1));
    const nodeR    = 22;

    // Assign positions: each event gets (x, y)
    const pos = new Map();  // eventId -> {x, y}

    for (const [depth, evs] of byDepth) {
      const count = evs.length;
      const spacing = Math.min(120, (this.W - 80) / Math.max(count, 1));
      const totalW  = spacing * (count - 1);
      const startX  = (this.W - totalW) / 2;
      const y = 50 + depth * levelH;

      evs.forEach((ev, i) => {
        pos.set(ev.id, { x: startX + i * spacing, y });
      });
    }

    // Draw edges: connect each node to the nearest parent at depth-1
    // Parent heuristic: last event at depth-1 with index < current
    ctx.strokeStyle = '#3f3f46';
    ctx.lineWidth = 1.5;

    for (let i = 1; i < visible.length; i++) {
      const ev = visible[i];
      const evPos = pos.get(ev.id);
      if (!evPos) continue;

      // Find last preceding event at parent depth
      const parentDepth = (ev.depth || 1) - 1;
      let parent = null;
      for (let j = i - 1; j >= 0; j--) {
        if (visible[j].depth === parentDepth) { parent = visible[j]; break; }
      }
      if (!parent) continue;
      const pPos = pos.get(parent.id);
      if (!pPos) continue;

      ctx.beginPath();
      ctx.moveTo(pPos.x, pPos.y + nodeR);
      ctx.lineTo(evPos.x, evPos.y - nodeR);
      ctx.stroke();

      // Include / Exclude label on edge
      const mx = (pPos.x + evPos.x) / 2;
      const my = (pPos.y + nodeR + evPos.y - nodeR) / 2;
      const state = ev.state;
      const label = state && state.subset
        ? (state.subset.length > (visible[i - 1].state?.subset?.length || 0) ? '✓ incl' : '✗ excl')
        : '';
      ctx.fillStyle = '#52525b';
      ctx.font = '9px Fira Code, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, mx, my);
    }

    // Draw nodes
    for (const ev of visible) {
      const p = pos.get(ev.id);
      if (!p) continue;
      this.drawNode(ctx, p.x, p.y, nodeR, ev, ev === visible[visible.length - 1]);
    }

    // Legend
    this.drawLegend(ctx);
  }

  drawNode(ctx, x, y, r, ev, isActive) {
    const state = ev.state;

    // Node fill by type
    const colors = {
      SOLUTION : { fill: '#14532d', stroke: '#22c55e', text: '#22c55e' },
      PRUNE    : { fill: '#450a0a', stroke: '#f87171', text: '#f87171' },
      BACKTRACK: { fill: '#27272a', stroke: '#71717a', text: '#71717a' },
      DECISION : { fill: '#1e1b4b', stroke: '#6366f1', text: '#818cf8' },
    };
    const c = colors[ev.type] || colors.DECISION;

    // Glow for active node
    if (isActive) {
      ctx.shadowColor = c.stroke;
      ctx.shadowBlur  = 14;
    } else {
      ctx.shadowBlur = 0;
    }

    // Circle
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle   = c.fill;
    ctx.strokeStyle = c.stroke;
    ctx.lineWidth   = isActive ? 2.5 : 1.5;
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Sum label inside node
    const sum = state ? state.currentSum : '';
    ctx.fillStyle   = c.text;
    ctx.font        = `bold 11px Inter, sans-serif`;
    ctx.textAlign   = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(sum), x, y);
    ctx.textBaseline = 'alphabetic';

    // Subset label below node
    if (state && state.subset) {
      const subsetStr = state.subset.length ? `{${state.subset.join(',')}}` : '{}';
      ctx.fillStyle = '#71717a';
      ctx.font      = '9px Fira Code, monospace';
      ctx.fillText(subsetStr, x, y + r + 11);
    }

    // Type badge above node for important events
    if (ev.type === 'SOLUTION') {
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 9px Inter, sans-serif';
      ctx.fillText('✓ FOUND', x, y - r - 5);
    } else if (ev.type === 'PRUNE') {
      ctx.fillStyle = '#f87171';
      ctx.font = 'bold 9px Inter, sans-serif';
      ctx.fillText('✗ PRUNED', x, y - r - 5);
    }
  }

  drawLegend(ctx) {
    const items = [
      { color: '#6366f1', label: 'Decision Node' },
      { color: '#22c55e', label: 'Solution Found' },
      { color: '#f87171', label: 'Pruned'         },
      { color: '#71717a', label: 'Backtrack'      },
    ];
    const x0 = 14, y0 = this.H - 14;
    ctx.font = '10px Inter, sans-serif';
    ctx.textBaseline = 'middle';
    let cx = x0;
    for (const it of items) {
      ctx.beginPath();
      ctx.arc(cx + 5, y0, 5, 0, Math.PI * 2);
      ctx.fillStyle = it.color;
      ctx.fill();
      ctx.fillStyle = '#71717a';
      ctx.textAlign = 'left';
      ctx.fillText(it.label, cx + 13, y0);
      cx += ctx.measureText(it.label).width + 28;
    }
    ctx.textBaseline = 'alphabetic';
  }
}
