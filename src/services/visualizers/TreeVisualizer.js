export class TreeVisualizer {
  constructor() {
    this.container = null;
    this.svg = null;
    this.nodes = new Map();
    this.edges = [];
    this.width = 0;
    this.height = 0;
  }

  init(container, trace) {
    this.container = container;
    this.container.innerHTML = '';
    this.width = container.clientWidth || 800;
    this.height = container.clientHeight || 400;
    
    this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.svg.setAttribute("width", "100%");
    this.svg.setAttribute("height", "100%");
    this.svg.setAttribute("viewBox", `0 0 ${this.width} ${this.height}`);
    this.svg.style.cursor = "grab";
    this.container.appendChild(this.svg);

    this.nodes.clear();
    this.edges = [];
    
    // Zoom/Pan state
    this.viewBox = { x: 0, y: 0, w: this.width, h: this.height };
    this.setupInteractions();
  }

  renderStep(event, index) {
    if (event.type === 'DECISION' || event.type === 'SOLUTION' || event.type === 'INCUMBENT_UPDATE') {
      const nodeData = event.state;
      if (!nodeData) return;

      const nodeId = event.id;
      const depth = event.depth || 0;
      
      // Calculate basic position
      const x = this.width / 2 + (Math.random() - 0.5) * (this.width / (depth + 1));
      const y = 50 + depth * 60;

      this.addNode(nodeId, x, y, event);
    }
    
    this.highlightActive(event.id);
  }

  addNode(id, x, y, event) {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", x);
    circle.setAttribute("cy", y);
    circle.setAttribute("r", 6);
    circle.setAttribute("fill", this.getColor(event.type));
    circle.setAttribute("stroke", "#4f46e5");
    circle.setAttribute("stroke-width", "1");
    circle.classList.add("transition-all", "duration-300");
    
    g.appendChild(circle);
    this.svg.appendChild(g);
    this.nodes.set(id, { x, y, element: circle });
  }

  getColor(type) {
    switch (type) {
      case 'SOLUTION': return "#22c55e";
      case 'PRUNE': return "#ef4444";
      case 'INCUMBENT_UPDATE': return "#eab308";
      default: return "#18181b";
    }
  }

  highlightActive(id) {
    this.nodes.forEach((node, nodeId) => {
      node.element.setAttribute("r", nodeId === id ? "10" : "6");
      node.element.setAttribute("stroke-width", nodeId === id ? "3" : "1");
      if (nodeId === id) node.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  setupInteractions() {
    let isDragging = false;
    let startX, startY;

    this.svg.addEventListener('mousedown', e => {
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      this.svg.style.cursor = "grabbing";
    });

    window.addEventListener('mousemove', e => {
      if (!isDragging) return;
      const dx = (e.clientX - startX) * (this.viewBox.w / this.width);
      const dy = (e.clientY - startY) * (this.viewBox.h / this.height);
      this.viewBox.x -= dx;
      this.viewBox.y -= dy;
      this.svg.setAttribute("viewBox", `${this.viewBox.x} ${this.viewBox.y} ${this.viewBox.w} ${this.viewBox.h}`);
      startX = e.clientX;
      startY = e.clientY;
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
      this.svg.style.cursor = "grab";
    });

    this.svg.addEventListener('wheel', e => {
      e.preventDefault();
      const scale = e.deltaY > 0 ? 1.1 : 0.9;
      this.viewBox.w *= scale;
      this.viewBox.h *= scale;
      this.svg.setAttribute("viewBox", `${this.viewBox.x} ${this.viewBox.y} ${this.viewBox.w} ${this.viewBox.h}`);
    });
  }
}
