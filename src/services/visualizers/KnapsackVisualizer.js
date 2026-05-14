/**
 * KnapsackVisualizer
 * 
 * Visualizes the 0/1 Knapsack problem solving process.
 * Shows a "Shelf" of available items and a "Bag" where items are placed.
 * Highlights the item currently being considered.
 */
export class KnapsackVisualizer {
  constructor() {
    this.container = null;
    this.items = [];
    this.capacity = 0;
    this.W = 0;
    this.H = 0;
  }

  init(container, trace) {
    this.container = container;
    this.container.innerHTML = '';
    
    // Extract metadata and settings
    this.items = (trace.metadata && trace.metadata.items) || [];
    this.capacity = 0;
    const events = trace.events || [];
    for (const ev of events) {
      if (ev.state && ev.state.capacity) {
        this.capacity = ev.state.capacity;
        break;
      }
    }
    // Fallback if not in state
    if (!this.capacity && trace.metadata && trace.metadata.capacity) {
      this.capacity = trace.metadata.capacity;
    }

    this.W = container.clientWidth || 800;
    this.H = container.clientHeight || 500;

    // Create the visualization layout
    this.container.style.display = "flex";
    this.container.style.flexDirection = "column";
    this.container.style.height = "100%";
    this.container.style.padding = "20px";
    this.container.style.boxSizing = "border-box";
    this.container.style.gap = "20px";
    this.container.style.overflow = "hidden";

    // Header Area: Capacity Gauge & Stats
    const header = document.createElement("div");
    header.id = "knap-header";
    header.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:20px;flex-shrink:0";
    this.container.appendChild(header);

    // Main Area: Shelf vs Bag
    const main = document.createElement("div");
    main.id = "knap-main";
    main.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:30px;flex:1;min-height:0";
    this.container.appendChild(main);

    this.renderSkeleton();
  }

  renderSkeleton() {
    const header = document.getElementById("knap-header");
    const main = document.getElementById("knap-main");

    header.innerHTML = `
      <div class="card" style="padding:15px">
        <div style="display:flex;justify-content:space-between;font-size:11px;color:#71717a;margin-bottom:8px;font-weight:bold">
          <span>BAG CAPACITY</span>
          <span id="knap-cap-text">0 / ${this.capacity}</span>
        </div>
        <div style="background:#09090b;height:24px;border-radius:12px;border:1px solid #27272a;overflow:hidden;position:relative">
          <div id="knap-cap-bar" style="background:linear-gradient(90deg, #6366f1, #818cf8);height:100%;width:0%;transition:width 0.4s cubic-bezier(0.4, 0, 0.2, 1)"></div>
          <div style="position:absolute;top:0;left:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:bold;color:white;text-shadow:0 1px 2px rgba(0,0,0,0.5)" id="knap-cap-pct">0%</div>
        </div>
      </div>
      <div class="card" style="padding:15px;display:flex;justify-content:space-around;align-items:center">
        <div style="text-align:center">
          <div style="font-size:10px;color:#71717a;text-transform:uppercase;margin-bottom:4px">Total Value</div>
          <div id="knap-val-text" style="font-size:24px;font-weight:bold;color:#22c55e">$0</div>
        </div>
        <div style="width:1px;height:30px;background:#27272a"></div>
        <div style="text-align:center">
          <div style="font-size:10px;color:#71717a;text-transform:uppercase;margin-bottom:4px">Items In Bag</div>
          <div id="knap-count-text" style="font-size:24px;font-weight:bold;color:#818cf8">0</div>
        </div>
      </div>
    `;

    main.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:10px;min-height:0">
        <div style="font-size:10px;font-weight:bold;color:#71717a;text-transform:uppercase;letter-spacing:1px">Available Items (The Shelf)</div>
        <div id="knap-shelf" style="flex:1;background:#09090b;border:1px solid #27272a;border-radius:8px;padding:12px;overflow-y:auto;display:flex;flex-wrap:wrap;align-content:flex-start;gap:10px"></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;min-height:0">
        <div style="font-size:10px;font-weight:bold;color:#71717a;text-transform:uppercase;letter-spacing:1px">Your Knapsack (The Bag)</div>
        <div id="knap-bag" style="flex:1;background:#111113;border:2px dashed #27272a;border-radius:12px;padding:12px;overflow-y:auto;display:flex;flex-wrap:wrap;align-content:flex-start;gap:10px;transition:border-color 0.3s"></div>
      </div>
    `;
  }

  renderStep(event, index) {
    if (!this.container) return;

    const state = event.state || {};
    const weight = state.weight || 0;
    const score = state.score || 0;
    const selectedIds = state.selected || [];
    const currentIndex = state.index || 0;

    // Update Header
    const capBar = document.getElementById("knap-cap-bar");
    const capText = document.getElementById("knap-cap-text");
    const capPctText = document.getElementById("knap-cap-pct");
    const valText = document.getElementById("knap-val-text");
    const countText = document.getElementById("knap-count-text");

    const pct = Math.min(100, (weight / this.capacity) * 100);
    if (capBar) capBar.style.width = `${pct}%`;
    if (capText) capText.innerText = `${weight} / ${this.capacity}`;
    if (capPctText) capPctText.innerText = `${Math.round(pct)}%`;
    if (valText) valText.innerText = `$${score}`;
    if (countText) countText.innerText = selectedIds.length;

    // Redraw Shelf and Bag
    this.renderItems(selectedIds, currentIndex);
  }

  renderItems(selectedIds, currentIndex) {
    const shelf = document.getElementById("knap-shelf");
    const bag = document.getElementById("knap-bag");
    if (!shelf || !bag) return;

    shelf.innerHTML = '';
    bag.innerHTML = '';

    this.items.forEach((item, i) => {
      const isSelected = selectedIds.includes(item.id);
      const isConsidering = i === currentIndex;
      
      const itemEl = this.createItemElement(item, isSelected, isConsidering);

      if (isSelected) {
        bag.appendChild(itemEl);
      } else {
        shelf.appendChild(itemEl);
      }
    });

    // Update Bag Border
    if (bag) {
      bag.style.borderColor = currentIndex < this.items.length ? "#3f3f46" : "#22c55e";
    }
  }

  createItemElement(item, isSelected, isConsidering) {
    const el = document.createElement("div");
    
    // Color palette based on ratio
    const ratio = item.value / item.weight;
    const hue = Math.min(120, Math.max(0, (ratio - 1) * 30)); // 0 (red) to 120 (green)
    const color = `hsl(${hue}, 70%, 50%)`;

    el.style.cssText = `
      width: 60px;
      height: 60px;
      background: ${isSelected ? color : '#18181b'};
      border: 2px solid ${isConsidering ? '#6366f1' : (isSelected ? color : '#27272a')};
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      position: relative;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      ${isConsidering ? 'transform: scale(1.1); box-shadow: 0 0 15px rgba(99,102,241,0.4); z-index: 10;' : ''}
      ${isSelected ? 'color: white;' : 'color: #71717a;'}
      cursor: default;
    `;

    el.innerHTML = `
      <div style="font-size:14px;font-weight:bold">$${item.value}</div>
      <div style="font-size:9px;margin-top:2px">${item.weight}kg</div>
      ${isConsidering ? `
        <div style="position:absolute;top:-10px;background:#6366f1;color:white;font-size:8px;padding:2px 5px;border-radius:4px;font-weight:bold;white-space:nowrap">CONSIDERING</div>
      ` : ''}
    `;

    return el;
  }
}
